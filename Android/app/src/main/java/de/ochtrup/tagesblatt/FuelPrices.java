package de.ochtrup.tagesblatt;

import android.content.Context;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.Collections;
import java.util.Map;
import org.json.JSONObject;

/**
 * Spritpreise rund um Ochtrup über die Tankerkönig-API (Daten der MTS-K, CC BY 4.0).
 * Der persönliche Schlüssel liegt verschlüsselt auf dem Gerät und nie in der Leseseite.
 * Abruf nur, wenn die Seite geöffnet wird; höchstens alle fünf Minuten, sonst aus dem Zwischenspeicher.
 */
final class FuelPrices {
    private static final String LIST_URL =
            "https://creativecommons.tankerkoenig.de/json/list.php?lat=52.207&lng=7.188&rad=6&sort=dist&type=all&apikey=";
    private static final long MIN_INTERVAL = 5L * 60 * 1000;
    private final WebcamKeyStore keys;
    private byte[] cached;
    private long cachedAt;

    FuelPrices(Context context) {
        keys = new WebcamKeyStore(context, "tankerkoenig", "tankerkoenig-v1");
    }

    synchronized WebResourceResponse handle(WebResourceRequest request) {
        if (request.isForMainFrame() || !"app".equals(header(request, "X-Tagesblatt-Client"))) {
            return error(403, "Kein Zugriff");
        }
        String path = request.getUrl().getPath();
        String method = request.getMethod();
        try {
            if ("/sprit/key".equals(path)) {
                if ("PUT".equals(method)) {
                    String value = header(request, "X-Tagesblatt-Sprit-Key");
                    if (value == null || !value.trim().matches("[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}")) {
                        return error(400, "Bitte den vollständigen Tankerkönig-Schlüssel einfügen (Form xxxxxxxx-xxxx-…).");
                    }
                    keys.save(value.trim());
                    cached = null;
                } else if ("DELETE".equals(method)) {
                    keys.clear();
                    cached = null;
                } else if (!"GET".equals(method)) {
                    return error(405, "Unzulässige Anfrage");
                }
                return json(200, "{\"stored\":" + keys.contains() + "}");
            }
            if (!"/sprit/preise".equals(path) || !"GET".equals(method)) return error(404, "Unbekannte Anfrage");
            if (cached != null && System.currentTimeMillis() - cachedAt < MIN_INTERVAL) return response(200, cached);
            String key = keys.read();
            if (key == null) return error(401, "Kein Tankerkönig-Schlüssel gespeichert.");
            return fetch(key);
        } catch (GeneralSecurityException | IOException | RuntimeException e) {
            return error(500, "Der Gerätespeicher ist nicht verfügbar. Bitte den Schlüssel erneut speichern.");
        }
    }

    private WebResourceResponse fetch(String key) {
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(LIST_URL + key).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setConnectTimeout(7000);
            connection.setReadTimeout(10000);
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("User-Agent", "EinBlattFuerHeute/2.0 (Android)");
            int status = connection.getResponseCode();
            if (status != 200) return error(502, "Tankerkönig meldet HTTP " + status + ".");
            try (InputStream input = connection.getInputStream()) {
                ByteArrayOutputStream body = new ByteArrayOutputStream();
                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    if (body.size() + count > 512 * 1024) return error(502, "Die Antwort ist zu groß.");
                    body.write(buffer, 0, count);
                }
                byte[] bytes = body.toByteArray();
                JSONObject parsed = new JSONObject(new String(bytes, StandardCharsets.UTF_8));
                if (!parsed.optBoolean("ok")) {
                    return error(502, "Tankerkönig: " + parsed.optString("message", "Abruf abgelehnt"));
                }
                cached = bytes;
                cachedAt = System.currentTimeMillis();
                return response(200, bytes);
            }
        } catch (IOException | org.json.JSONException e) {
            if (cached != null) return response(200, cached);
            return error(503, "Tankerkönig ist gerade nicht erreichbar.");
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private static String header(WebResourceRequest request, String name) {
        for (Map.Entry<String, String> entry : request.getRequestHeaders().entrySet()) {
            if (name.equalsIgnoreCase(entry.getKey())) return entry.getValue();
        }
        return null;
    }

    private static WebResourceResponse error(int status, String message) {
        return json(status, "{\"error\":" + JSONObject.quote(message) + "}");
    }

    private static WebResourceResponse json(int status, String json) {
        return response(status, json.getBytes(StandardCharsets.UTF_8));
    }

    private static WebResourceResponse response(int status, byte[] bytes) {
        return new WebResourceResponse("application/json", "UTF-8", status, status == 200 ? "OK" : "Error",
                Collections.singletonMap("Cache-Control", "no-store"), new ByteArrayInputStream(bytes));
    }
}
