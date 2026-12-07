package uz.oltindala.game;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import androidx.webkit.WebViewAssetLoader;

/**
 * Oltin Dala — o'yin ilova ichidagi fayllardan (assets) WebView orqali ochiladi.
 * O'yinning o'zi internetsiz ishlaydi (internet faqat reklama uchun): sahifa https://appassets.androidplatform.net/assets/ manzilidan
 * WebViewAssetLoader yordamida beriladi, shuning uchun localStorage (saqlash) barqaror ishlaydi.
 */
public class MainActivity extends Activity {
    private static final String START_URL = "https://appassets.androidplatform.net/assets/index.html";
    private static final int SKY = Color.parseColor("#BFE6FF");
    private static final int WOOD = Color.parseColor("#C98B4F");

    private WebView web;
    private View navBarBg;
    private Object backCallback;
    private AdsBridge ads;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Butun ekran (edge-to-edge): tizim panellari ostini o'yin ranglari bilan bo'yaymiz
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(SKY);
        navBarBg = new View(this);
        navBarBg.setBackgroundColor(WOOD);
        root.addView(navBarBg, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, Gravity.BOTTOM));

        web = new WebView(this);
        web.setBackgroundColor(SKY);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
        }
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int top, bottom, left, right;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                top = i.top; bottom = i.bottom; left = i.left; right = i.right;
            } else {
                top = insets.getSystemWindowInsetTop(); bottom = insets.getSystemWindowInsetBottom();
                left = insets.getSystemWindowInsetLeft(); right = insets.getSystemWindowInsetRight();
            }
            FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) web.getLayoutParams();
            lp.setMargins(left, top, right, bottom);
            web.setLayoutParams(lp);
            ViewGroup.LayoutParams nb = navBarBg.getLayoutParams();
            nb.height = bottom;
            navBarBg.setLayoutParams(nb);
            return insets;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100); // tizim shrift o'lchami o'yin dizaynini buzmasin
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("appassets.androidplatform.net".equals(uri.getHost())) return false;
                // Tashqi havolalar brauzerda ochiladi
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) { }
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // WebView jarayoni to'xtab qolsa (masalan, xotira yetmasa) ilova yiqilmasin — qayta ochamiz.
                // O'yin jarayoni localStorage'da saqlangan, hech narsa yo'qolmaydi.
                recreate();
                return true;
            }
        });

        // Mukofotli reklama ko'prigi (o'yindagi "Reklama ko'rib ..." tugmalari uchun)
        ads = new AdsBridge(this, web);
        web.addJavascriptInterface(ads, "AndroidAds");

        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(START_URL);
        ads.start();

        if (Build.VERSION.SDK_INT >= 33) {
            OnBackInvokedCallback cb = this::handleBack;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, cb);
            backCallback = cb;
        }
    }

    /** Orqaga tugmasi: avval o'yin ichida (oynani yopish, Dalaga qaytish), keyin ilovani fonga yuborish. */
    private void handleBack() {
        web.evaluateJavascript("(window.onAndroidBack && window.onAndroidBack()) ? 1 : 0", value -> {
            if ("1".equals(value)) return;
            if (web.canGoBack()) web.goBack();          // masalan, maxfiylik sahifasidan o'yinga qaytish
            else moveTaskToBack(true);
        });
    }

    /** Android 12 va undan eskilari uchun (13+ da yuqoridagi OnBackInvokedCallback ishlaydi). */
    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        handleBack();
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.onAndroidPause && window.onAndroidPause()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.onAndroidResume && window.onAndroidResume()", null);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= 33 && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback((OnBackInvokedCallback) backCallback);
        }
        web.destroy();
        super.onDestroy();
    }
}
