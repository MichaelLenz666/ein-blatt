package de.muensterland.geschichtskalender;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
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
    private static final String HOST = "geschichtskalender.invalid";
    // Hintergrund hinter den Systemleisten: oben Kopffarbe, unten Farbe der Symbolleiste.
    private final GradientDrawable rand = new GradientDrawable();
    private WebView reader;
    private WebUpdater web;
    private volatile boolean updateReady;
    private volatile boolean foreground;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        leisten(0xFF143A5E, 0xFFFFFFFF);
        reader = new WebView(this);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            FrameLayout safeContent = new FrameLayout(this);
            safeContent.setBackground(rand);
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
        web = new WebUpdater(this);
        // Die Seite meldet ihre Farben („leisten #143a5e #ffffff“), damit die Systemleisten zum Farbthema passen.
        reader.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage message) {
                String text = message.message();
                if (text == null || !text.matches("leisten #[0-9a-fA-F]{6} #[0-9a-fA-F]{6}")) return false;
                leisten(Color.parseColor(text.substring(8, 15)), Color.parseColor(text.substring(16)));
                return true;
            }
        });
        reader.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && "api.open-meteo.com".equals(uri.getHost())
                        && uri.getPort() == -1 && "/v1/forecast".equals(uri.getPath())
                        && "GET".equals(request.getMethod()) && !request.isForMainFrame()) return null;
                String path = uri.getPath();
                if (isLocal(uri) && path != null && path.matches("/[a-zA-Z0-9._/-]+") && !path.contains("..")) {
                    try {
                        InputStream file = web.open(path.substring(1));
                        String type = mediaType(path);
                        String charset = type.startsWith("image/") || type.startsWith("font/") || type.startsWith("audio/") ? null : "UTF-8";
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
    @SuppressWarnings("deprecation")
    private void leisten(int oben, int unten) {
        getWindow().setStatusBarColor(oben);
        getWindow().setNavigationBarColor(unten);
        rand.setColors(new int[] {oben, oben, unten, unten});
        getWindow().getDecorView().setSystemUiVisibility((hell(oben) ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0)
                | (hell(unten) ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0));
    }
    private static boolean hell(int farbe) {
        return Color.red(farbe) * 299 + Color.green(farbe) * 587 + Color.blue(farbe) * 114 > 150000;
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
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".woff2")) return "font/woff2";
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
        // Nach Mitternacht das neue Blatt zeigen, auch wenn die App offen geblieben ist.
        if (reader != null) reader.evaluateJavascript("window.tagPruefen && window.tagPruefen()", null);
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
