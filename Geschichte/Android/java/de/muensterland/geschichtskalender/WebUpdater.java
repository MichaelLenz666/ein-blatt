package de.muensterland.geschichtskalender;

import android.content.Context;
import android.content.res.AssetManager;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Iterator;
import org.json.JSONObject;

/**
 * Lädt die Leseseite von GitHub Pages nach. Neue Dateien werden nur übernommen, wenn
 * manifest.json mit dem eingebauten Schlüssel signiert ist und jede Datei ihre SHA-256 trägt.
 * Ohne Netz oder bei Fehlern bleibt die zuletzt gültige Fassung bzw. die mitgelieferte aktiv.
 */
final class WebUpdater {
    static final String BASE = "https://michaellenz666.github.io/ein-blatt/geschichte/";
    private static final String PUBLIC_KEY = "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE2N7Ew7ch+vHXDSgY/EhFk4glDjxMrcoxzxSEaKwrJ0MVBcDDuO9WqH71pl54f5ydGDKCTG15HWmMURNAZYGSVg==";
    private static final String PATTERN = "[a-zA-Z0-9._-]+(/[a-zA-Z0-9._-]+)*";
    private static final long MAX_FILE = 6L * 1024 * 1024;
    private final Context context;
    private final File root;
    private final File current;
    private volatile boolean running;
    private volatile long lastCheck;

    WebUpdater(Context context) {
        this.context = context.getApplicationContext();
        root = new File(this.context.getFilesDir(), "web");
        current = new File(root, "current");
    }

    /** Liefert eine Datei der Leseseite: aktualisierte Fassung, sonst die aus der APK. */
    InputStream open(String path) throws IOException {
        if (!path.matches(PATTERN) || path.contains("..") || "privat.js".equals(path)) {
            return context.getAssets().open(path);
        }
        JSONObject installed = readManifest(new File(current, "manifest.json"));
        if (installed != null && installed.optInt("version") > bundledVersion()
                && installed.optJSONObject("files") != null && installed.optJSONObject("files").has(path)) {
            File file = new File(current, path);
            if (file.isFile()) return new FileInputStream(file);
        }
        return context.getAssets().open(path);
    }

    /** Prüft beim Öffnen auf eine neue Fassung, höchstens alle zehn Minuten. Liefert true, wenn eine installiert wurde. */
    boolean checkNow(boolean force) {
        if (running || (!force && System.currentTimeMillis() - lastCheck < 10L * 60 * 1000)) return false;
        running = true;
        lastCheck = System.currentTimeMillis();
        try {
            return update();
        } catch (Exception e) {
            return false;
        } finally {
            running = false;
        }
    }

    private boolean update() throws Exception {
        byte[] manifestBytes = download(BASE + "manifest.json", 256 * 1024);
        byte[] signature = Base64.decode(new String(download(BASE + "manifest.sig", 4096), StandardCharsets.US_ASCII).trim(), Base64.DEFAULT);
        if (!verify(manifestBytes, signature)) return false;
        JSONObject manifest = new JSONObject(new String(manifestBytes, StandardCharsets.UTF_8));
        int version = manifest.getInt("version");
        JSONObject installed = readManifest(new File(current, "manifest.json"));
        int active = Math.max(bundledVersion(), installed == null ? 0 : installed.optInt("version"));
        if (version <= active) return false;
        int appVersion = context.getPackageManager().getPackageInfo(context.getPackageName(), 0).versionCode;
        if (manifest.optInt("minApp", 0) > appVersion) return false;
        File next = new File(root, "next");
        deleteTree(next);
        if (!next.mkdirs()) return false;
        JSONObject files = manifest.getJSONObject("files");
        for (Iterator<String> it = files.keys(); it.hasNext(); ) {
            String path = it.next();
            if (!path.matches(PATTERN) || path.contains("..") || "privat.js".equals(path)) return false;
            String hash = files.getString(path);
            byte[] body = existing(path, hash);
            if (body == null) body = download(BASE + path, MAX_FILE);
            if (!matches(body, hash)) return false;
            File target = new File(next, path);
            File parent = target.getParentFile();
            if (parent != null && !parent.isDirectory() && !parent.mkdirs()) return false;
            try (FileOutputStream out = new FileOutputStream(target)) { out.write(body); }
        }
        try (FileOutputStream out = new FileOutputStream(new File(next, "manifest.json"))) { out.write(manifestBytes); }
        File old = new File(root, "old");
        deleteTree(old);
        synchronized (this) {
            if (current.exists() && !current.renameTo(old)) return false;
            if (!next.renameTo(current)) { old.renameTo(current); return false; }
        }
        deleteTree(old);
        return true;
    }

    /** Unveränderte Dateien (vor allem Bilder) werden vom Gerät übernommen statt erneut geladen. */
    private byte[] existing(String path, String hash) throws Exception {
        File file = new File(current, path);
        if (file.isFile()) {
            try (InputStream in = new FileInputStream(file)) {
                byte[] body = readAll(in, MAX_FILE);
                if (matches(body, hash)) return body;
            } catch (IOException ignored) { }
        }
        try (InputStream in = context.getAssets().open(path)) {
            byte[] body = readAll(in, MAX_FILE);
            if (matches(body, hash)) return body;
        } catch (IOException ignored) { }
        return null;
    }

    private static boolean matches(byte[] body, String hash) throws Exception {
        return hex(MessageDigest.getInstance("SHA-256").digest(body)).equalsIgnoreCase(hash);
    }

    private int bundledVersion() {
        try (InputStream in = context.getAssets().open("manifest.json")) {
            return new JSONObject(new String(readAll(in, 256 * 1024), StandardCharsets.UTF_8)).optInt("version");
        } catch (Exception e) {
            return 0;
        }
    }

    private static JSONObject readManifest(File file) {
        if (!file.isFile()) return null;
        try (InputStream in = new FileInputStream(file)) {
            return new JSONObject(new String(readAll(in, 256 * 1024), StandardCharsets.UTF_8));
        } catch (Exception e) {
            return null;
        }
    }

    private static boolean verify(byte[] data, byte[] signature) {
        try {
            PublicKey key = KeyFactory.getInstance("EC").generatePublic(
                    new X509EncodedKeySpec(Base64.decode(PUBLIC_KEY, Base64.DEFAULT)));
            Signature check = Signature.getInstance("SHA256withECDSA");
            check.initVerify(key);
            check.update(data);
            return check.verify(signature);
        } catch (Exception e) {
            return false;
        }
    }

    private static byte[] download(String url, long limit) throws IOException {
        HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
        try {
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setConnectTimeout(8000);
            connection.setReadTimeout(15000);
            connection.setRequestProperty("Cache-Control", "no-cache");
            if (connection.getResponseCode() != 200) throw new IOException("HTTP " + connection.getResponseCode());
            try (InputStream in = connection.getInputStream()) { return readAll(in, limit); }
        } finally {
            connection.disconnect();
        }
    }

    private static byte[] readAll(InputStream in, long limit) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int count;
        while ((count = in.read(buffer)) != -1) {
            if (out.size() + count > limit) throw new IOException("zu groß");
            out.write(buffer, 0, count);
        }
        return out.toByteArray();
    }

    private static String hex(byte[] bytes) {
        StringBuilder text = new StringBuilder();
        for (byte b : bytes) text.append(String.format("%02x", b));
        return text.toString();
    }

    private static void deleteTree(File file) {
        File[] children = file.listFiles();
        if (children != null) for (File child : children) deleteTree(child);
        file.delete();
    }
}
