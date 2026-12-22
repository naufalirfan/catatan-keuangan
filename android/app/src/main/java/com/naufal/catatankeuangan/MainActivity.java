package com.naufal.catatankeuangan;

import android.Manifest;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    private static final int REQ_POST_NOTIFICATIONS = 101;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView webView = getBridge().getWebView();
            webView.addJavascriptInterface(new AutoCatatBridge(this), "KashFolioNative");
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                        this,
                        new String[]{Manifest.permission.POST_NOTIFICATIONS},
                        REQ_POST_NOTIFICATIONS
                );
            }
        }

        DailyReminderReceiver.scheduleDaily(this);
    }

    public static class AutoCatatBridge {
        private final Context context;

        public AutoCatatBridge(Context context) {
            this.context = context;
        }

        @JavascriptInterface
        public boolean isAutoCatatEnabled() {
            String flat = Settings.Secure.getString(
                    context.getContentResolver(),
                    "enabled_notification_listeners"
            );
            if (flat == null || flat.isEmpty()) return false;
            ComponentName cn = new ComponentName(context, KashFolioNotificationService.class);
            return flat.contains(cn.flattenToString()) || flat.contains(cn.flattenToShortString());
        }

        @JavascriptInterface
        public void openAutoCatatSettings() {
            Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
        }

        @JavascriptInterface
        public String getPendingTransactions() {
            SharedPreferences prefs = context.getSharedPreferences(
                    KashFolioNotificationService.PREFS_NAME,
                    Context.MODE_PRIVATE
            );
            return prefs.getString(KashFolioNotificationService.KEY_PENDING_TXS, "[]");
        }

        @JavascriptInterface
        public void clearPendingTransactions() {
            context.getSharedPreferences(
                    KashFolioNotificationService.PREFS_NAME,
                    Context.MODE_PRIVATE
            ).edit().putString(KashFolioNotificationService.KEY_PENDING_TXS, "[]").apply();
        }

        @JavascriptInterface
        public void removePendingTransaction(String id) {
            if (id == null || id.isEmpty()) return;
            SharedPreferences prefs = context.getSharedPreferences(
                    KashFolioNotificationService.PREFS_NAME,
                    Context.MODE_PRIVATE
            );
            try {
                JSONArray current = new JSONArray(prefs.getString(KashFolioNotificationService.KEY_PENDING_TXS, "[]"));
                JSONArray next = new JSONArray();
                for (int i = 0; i < current.length(); i++) {
                    JSONObject obj = current.optJSONObject(i);
                    if (obj != null && !id.equals(obj.optString("id"))) {
                        next.put(obj);
                    }
                }
                prefs.edit().putString(KashFolioNotificationService.KEY_PENDING_TXS, next.toString()).apply();
            } catch (Exception ignored) {
            }
        }
    }
}
