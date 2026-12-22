package com.naufal.catatankeuangan;

import android.app.Notification;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class KashFolioNotificationService extends NotificationListenerService {

    public static final String PREFS_NAME = "kashfolio_auto_catat";
    public static final String KEY_PENDING_TXS = "pending_txs";
    private static final String KEY_LAST_SIG = "last_sig";
    private static final String KEY_LAST_TIME = "last_time";

    private static final Map<String, String> SUPPORTED_APPS = new HashMap<>();
    static {
        SUPPORTED_APPS.put("com.gojek.app", "GoPay");
        SUPPORTED_APPS.put("com.gojek.gopay", "GoPay");
        SUPPORTED_APPS.put("id.dana", "DANA");
        SUPPORTED_APPS.put("ovo.id", "OVO");
        SUPPORTED_APPS.put("com.shopee.id", "ShopeePay");
        SUPPORTED_APPS.put("com.bca", "BCA Mobile");
        SUPPORTED_APPS.put("com.bca.mybca.omni.android", "myBCA");
        SUPPORTED_APPS.put("id.co.bri.brimo", "BRImo");
        SUPPORTED_APPS.put("id.bmri.livin", "Livin' Mandiri");
        SUPPORTED_APPS.put("id.co.bankbkemobile.digitalbank", "SeaBank");
        SUPPORTED_APPS.put("src.com.bni", "BNI Mobile");
        SUPPORTED_APPS.put("id.bni.wondr", "wondr by BNI");
        SUPPORTED_APPS.put("com.jago.digitalBanking", "Bank Jago");
        SUPPORTED_APPS.put("com.bcadigital.blu", "blu by BCA");
        SUPPORTED_APPS.put("com.telkom.mwallet", "LinkAja");
    }

    private static final Pattern AMOUNT_PATTERN = Pattern.compile(
            "(?:Rp\\.?|IDR)\\s*([0-9]{1,3}(?:[.,][0-9]{3})+|[0-9]+)(?:[.,]([0-9]{2}))?",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern TRANSPORT_WORD_PATTERN = Pattern.compile(
            "\\b(tol|e-tol|etoll|kai|krl|mrt|lrt|commuter)\\b",
            Pattern.CASE_INSENSITIVE
    );

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null) return;
        String pkg = sbn.getPackageName();
        String sourceApp = SUPPORTED_APPS.get(pkg);
        if (sourceApp == null) return;

        Notification notification = sbn.getNotification();
        if (notification == null || notification.extras == null) return;

        Bundle extras = notification.extras;
        String title = safeStr(extras.getCharSequence(Notification.EXTRA_TITLE));
        String text = safeStr(extras.getCharSequence(Notification.EXTRA_BIG_TEXT));
        if (text.isEmpty()) {
            text = safeStr(extras.getCharSequence(Notification.EXTRA_TEXT));
        }

        String combined = (title + " " + text).trim();
        if (combined.isEmpty()) return;

        String lower = combined.toLowerCase(Locale.ROOT);
        if (!isTransactionNotification(lower)) return;

        long amount = extractAmount(combined);
        if (amount < 500 || amount > 500_000_000L) return;

        // Deduplicate within 60 seconds
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String sig = sourceApp + "|" + amount + "|" + title;
        long now = System.currentTimeMillis();
        if (sig.equals(prefs.getString(KEY_LAST_SIG, "")) &&
                (now - prefs.getLong(KEY_LAST_TIME, 0L)) < 60_000L) {
            return;
        }

        boolean isIncome = isIncomeNotification(lower);
        String type = isIncome ? "income" : "expense";
        String category = guessCategory(lower, isIncome);
        String dateStr = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(now));
        String timeStr = new SimpleDateFormat("HH:mm", Locale.US).format(new Date(now));
        String note = title.isEmpty() ? sourceApp + ": " + trimNote(text) : title + " — " + trimNote(text);

        try {
            JSONArray queue = new JSONArray(prefs.getString(KEY_PENDING_TXS, "[]"));
            JSONObject tx = new JSONObject();
            tx.put("id", UUID.randomUUID().toString());
            tx.put("amount", amount);
            tx.put("type", type);
            tx.put("category", category);
            tx.put("source", sourceApp);
            tx.put("note", note);
            tx.put("date", dateStr);
            tx.put("time", timeStr);
            tx.put("timestamp", now);
            queue.put(tx);

            // Keep max 50 pending items
            while (queue.length() > 50) {
                queue.remove(0);
            }

            prefs.edit()
                    .putString(KEY_PENDING_TXS, queue.toString())
                    .putString(KEY_LAST_SIG, sig)
                    .putLong(KEY_LAST_TIME, now)
                    .apply();
        } catch (Exception ignored) {
        }
    }

    private static String safeStr(CharSequence cs) {
        return cs == null ? "" : cs.toString().trim();
    }

    private static String trimNote(String s) {
        if (s.length() <= 100) return s;
        return s.substring(0, 97) + "...";
    }

    private static boolean isTransactionNotification(String lower) {
        String[] keywords = {
                "berhasil", "sukses", "bayar", "pembayaran", "qris", "transfer",
                "debit", "kredit", "keluar", "masuk", "terima", "menerima",
                "top up", "topup", "transaksi", "dibayar", "paid", "payment", "sent", "received"
        };
        for (String kw : keywords) {
            if (lower.contains(kw)) return true;
        }
        return false;
    }

    private static boolean isIncomeNotification(String lower) {
        String[] expenseHints = {
                "bayar", "pembayaran", "dibayar", "transfer ke", "kirim ke",
                "debit", "keluar", "qris", "beli", "pembelian", "paid", "sent"
        };
        for (String kw : expenseHints) {
            if (lower.contains(kw)) return false;
        }
        String[] incomeHints = {
                "menerima", "terima dana", "transfer masuk", "dana masuk",
                "saldo masuk", "kredit", "top up berhasil", "topup berhasil", "received"
        };
        for (String kw : incomeHints) {
            if (lower.contains(kw)) return true;
        }
        return false;
    }

    private static String guessCategory(String lower, boolean isIncome) {
        if (isIncome) return "Pemasukan Lain";
        if (lower.contains("kopi") || lower.contains("coffee") || lower.contains("gofood") ||
                lower.contains("shopeefood") || lower.contains("grabfood") || lower.contains("resto") ||
                lower.contains("cafe") || lower.contains("warung") || lower.contains("indomaret") ||
                lower.contains("alfamart") || lower.contains("makan")) {
            return "Makan";
        }
        if (lower.contains("goride") || lower.contains("gocar") || lower.contains("grab") ||
                lower.contains("pertamina") || lower.contains("bensin") || lower.contains("parkir") ||
                TRANSPORT_WORD_PATTERN.matcher(lower).find()) {
            return "Transport";
        }
        if (lower.contains("pln") || lower.contains("listrik") || lower.contains("pulsa") ||
                lower.contains("paket data") || lower.contains("telkomsel") || lower.contains("indihome") ||
                lower.contains("pdam") || lower.contains("tagihan")) {
            return "Tagihan";
        }
        if (lower.contains("netflix") || lower.contains("spotify") || lower.contains("bioskop") ||
                lower.contains("xxi") || lower.contains("cgv") || lower.contains("cinema") ||
                lower.contains("game") || lower.contains("steam") || lower.contains("youtube")) {
            return "Hiburan";
        }
        if (lower.contains("shopee") || lower.contains("tokopedia") || lower.contains("lazada") ||
                lower.contains("tiktok") || lower.contains("blibli")) {
            return "Belanja";
        }
        return "Lainnya";
    }

    private static long extractAmount(String text) {
        Matcher m = AMOUNT_PATTERN.matcher(text);
        if (!m.find()) return -1;
        String numPart = m.group(1);
        if (numPart == null) return -1;
        String digits = numPart.replace(".", "").replace(",", "");
        try {
            return Long.parseLong(digits);
        } catch (NumberFormatException e) {
            return -1;
        }
    }
}
