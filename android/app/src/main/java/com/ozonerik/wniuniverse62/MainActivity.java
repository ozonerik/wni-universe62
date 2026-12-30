package com.ozonerik.wniuniverse62;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);
        // Juga melebarkan jendela ke area kamera (cutout) di semua versi Android yang mendukungnya.
        EdgeToEdge.enable(this);
        hideSystemBars();
        if (savedInstanceState == null) LaunchBanner.show(this);
    }

    /** Bilah bisa muncul lagi setelah keyboard, dialog, atau pindah aplikasi, jadi disembunyikan ulang di sini. */
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    /** Layar penuh. Usapan dari tepi layar memunculkan bilah status dan navigasi sebentar. */
    private void hideSystemBars() {
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }
}
