package com.kahanilandapp

import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.SoundPool
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File
import java.io.FileOutputStream
import java.util.Locale

class LearningSpeechModule(
  private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext), TextToSpeech.OnInitListener {
  private var ready = false
  private var pendingText: String? = null
  private var pendingLang: String? = null
  private var textToSpeech: TextToSpeech? = null
  private var soundPool: SoundPool? = null
  private var popSoundId: Int = 0
  private var mediaPlayer: MediaPlayer? = null
  private var currentSessionId: Int = 0

  init {
    try {
      textToSpeech = TextToSpeech(reactContext.applicationContext, this)
    } catch (e: Exception) {
      ready = false
    }
    try {
      val attrs = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_GAME)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()
      soundPool = SoundPool.Builder()
        .setMaxStreams(8)
        .setAudioAttributes(attrs)
        .build()
      val resId = reactContext.resources.getIdentifier("balloon_pop", "raw", reactContext.packageName)
      if (resId != 0) {
        popSoundId = soundPool?.load(reactContext, resId, 1) ?: 0
      }
    } catch (e: Exception) {
      soundPool = null
    }
  }

  override fun getName() = "LearningSpeech"

  private fun sendEvent(eventName: String, params: Any?) {
    try {
      reactContext
        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        .emit(eventName, params)
    } catch (e: Exception) {
      // ReactContext might be torn down or not yet attached
    }
  }

  private var currentIsHindi: Boolean? = null
  private var cachedHindiVoice: android.speech.tts.Voice? = null
  private var cachedEnglishVoice: android.speech.tts.Voice? = null

  private fun selectSweetGirlVoice(voices: Set<android.speech.tts.Voice>?, isHindi: Boolean): android.speech.tts.Voice? {
    if (voices == null || voices.isEmpty()) return null
    return if (isHindi) {
      voices.filter { v ->
        val name = v.name.lowercase()
        val lang = v.locale.language.lowercase()
        (lang.startsWith("hi") || name.contains("hi-in") || name.contains("hin")) &&
        !name.contains("male") && !name.contains("man")
      }.maxByOrNull { v ->
        val name = v.name.lowercase()
        val isExplicitFemale = name.contains("female") || name.contains("girl") || name.contains("woman")
        when {
          isExplicitFemale -> 100
          name.contains("hid") || name.contains("cfc") || name.contains("cce") || name.contains("hie") || name.contains("hia") -> 60
          else -> 20
        }
      } ?: voices.firstOrNull { v ->
        (v.locale.language.lowercase().startsWith("hi") || v.name.lowercase().contains("hi-in")) && !v.name.lowercase().contains("male")
      } ?: voices.firstOrNull { v ->
        v.locale.language.lowercase().startsWith("hi") || v.name.lowercase().contains("hi-in")
      }
    } else {
      voices.filter { v ->
        val name = v.name.lowercase()
        val lang = v.locale.language.lowercase()
        (lang.startsWith("en") || name.contains("en-in") || name.contains("en-us") || name.contains("en-gb")) &&
        !name.contains("male") && !name.contains("man")
      }.maxByOrNull { v ->
        val name = v.name.lowercase()
        val isExplicitFemale = name.contains("female") || name.contains("girl") || name.contains("woman")
        val isIndiaLocale = v.locale.country.equals("IN", ignoreCase = true) || name.contains("en-in")
        when {
          isExplicitFemale && isIndiaLocale -> 120
          isExplicitFemale -> 100
          isIndiaLocale -> 60
          else -> 20
        }
      } ?: voices.firstOrNull { v ->
        v.locale.language.lowercase().startsWith("en") && !v.name.lowercase().contains("male")
      } ?: voices.firstOrNull { v ->
        v.locale.language.lowercase().startsWith("en")
      }
    }
  }

  private fun applyVoiceAndLocale(isHindi: Boolean) {
    if (!ready || textToSpeech == null) return

    try {
      if (isHindi) {
        val hiLocale = Locale("hi", "IN")
        val langResult = textToSpeech?.setLanguage(hiLocale) ?: TextToSpeech.LANG_NOT_SUPPORTED
        if (langResult == TextToSpeech.LANG_MISSING_DATA || langResult == TextToSpeech.LANG_NOT_SUPPORTED) {
          textToSpeech?.setLanguage(Locale("hi"))
        }
        if (cachedHindiVoice == null) {
          cachedHindiVoice = selectSweetGirlVoice(textToSpeech?.voices, true)
        }
        cachedHindiVoice?.let { textToSpeech?.voice = it }
      } else {
        val enLocale = Locale("en", "IN")
        val langResult = textToSpeech?.setLanguage(enLocale) ?: TextToSpeech.LANG_NOT_SUPPORTED
        if (langResult == TextToSpeech.LANG_MISSING_DATA || langResult == TextToSpeech.LANG_NOT_SUPPORTED) {
          textToSpeech?.setLanguage(Locale.US)
        }
        if (cachedEnglishVoice == null) {
          cachedEnglishVoice = selectSweetGirlVoice(textToSpeech?.voices, false)
        }
        cachedEnglishVoice?.let { textToSpeech?.voice = it }
      }
      currentIsHindi = isHindi
    } catch (e: Exception) {}
  }

  override fun onInit(status: Int) {
    ready = status == TextToSpeech.SUCCESS
    if (ready) {
      try {
        textToSpeech?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
          override fun onStart(utteranceId: String?) {
            val map = Arguments.createMap()
            map.putString("utteranceId", utteranceId)
            sendEvent("onSpeechStart", map)
          }

          override fun onDone(utteranceId: String?) {
            if (utteranceId != null && utteranceId.startsWith("chunk-")) {
              return
            }
            val map = Arguments.createMap()
            map.putString("utteranceId", utteranceId)
            sendEvent("onSpeechDone", map)
          }

          override fun onError(utteranceId: String?) {
            val map = Arguments.createMap()
            map.putString("utteranceId", utteranceId)
            map.putString("error", "Speech failed")
            sendEvent("onSpeechError", map)
          }

          override fun onError(utteranceId: String?, errorCode: Int) {
            val map = Arguments.createMap()
            map.putString("utteranceId", utteranceId)
            map.putInt("errorCode", errorCode)
            sendEvent("onSpeechError", map)
          }
        })

        applyVoiceAndLocale(false)
        textToSpeech?.setSpeechRate(0.96f)
        textToSpeech?.setPitch(1.26f)

        pendingText?.let { text ->
          speakWithVoice(text, pendingLang ?: "en-IN")
          pendingText = null
          pendingLang = null
        }
      } catch (e: Exception) {
        ready = false
      }
    }
  }

  @ReactMethod
  fun speak(text: String) {
    speakWithVoice(text, "en-IN")
  }

  @ReactMethod
  fun speakWithVoice(text: String, lang: String) {
    if (!ready || textToSpeech == null) {
      pendingText = text
      pendingLang = lang
      return
    }
    try {
      stopAudioInternal()
      val isHindi = when {
        lang.startsWith("hi") -> true
        lang.startsWith("en") -> false
        else -> text.count { it in '\u0900'..'\u097F' } > text.length / 3
      }
      applyVoiceAndLocale(isHindi)
      textToSpeech?.setSpeechRate(0.96f)
      textToSpeech?.setPitch(1.26f)

      if (text.length > 2200) {
        val sentences = text.split(Regex("(?<=[.!?\n])\\s+"))
        var currentChunk = StringBuilder()
        val chunks = mutableListOf<String>()
        for (s in sentences) {
          if (currentChunk.length + s.length > 1800 && currentChunk.isNotEmpty()) {
            chunks.add(currentChunk.toString().trim())
            currentChunk = StringBuilder()
          }
          currentChunk.append(s).append(" ")
        }
        if (currentChunk.isNotEmpty()) {
          chunks.add(currentChunk.toString().trim())
        }

        chunks.forEachIndexed { idx, chunk ->
          val uid = if (idx == chunks.size - 1) "kahaniland-${System.currentTimeMillis()}" else "chunk-${idx}"
          val queueMode = if (idx == 0) TextToSpeech.QUEUE_FLUSH else TextToSpeech.QUEUE_ADD
          textToSpeech?.speak(chunk, queueMode, null, uid)
        }
      } else {
        val utteranceId = "kahaniland-${System.currentTimeMillis()}"
        textToSpeech?.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId)
      }
    } catch (e: Exception) {
      // Ignore speak failure
    }
  }

  private fun stopAudioInternal() {
    try {
      mediaPlayer?.let { mp ->
        try {
          if (mp.isPlaying) {
            mp.stop()
          }
        } catch (e: Exception) {}
        try { mp.reset() } catch (e: Exception) {}
        try { mp.release() } catch (e: Exception) {}
      }
    } catch (e: Exception) {
      // Ignore cleanup error
    } finally {
      mediaPlayer = null
    }
  }

  @ReactMethod
  fun playAudio(url: String, promise: Promise) {
    playAudioWithSession(url, 0, promise)
  }

  @ReactMethod
  fun playAudioWithSession(url: String, sessionId: Int, promise: Promise) {
    try {
      stopAudioInternal()
      currentSessionId = sessionId
      val player = MediaPlayer()
      mediaPlayer = player

      val attrs = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build()
      player.setAudioAttributes(attrs)

      when {
        url.startsWith("asset:///") -> {
          val assetName = url.substring("asset:///".length)
          val afd = reactContext.assets.openFd(assetName)
          player.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
          afd.close()
        }
        url.startsWith("file://") -> {
          val filePath = url.substring("file://".length)
          player.setDataSource(filePath)
        }
        else -> {
          player.setDataSource(url)
        }
      }

      player.setOnPreparedListener { mp ->
        try {
          mp.start()
          promise.resolve(true)
        } catch (e: Exception) {
          promise.reject("PLAY_ERROR", e.message)
        }
      }

      player.setOnCompletionListener { mp ->
        try {
          mp.reset()
          mp.release()
        } catch (e: Exception) {}
        if (mediaPlayer == mp) {
          mediaPlayer = null
        }
        val map = Arguments.createMap()
        map.putString("url", url)
        map.putInt("sessionId", sessionId)
        sendEvent("onAudioPlaybackComplete", map)
      }

      player.setOnErrorListener { mp, what, extra ->
        try {
          mp.reset()
          mp.release()
        } catch (e: Exception) {}
        if (mediaPlayer == mp) {
          mediaPlayer = null
        }
        val map = Arguments.createMap()
        map.putString("url", url)
        map.putInt("sessionId", sessionId)
        map.putInt("what", what)
        map.putInt("extra", extra)
        sendEvent("onAudioPlaybackError", map)
        false
      }

      player.prepareAsync()
    } catch (e: Exception) {
      promise.reject("INIT_ERROR", e.message)
    }
  }

  @ReactMethod
  fun saveAudioFile(filename: String, base64Data: String, promise: Promise) {
    try {
      val audioDir = File(reactContext.filesDir, "audio")
      if (!audioDir.exists()) {
        audioDir.mkdirs()
      }
      val file = File(audioDir, filename)
      val bytes = Base64.decode(base64Data, Base64.DEFAULT)
      FileOutputStream(file).use { fos ->
        fos.write(bytes)
        fos.flush()
      }
      promise.resolve(file.absolutePath)
    } catch (e: Exception) {
      promise.reject("SAVE_AUDIO_ERROR", e.message)
    }
  }

  @ReactMethod
  fun getAudioFilePath(filename: String, promise: Promise) {
    try {
      val file = File(File(reactContext.filesDir, "audio"), filename)
      if (file.exists() && file.length() > 0) {
        promise.resolve(file.absolutePath)
      } else {
        promise.resolve(null)
      }
    } catch (e: Exception) {
      promise.resolve(null)
    }
  }

  @ReactMethod
  fun isAudioFileExists(filename: String, promise: Promise) {
    try {
      val file = File(File(reactContext.filesDir, "audio"), filename)
      promise.resolve(file.exists() && file.length() > 0)
    } catch (e: Exception) {
      promise.resolve(false)
    }
  }

  @ReactMethod
  fun deleteAudioFile(filename: String, promise: Promise) {
    try {
      val file = File(File(reactContext.filesDir, "audio"), filename)
      if (file.exists()) {
        val deleted = file.delete()
        promise.resolve(deleted)
      } else {
        promise.resolve(true)
      }
    } catch (e: Exception) {
      promise.reject("DELETE_ERROR", e.message)
    }
  }

  @ReactMethod
  fun getAudioDirectoryPath(promise: Promise) {
    try {
      val audioDir = File(reactContext.filesDir, "audio")
      if (!audioDir.exists()) {
        audioDir.mkdirs()
      }
      promise.resolve(audioDir.absolutePath)
    } catch (e: Exception) {
      promise.reject("DIR_ERROR", e.message)
    }
  }

  @ReactMethod
  fun isAssetExists(assetPath: String, promise: Promise) {
    try {
      val clean = assetPath.removePrefix("asset:///")
      val afd = reactContext.assets.openFd(clean)
      afd.close()
      promise.resolve(true)
    } catch (e: Exception) {
      promise.resolve(false)
    }
  }

  @ReactMethod
  fun synthesizeToFile(text: String, filename: String, lang: String, promise: Promise) {
    if (!ready || textToSpeech == null) {
      promise.reject("NOT_READY", "TextToSpeech engine is not ready")
      return
    }
    try {
      val audioDir = File(reactContext.filesDir, "audio")
      if (!audioDir.exists()) {
        audioDir.mkdirs()
      }
      val file = File(audioDir, filename)
      if (file.exists() && file.length() > 0) {
        promise.resolve(file.absolutePath)
        return
      }

      val isHindi = lang.startsWith("hi") || text.any { it in '\u0900'..'\u097F' }
      val locale = if (isHindi) Locale("hi", "IN") else Locale("en", "IN")
      var langResult = textToSpeech?.setLanguage(locale) ?: TextToSpeech.LANG_NOT_SUPPORTED
      if (isHindi && (langResult == TextToSpeech.LANG_MISSING_DATA || langResult == TextToSpeech.LANG_NOT_SUPPORTED)) {
        textToSpeech?.setLanguage(Locale("hi"))
      } else if (!isHindi && (langResult == TextToSpeech.LANG_MISSING_DATA || langResult == TextToSpeech.LANG_NOT_SUPPORTED)) {
        textToSpeech?.setLanguage(Locale.US)
      }

      textToSpeech?.setSpeechRate(0.96f)
      textToSpeech?.setPitch(1.26f)

      try {
        val selectedVoice = if (isHindi) {
          if (cachedHindiVoice == null) {
            cachedHindiVoice = selectSweetGirlVoice(textToSpeech?.voices, true)
          }
          cachedHindiVoice
        } else {
          if (cachedEnglishVoice == null) {
            cachedEnglishVoice = selectSweetGirlVoice(textToSpeech?.voices, false)
          }
          cachedEnglishVoice
        }
        if (selectedVoice != null) {
          textToSpeech?.voice = selectedVoice
        }
      } catch (e: Exception) {}

      val params = Bundle()
      val utteranceId = "synth_${System.currentTimeMillis()}"
      var isResolved = false

      textToSpeech?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
        override fun onStart(id: String?) {}

        override fun onDone(id: String?) {
          if (id == utteranceId && !isResolved) {
            isResolved = true
            promise.resolve(file.absolutePath)
          }
        }

        override fun onError(id: String?) {
          if (id == utteranceId && !isResolved) {
            isResolved = true
            promise.reject("SYNTH_FAILED", "Synthesis failed")
          }
        }
      })

      val res = textToSpeech?.synthesizeToFile(text, params, file, utteranceId)
      if (res != TextToSpeech.SUCCESS && !isResolved) {
        isResolved = true
        promise.reject("SYNTH_FAILED", "synthesizeToFile returned code: $res")
      }
    } catch (e: Exception) {
      promise.reject("SYNTH_ERROR", e.message)
    }
  }

  @ReactMethod
  fun clearAudioCache(promise: Promise) {
    try {
      val audioDir = File(reactContext.filesDir, "audio")
      if (audioDir.exists() && audioDir.isDirectory) {
        audioDir.listFiles()?.forEach { file ->
          try { file.delete() } catch (e: Exception) {}
        }
      }
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("CLEAR_ERROR", e.message)
    }
  }

  @ReactMethod
  fun stopAudio(promise: Promise) {
    stopAudioInternal()
    promise.resolve(true)
  }

  @ReactMethod
  fun pauseAudio(promise: Promise) {
    try {
      mediaPlayer?.let { mp ->
        if (mp.isPlaying) {
          mp.pause()
          promise.resolve(true)
          return
        }
      }
      promise.resolve(false)
    } catch (e: Exception) {
      promise.reject("PAUSE_ERROR", e.message)
    }
  }

  @ReactMethod
  fun resumeAudio(promise: Promise) {
    try {
      mediaPlayer?.let { mp ->
        mp.start()
        promise.resolve(true)
        return
      }
      promise.resolve(false)
    } catch (e: Exception) {
      promise.reject("RESUME_ERROR", e.message)
    }
  }

  @ReactMethod
  fun isAudioPlaying(promise: Promise) {
    val playing = try {
      mediaPlayer?.isPlaying ?: false
    } catch (e: Exception) {
      false
    }
    promise.resolve(playing)
  }

  @ReactMethod
  fun stop() {
    stopAudioInternal()
    try {
      textToSpeech?.stop()
    } catch (e: Exception) {
      // Ignore stop failure
    }
  }

  @ReactMethod(isBlockingSynchronousMethod = true)
  fun playPopSound(): Boolean {
    return try {
      if (soundPool != null && popSoundId != 0) {
        val streamId = soundPool?.play(popSoundId, 1.0f, 1.0f, 1, 0, 1.0f) ?: 0
        streamId != 0
      } else {
        false
      }
    } catch (e: Exception) {
      false
    }
  }

  override fun invalidate() {
    stopAudioInternal()
    try {
      textToSpeech?.stop()
      textToSpeech?.shutdown()
    } catch (e: Exception) {
      // Ignore shutdown failure
    } finally {
      textToSpeech = null
    }
    try {
      soundPool?.release()
    } catch (e: Exception) {
      // Ignore release failure
    } finally {
      soundPool = null
    }
    super.invalidate()
  }
}
