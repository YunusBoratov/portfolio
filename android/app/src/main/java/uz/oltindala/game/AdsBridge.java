package uz.oltindala.game;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.annotation.NonNull;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Mukofotli reklama (Google AdMob) va o'yin o'rtasidagi ko'prik.
 * O'yin JavaScript'dan AndroidAds.showRewarded(id) ni chaqiradi; natija
 * window.__adResult(id, "rewarded" | "closed" | "unavailable") orqali qaytadi.
 * Avval Google'ning rozilik oynasi (UMP) — kerak bo'lgan mamlakatlarda (masalan, Yevropa) ko'rsatiladi.
 */
public class AdsBridge {
    private final Activity act;
    private final WebView web;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final AtomicBoolean initStarted = new AtomicBoolean(false);
    private ConsentInformation consent;
    private RewardedAd ad;
    private boolean loading;
    private int retryDelayMs = 15000;

    AdsBridge(Activity act, WebView web) {
        this.act = act;
        this.web = web;
    }

    /** Ilova ochilganda chaqiriladi. */
    void start() {
        consent = UserMessagingPlatform.getConsentInformation(act);
        ConsentRequestParameters params = new ConsentRequestParameters.Builder().build();
        consent.requestConsentInfoUpdate(act, params,
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(act, formError -> initAds()),
                requestError -> initAds());
        // Oldingi sessiyada rozilik olingan bo'lsa, kutmasdan boshlaymiz
        if (consent.canRequestAds()) initAds();
    }

    private void initAds() {
        if (consent == null || !consent.canRequestAds() || !initStarted.compareAndSet(false, true)) return;
        new Thread(() -> MobileAds.initialize(act, status -> main.post(this::load))).start();
    }

    private void load() {
        if (loading || ad != null || act.isFinishing()) return;
        loading = true;
        RewardedAd.load(act, BuildConfig.ADMOB_REWARDED_ID, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(@NonNull RewardedAd rewardedAd) {
                ad = rewardedAd;
                loading = false;
                retryDelayMs = 15000;
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError error) {
                ad = null;
                loading = false;
                main.postDelayed(AdsBridge.this::load, retryDelayMs);
                retryDelayMs = Math.min(retryDelayMs * 2, 5 * 60 * 1000);
            }
        });
    }

    @JavascriptInterface
    public boolean isReady() {
        return ad != null;
    }

    @JavascriptInterface
    public void showRewarded(final String requestId) {
        final String id = requestId == null ? "" : requestId.replaceAll("[^A-Za-z0-9]", "");
        main.post(() -> {
            RewardedAd current = ad;
            if (current == null) {
                send(id, "unavailable");
                load();
                return;
            }
            ad = null;
            final boolean[] earned = {false};
            current.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override
                public void onAdDismissedFullScreenContent() {
                    send(id, earned[0] ? "rewarded" : "closed");
                    load();
                }

                @Override
                public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                    send(id, "unavailable");
                    load();
                }
            });
            current.show(act, rewardItem -> earned[0] = true);
        });
    }

    /** Yevropa kabi hududlarda foydalanuvchi reklama roziligini keyin ham o'zgartira olishi kerak. */
    @JavascriptInterface
    public boolean privacyOptionsRequired() {
        return consent != null && consent.getPrivacyOptionsRequirementStatus()
                == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    @JavascriptInterface
    public void showPrivacyOptions() {
        main.post(() -> UserMessagingPlatform.showPrivacyOptionsForm(act, formError -> { }));
    }

    private void send(String id, String result) {
        web.evaluateJavascript("window.__adResult && window.__adResult('" + id + "','" + result + "')", null);
    }
}
