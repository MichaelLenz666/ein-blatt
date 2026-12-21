package de.ochtrup.tagesblatt;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;

public final class ReaderActivity extends Activity {
    private static final String HOST = "tagesblatt.invalid";
    private WebView reader;
    private PhoneCalendar calendar;
    private WebUpdater web;
    private volatile boolean updateReady;
    private volatile boolean foreground;
    private static final java.util.Map<String, String[]> FEEDS = new java.util.HashMap<>();
    static {
        // lokaler Pfad -> {Quelle, Medientyp}
        FEEDS.put("/regional.xml", new String[]{"https://www.presseportal.de/rss/dienststelle_43526.rss2?langid=1", "application/xml"});
        FEEDS.put("/gedenken.json", new String[]{"https://gemeinsam-trauern.volkery-bestattungen.de/json/OrdersPage?nr=1&size=8&filter=", "application/json"});
        FEEDS.put("/warnungen.json", new String[]{"https://www.dwd.de/DWD/warnungen/warnapp/json/warnings.json", "text/plain"});
        FEEDS.put("/pollen.json", new String[]{"https://opendata.dwd.de/climate_environment/health/alerts/s31fg.json", "application/json"});
        FEEDS.put("/apotheken.html", new String[]{"https://www.aponet.de/notdienstsuche/48607-Ochtrup", "text/html"});
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        reader = new WebView(this);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            FrameLayout safeContent = new FrameLayout(this);
            safeContent.setBackgroundColor(0xFFF6F3EB);
            safeContent.addView(reader, new FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
            // Anonyme Klasse statt Lambda: kein invoke-custom im Dex nötig.
            safeContent.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override public android.view.WindowInsets onApplyWindowInsets(View view, android.view.WindowInsets insets) {
                    android.graphics.Insets bars = insets.getInsetsIgnoringVisibility(
                            android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout());
                    view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                    return android.view.WindowInsets.CONSUMED;
                }
            });
            setContentView(safeContent);
            safeContent.requestApplyInsets();
        } else {
            setContentView(reader);
        }
        reader.getSettings().setJavaScriptEnabled(true);
        reader.getSettings().setDomStorageEnabled(true);
        reader.getSettings().setAllowFileAccess(false);
        reader.getSettings().setAllowContentAccess(false);
        reader.getSettings().setBuiltInZoomControls(true);
        reader.getSettings().setDisplayZoomControls(false);
        final WindyWebcams webcams = new WindyWebcams(getApplicationContext());
        final FuelPrices fuel = new FuelPrices(getApplicationContext());
        calendar = new PhoneCalendar(this);
        web = new WebUpdater(this);
        reader.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (isLocal(uri) && uri.getPath() != null && uri.getPath().startsWith("/windy/")) {
                    return webcams.handle(request);
                }
                if ("https".equals(uri.getScheme()) && "api.open-meteo.com".equals(uri.getHost())
                        && uri.getPort() == -1 && "/v1/forecast".equals(uri.getPath())
                        && "GET".equals(request.getMethod()) && !request.isForMainFrame()) return null;
                if (isLocal(uri) && uri.getPath() != null && uri.getPath().startsWith("/kalender")) {
                    return calendarResponse(request);
                }
                if (isLocal(uri) && uri.getPath() != null && uri.getPath().startsWith("/sprit/")) {
                    return fuel.handle(request);
                }
                String[] feed = isLocal(uri) ? feedFor(uri.getPath()) : null;
                if (feed != null) {
                    try {
                        java.net.URLConnection connection = new java.net.URL(feed[0]).openConnection();
                        connection.setConnectTimeout(8000);
                        connection.setReadTimeout(10000);
                        connection.setUseCaches(false);
                        connection.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) EinBlattFuerHeute/1.7");
                        return new WebResourceResponse(feed[1], "UTF-8", connection.getInputStream());
                    } catch (IOException ignored) {
                        return new WebResourceResponse("text/plain", "UTF-8", 503, "Offline", null,
                            new ByteArrayInputStream(new byte[0]));
                    }
                }
                if (!request.isForMainFrame() && "https".equals(uri.getScheme()) &&
                    uri.getHost() != null && uri.getPort() == -1 &&
                    (uri.getHost().endsWith(".windy.com") || uri.getHost().endsWith(".windyapp.co"))) return null;
                String path = uri.getPath();
                if (isLocal(uri) && path != null && path.matches("/[a-zA-Z0-9._/-]+") && !path.contains("..")) {
                    try {
                        InputStream file = web.open(path.substring(1));
                        String type = mediaType(path);
                        String charset = type.startsWith("image/") ? null : "UTF-8";
                        return new WebResourceResponse(type, charset, file);
                    } catch (IOException ignored) { }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        null, new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (isLocal(uri)) return false;
                String scheme = uri.getScheme();
                if ("tel".equals(scheme)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_DIAL, uri));
                    } catch (ActivityNotFoundException ignored) { }
                    return true;
                }
                if (request.isForMainFrame() && ("https".equals(scheme) || "http".equals(scheme))) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (ActivityNotFoundException ignored) {
                        Toast.makeText(ReaderActivity.this, "Kein Browser für diesen Link verfügbar.", Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
        });
        if (state == null || reader.restoreState(state) == null)
            reader.loadUrl("https://" + HOST + "/index.html");
        startUpdate(true);
    }
    /**
     * Quelle für einen lokalen Feed-Pfad: zuerst die fest eingebauten, dann quellen.json aus der
     * signierten Leseseite (so kommen neue Quellen ohne neue APK). Nur https, nur einfache Pfade.
     */
    private String[] feedFor(String path) {
        if (path == null) return null;
        if (FEEDS.containsKey(path)) return FEEDS.get(path);
        if (!path.matches("/[a-z0-9-]{1,40}\\.(xml|json|html)")) return null;
        try (InputStream in = web.open("quellen.json")) {
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] buffer = new byte[4096];
            int count;
            while ((count = in.read(buffer)) != -1 && out.size() < 65536) out.write(buffer, 0, count);
            org.json.JSONArray entry = new org.json.JSONObject(out.toString("UTF-8")).optJSONArray(path);
            if (entry == null || entry.length() < 2) return null;
            String url = entry.getString(0), type = entry.getString(1);
            Uri source = Uri.parse(url);
            if (!"https".equals(source.getScheme()) || source.getHost() == null || source.getUserInfo() != null) return null;
            if (!type.matches("(application/(json|xml|rss\\+xml)|text/(html|plain|xml))")) return null;
            return new String[]{url, type};
        } catch (IOException | org.json.JSONException e) {
            return null;
        }
    }
    private WebResourceResponse calendarResponse(WebResourceRequest request) {
        if (request.isForMainFrame()) return plain(403, "");
        boolean app = false;
        for (java.util.Map.Entry<String, String> header : request.getRequestHeaders().entrySet()) {
            if ("X-Tagesblatt-Client".equalsIgnoreCase(header.getKey()) && "app".equals(header.getValue())) app = true;
        }
        if (!app) return plain(403, "");
        if ("/kalender/erlauben".equals(request.getUrl().getPath())) {
            if (!calendar.granted()) calendar.ask();
            return plain(202, "");
        }
        try {
            byte[] body = calendar.json().getBytes(java.nio.charset.StandardCharsets.UTF_8);
            return new WebResourceResponse("application/json", "UTF-8", 200, "OK",
                    java.util.Collections.singletonMap("Cache-Control", "no-store"), new ByteArrayInputStream(body));
        } catch (Exception e) {
            return plain(500, "");
        }
    }
    private static WebResourceResponse plain(int status, String text) {
        return new WebResourceResponse("text/plain", "UTF-8", status, status < 300 ? "OK" : "Error", null,
                new ByteArrayInputStream(text.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
    }
    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code == PhoneCalendar.REQUEST && reader != null) {
            reader.evaluateJavascript("window.kalenderGeaendert && window.kalenderGeaendert()", null);
        }
    }
    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) && uri.getPort() == -1;
    }
    private static String mediaType(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".png")) return "image/png";
        return "text/html";
    }
    private void startUpdate(final boolean force) {
        new Thread(new Runnable() {
            @Override public void run() {
                if (!web.checkNow(force)) return;
                updateReady = true;
                // Ist die App gerade offen, neue Fassung sofort zeigen statt erst beim nächsten Öffnen.
                runOnUiThread(new Runnable() {
                    @Override public void run() {
                        if (foreground && updateReady && reader != null) {
                            updateReady = false;
                            reader.reload();
                        }
                    }
                });
            }
        }, "web-update").start();
    }
    @Override protected void onPause() {
        foreground = false;
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        foreground = true;
        if (updateReady && reader != null) {
            updateReady = false;
            reader.reload();
        }
        startUpdate(false);
    }
    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        reader.saveState(state);
    }
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (reader.canGoBack()) reader.goBack();
        else super.onBackPressed();
    }
}
