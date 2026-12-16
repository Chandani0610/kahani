package com.kahanilandapp

import android.content.res.AssetFileDescriptor
import android.graphics.Matrix
import android.graphics.SurfaceTexture
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.net.Uri
import android.view.Surface
import android.view.TextureView
import android.view.ViewGroup
import android.widget.FrameLayout
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.common.MapBuilder
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.uimanager.events.RCTEventEmitter

class SplashVideoViewManager : SimpleViewManager<SplashVideoViewContainer>() {

  override fun getName(): String = "SplashVideoView"

  override fun createViewInstance(reactContext: ThemedReactContext): SplashVideoViewContainer {
    return SplashVideoViewContainer(reactContext)
  }

  @ReactProp(name = "sourceUri")
  fun setSourceUri(view: SplashVideoViewContainer, sourceUri: String?) {
    view.setFallbackUri(sourceUri)
  }

  override fun getExportedCustomDirectEventTypeConstants(): Map<String, Any> {
    return MapBuilder.builder<String, Any>()
      .put("topVideoStart", MapBuilder.of("registrationName", "onVideoStart"))
      .put("topVideoEnd", MapBuilder.of("registrationName", "onVideoEnd"))
      .put("topVideoError", MapBuilder.of("registrationName", "onVideoError"))
      .build()
  }

  override fun onDropViewInstance(view: SplashVideoViewContainer) {
    super.onDropViewInstance(view)
    view.releasePlayer()
  }
}

class SplashVideoViewContainer(
  private val themedContext: ThemedReactContext,
) : FrameLayout(themedContext), TextureView.SurfaceTextureListener, LifecycleEventListener {

  private val textureView: TextureView = TextureView(themedContext)
  private var mediaPlayer: MediaPlayer? = null
  private var surface: Surface? = null
  private var fallbackUri: String? = null
  private var startedDispatched = false
  private var endedDispatched = false
  private var errorDispatched = false
  private var isReleased = false
  private var videoWidth = 0
  private var videoHeight = 0

  init {
    setBackgroundColor(android.graphics.Color.BLACK)
    textureView.layoutParams = LayoutParams(
      ViewGroup.LayoutParams.MATCH_PARENT,
      ViewGroup.LayoutParams.MATCH_PARENT
    )
    textureView.surfaceTextureListener = this
    addView(textureView)
    try {
      themedContext.addLifecycleEventListener(this)
    } catch (_: Exception) {}
  }

  override fun onHostResume() {}

  override fun onHostPause() {
    releasePlayer()
  }

  override fun onHostDestroy() {
    releasePlayer()
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    releasePlayer()
  }

  fun setFallbackUri(uri: String?) {
    fallbackUri = uri
    if (surface != null && mediaPlayer == null && !endedDispatched) {
      startPlayback(surface!!)
    }
  }

  private fun dispatchEvent(eventName: String) {
    try {
      themedContext
        .getJSModule(RCTEventEmitter::class.java)
        .receiveEvent(id, eventName, Arguments.createMap())
    } catch (_: Exception) {}
  }

  private fun updateCenterCropTransform() {
    val viewWidth = textureView.width.toFloat()
    val viewHeight = textureView.height.toFloat()
    if (viewWidth <= 0f || viewHeight <= 0f || videoWidth <= 0 || videoHeight <= 0) {
      return
    }

    val videoRatio = videoWidth.toFloat() / videoHeight.toFloat()
    val viewRatio = viewWidth / viewHeight

    val scaleX: Float
    val scaleY: Float
    if (videoRatio > viewRatio) {
      scaleX = videoRatio / viewRatio
      scaleY = 1f
    } else {
      scaleX = 1f
      scaleY = viewRatio / videoRatio
    }

    val matrix = Matrix()
    matrix.setScale(scaleX, scaleY, viewWidth / 2f, viewHeight / 2f)
    textureView.setTransform(matrix)
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    textureView.post { updateCenterCropTransform() }
  }

  private fun openBundledAssetDescriptor(): AssetFileDescriptor? {
    val assetPaths = listOf(
      "videos/mainscreen1_video.mp4",
      "mainscreen1_video.mp4",
    )
    for (assetPath in assetPaths) {
      try {
        return themedContext.assets.openFd(assetPath)
      } catch (_: Exception) {}
    }

    val rawNames = listOf(
      "src_assets_video_mainscreen1video",
      "mainscreen1_video",
    )
    for (rawName in rawNames) {
      try {
        val resId = themedContext.resources.getIdentifier(rawName, "raw", themedContext.packageName)
        if (resId != 0) {
          return themedContext.resources.openRawResourceFd(resId)
        }
      } catch (_: Exception) {}
    }
    return null
  }

  private fun startPlayback(targetSurface: Surface) {
    releaseMediaPlayerOnly()
    startedDispatched = false
    endedDispatched = false
    errorDispatched = false

    val player = MediaPlayer()
    mediaPlayer = player

    try {
      player.setAudioAttributes(
        AudioAttributes.Builder()
          .setUsage(AudioAttributes.USAGE_MEDIA)
          .setContentType(AudioAttributes.CONTENT_TYPE_MOVIE)
          .build()
      )
      player.setSurface(targetSurface)

      val afd = openBundledAssetDescriptor()
      if (afd != null) {
        afd.use {
          player.setDataSource(it.fileDescriptor, it.startOffset, it.length)
        }
      } else if (!fallbackUri.isNullOrBlank()) {
        player.setDataSource(themedContext, Uri.parse(fallbackUri))
      } else {
        throw IllegalStateException("Splash video source not found")
      }

      player.setOnVideoSizeChangedListener { _, width, height ->
        videoWidth = width
        videoHeight = height
        textureView.post { updateCenterCropTransform() }
      }

      player.setOnPreparedListener { mp ->
        videoWidth = mp.videoWidth
        videoHeight = mp.videoHeight
        textureView.post { updateCenterCropTransform() }
        try {
          mp.setVolume(1f, 1f)
          mp.start()
          if (!startedDispatched) {
            startedDispatched = true
            dispatchEvent("topVideoStart")
          }
        } catch (_: Exception) {
          if (!errorDispatched) {
            errorDispatched = true
            dispatchEvent("topVideoError")
          }
        }
      }

      player.setOnCompletionListener {
        if (!endedDispatched) {
          endedDispatched = true
          dispatchEvent("topVideoEnd")
        }
      }

      player.setOnErrorListener { _, _, _ ->
        if (!errorDispatched) {
          errorDispatched = true
          dispatchEvent("topVideoError")
        }
        true
      }

      player.prepareAsync()
    } catch (_: Exception) {
      releaseMediaPlayerOnly()
      if (!errorDispatched) {
        errorDispatched = true
        dispatchEvent("topVideoError")
      }
    }
  }

  private fun releaseMediaPlayerOnly() {
    val mp = mediaPlayer ?: return
    mediaPlayer = null
    try {
      mp.setOnPreparedListener(null)
      mp.setOnCompletionListener(null)
      mp.setOnErrorListener(null)
      mp.setOnVideoSizeChangedListener(null)
      mp.setSurface(null)
    } catch (_: Exception) {}
    Thread {
      try {
        if (mp.isPlaying) {
          mp.stop()
        }
      } catch (_: Exception) {}
      try {
        mp.reset()
      } catch (_: Exception) {}
      try {
        mp.release()
      } catch (_: Exception) {}
    }.start()
  }

  fun releasePlayer() {
    if (isReleased) return
    isReleased = true
    try {
      themedContext.removeLifecycleEventListener(this)
    } catch (_: Exception) {}
    releaseMediaPlayerOnly()
    surface?.release()
    surface = null
  }

  override fun onSurfaceTextureAvailable(surfaceTexture: SurfaceTexture, width: Int, height: Int) {
    surface?.release()
    val newSurface = Surface(surfaceTexture)
    surface = newSurface
    startPlayback(newSurface)
  }

  override fun onSurfaceTextureSizeChanged(surfaceTexture: SurfaceTexture, width: Int, height: Int) {
    updateCenterCropTransform()
  }

  override fun onSurfaceTextureDestroyed(surfaceTexture: SurfaceTexture): Boolean {
    releasePlayer()
    return true
  }

  override fun onSurfaceTextureUpdated(surfaceTexture: SurfaceTexture) {}
}
