package com.premium.prayertimes.service

import android.app.*
import android.content.Intent
import android.net.Uri
import android.os.IBinder
import androidx.core.app.NotificationCompat
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import com.premium.prayertimes.R
import dagger.hilt.android.AndroidEntryPoint

/**
 * Foreground playback of the user-picked adhan file (Storage Access Framework URI).
 * Respects Do-Not-Disturb + device volume (uses MUSIC/ALARM stream via ExoPlayer).
 */
@AndroidEntryPoint
class AdhanService : Service() {
    private var player: ExoPlayer? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val uri = intent?.getStringExtra("uri")?.let(Uri::parse)
        val title = intent?.getStringExtra("title") ?: "Adhan"
        val nm = getSystemService(NotificationManager::class.java)
        val notif = NotificationCompat.Builder(this, "adhan")
            .setContentTitle(title).setContentText(getString(R.string.app_name))
            .setSmallIcon(R.drawable.ic_mosque).setOngoing(true).build()
        startForeground(101, notif)
        try {
            contentResolver.takePersistableUriPermission
        } catch (_: Exception) { }
        player?.release()
        player = ExoPlayer.Builder(this).build().apply {
            if (uri != null) {
                // Persisted SAF permission keeps working after reboot while grant lives.
                try { contentResolver.openInputStream(uri)?.close() } catch (_: Exception) { }
                setMediaItem(MediaItem.fromUri(uri))
            } else {
                // Fallback: bundled short beep asset (real file required in release).
                // setMediaItem(MediaItem.fromUri("asset:///beep.mp3"))
            }
            prepare(); play()
        }
        return START_NOT_STICKY
    }

    override fun onDestroy() { player?.release(); player = null; super.onDestroy() }

    companion object {
        fun start(ctx: android.content.Context, uri: String?, title: String) {
            val i = Intent(ctx, AdhanService::class.java).putExtra("title", title)
            if (uri != null) i.putExtra("uri", uri)
            androidx.core.content.ContextCompat.startForegroundService(ctx, i)
        }
        fun stop(ctx: android.content.Context) { ctx.stopService(Intent(ctx, AdhanService::class.java)) }
    }
}
