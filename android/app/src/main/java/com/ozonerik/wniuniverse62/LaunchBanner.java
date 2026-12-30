package com.ozonerik.wniuniverse62;

import android.app.Activity;
import android.content.Context;
import android.view.ViewGroup;
import androidx.appcompat.widget.AppCompatImageView;
import androidx.core.content.ContextCompat;
import androidx.core.view.OneShotPreDrawListener;

/**
 * Banner pembuka satu layar penuh (res/drawable-nodpi/splash.webp).
 * Splash bawaan Android hanya bisa menampilkan ikon di tengah, jadi banner dipasang di atas permainan
 * sejak bingkai pertama, lalu memudar sementara permainan dimuat di belakangnya.
 */
final class LaunchBanner extends AppCompatImageView {

    static final long SHOW_MS = 2000;
    static final long FADE_MS = 300;

    private LaunchBanner(Context context) {
        super(context);
        setBackgroundColor(ContextCompat.getColor(context, R.color.splash_background));
        setImageResource(R.drawable.splash);
        setScaleType(ScaleType.CENTER_CROP);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        // Menahan sentuhan supaya tombol di belakang banner tidak tertekan.
        setClickable(true);
    }

    static LaunchBanner show(Activity activity) {
        LaunchBanner banner = new LaunchBanner(activity);
        activity.addContentView(
            banner,
            new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        );
        // Waktu dihitung sejak banner benar-benar digambar, bukan sejak aplikasi mulai dimuat.
        OneShotPreDrawListener.add(banner, () -> banner.postDelayed(banner::hide, SHOW_MS));
        return banner;
    }

    /** Gambarnya 4:3 dengan tepi atas dan bawah kosong. Jendela yang lebih sempit dari itu menampilkannya utuh. */
    @Override
    protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
        super.onMeasure(widthMeasureSpec, heightMeasureSpec);
        boolean narrow = getMeasuredWidth() * 3 < getMeasuredHeight() * 4;
        setScaleType(narrow ? ScaleType.FIT_CENTER : ScaleType.CENTER_CROP);
    }

    private void hide() {
        animate()
            .alpha(0f)
            .setDuration(FADE_MS)
            .withEndAction(() -> {
                if (getParent() instanceof ViewGroup parent) parent.removeView(this);
                setImageDrawable(null);
            });
    }
}
