package app.eira.personal;

import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import com.getcapacitor.BridgeActivity;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import org.json.JSONObject;

/**
 * Eira's main screen. Adds one thing to the default Capacitor activity:
 * when you share a payment message or screenshot to Eira from another app,
 * it hands that text or image to the web app as window.__eiraShare.
 */
public class MainActivity extends BridgeActivity {

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleShare(intent);
    }

    private void handleShare(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        try {
            JSONObject o = new JSONObject();
            o.put("id", System.currentTimeMillis());
            String text = intent.getStringExtra(Intent.EXTRA_TEXT);
            if (text != null) o.put("text", text);
            String type = intent.getType();
            if (type != null && type.startsWith("image/")) {
                @SuppressWarnings("deprecation")
                Uri uri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
                if (uri != null) {
                    String b64 = readImage(uri);
                    if (b64 != null) o.put("image", b64);
                }
            }
            intent.setAction(Intent.ACTION_MAIN);
            deliver(o.toString());
        } catch (Exception ignored) {
        }
    }

    /** Sends the share to the page a few times, in case it is still loading. The page ignores repeats. */
    private void deliver(String json) {
        final String js = "window.__eiraShare=" + json + ";window.dispatchEvent(new Event('eirashare'));";
        Handler h = new Handler(Looper.getMainLooper());
        int[] delays = {400, 1500, 3500, 7000};
        for (int d : delays) {
            h.postDelayed(() -> {
                if (bridge != null && bridge.getWebView() != null) {
                    bridge.getWebView().evaluateJavascript(js, null);
                }
            }, d);
        }
    }

    /** Reads a shared image and shrinks it to at most 1600 px so it is quick to send to Gemini. */
    private String readImage(Uri uri) {
        try {
            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                BitmapFactory.decodeStream(in, null, bounds);
            }
            int sample = 1;
            while (Math.max(bounds.outWidth, bounds.outHeight) / sample > 1600) sample *= 2;
            BitmapFactory.Options opts = new BitmapFactory.Options();
            opts.inSampleSize = sample;
            Bitmap bmp;
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                bmp = BitmapFactory.decodeStream(in, null, opts);
            }
            if (bmp == null) return null;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.JPEG, 82, out);
            return Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return null;
        }
    }
}
