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

final class WindyWebcams {
    private static final String WINDY_URL = "https://api.windy.com/webcams/api/v3/webcams";
    private static final String CAMERA_PATH = "/windy/camera/";
    private final WebcamKeyStore keys;

    WindyWebcams(Context context) {
        keys = new WebcamKeyStore(context);
    }

    WebResourceResponse handle(WebResourceRequest request) {
        // Only same-origin fetches from the reader can set this header. No CORS permissions are sent.
        if (request.isForMainFrame() || !"app".equals(header(request, "X-Tagesblatt-Client"))) {
            return error(403, "Kein Zugriff");
        }
        String path = request.getUrl().getPath();
        String method = request.getMethod();
        try {
            if ("/windy/key".equals(path)) {
                if ("PUT".equals(method)) {
                    String value = header(request, "X-Tagesblatt-Windy-Key");
                    if (value == null || !value.matches("[!-~]{1,2048}")) {
                        return error(400, "Bitte den vollständigen Windy-Schlüssel einfügen.");
                    }
                    keys.save(value);
                } else if ("DELETE".equals(method)) {
                    keys.clear();
                } else if (!"GET".equals(method)) {
                    return error(405, "Unzulässige Anfrage");
                }
                return json(200, "{\"stored\":" + keys.contains() + "}");
            }
            if (!"GET".equals(method)) return error(405, "Unzulässige Anfrage");
            String query;
            if ("/windy/nearby".equals(path)) {
                query = "?nearby=52.21,7.19,50&limit=50&include=location&lang=de";
            } else if (path != null && path.matches("/windy/camera/[0-9]{1,16}")) {
                query = "/" + path.substring(CAMERA_PATH.length()) + "?include=images,urls&lang=de";
            } else {
                return error(404, "Unbekannte Kameraanfrage");
            }
            String key = keys.read();
            if (key == null) return error(401, "Bitte zuerst einen Windy-Schlüssel speichern.");
            return fetch(query, key);
        } catch (GeneralSecurityException | IOException | RuntimeException e) {
            return error(500, "Der Gerätespeicher ist nicht verfügbar. Bitte den Schlüssel erneut speichern.");
        }
    }

    private static WebResourceResponse fetch(String query, String key) {
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(WINDY_URL + query).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setConnectTimeout(7000);
            connection.setReadTimeout(10000);
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("x-windy-api-key", key);
            int status = connection.getResponseCode();
            if (status == 401 || status == 403) return error(status, "Windy hat den Schlüssel abgelehnt.");
            if (status == 429) return error(status, "Windys Abruflimit ist erreicht.");
            if (status != 200) return error(502, "Windy meldet HTTP " + status + ".");
            try (InputStream input = connection.getInputStream()) {
                ByteArrayOutputStream body = new ByteArrayOutputStream();
                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    if (body.size() + count > 2 * 1024 * 1024) return error(502, "Die Kameraantwort ist zu groß.");
                    body.write(buffer, 0, count);
                }
                return response(200, body.toByteArray());
            }
        } catch (IOException e) {
            return error(503, "Windy ist gerade nicht erreichbar.");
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
