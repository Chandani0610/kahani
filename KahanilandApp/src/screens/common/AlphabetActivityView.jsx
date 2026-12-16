// src/screens/common/AlphabetActivityView.jsx
import React, { memo, forwardRef, useImperativeHandle, useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TouchableWithoutFeedback,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { WebView } from 'react-native-webview';
import SoundHelper from '../../utils/SoundHelper';
import { ALPHABET_BY_LETTER } from '../../data/alphabetData';
import { getSceneScriptForLetter } from './alphabetCanvasScenes';

// Unified 60fps animated educational scenes replace legacy static videos across A-Z
export const ALPHABET_VIDEO_SOURCES = {};

// Detailed activity & animated educational video definitions for all 26 alphabets A-Z
export const ALPHABET_ACTIVITIES = {
  A: {
    character: '🐰',
    characterName: 'Rabbit',
    object: '🍎',
    objectName: 'Apple',
    actionText: 'Rabbit holds and eats the sweet apple! 😋',
    hint: 'A for Apple (सेब)',
    decorations: ['✨', '⭐', '❤️'],
    videoTitle: 'A for Apple Animated Story',
  },
  B: {
    character: '🐶',
    characterName: 'Puppy',
    object: '⚽',
    objectName: 'Ball',
    actionText: 'Puppy throws and catches the bouncing ball! 🐾',
    hint: 'B for Ball (गेंद)',
    decorations: ['⭐', '✨', '🐾'],
    videoTitle: 'B for Ball Animated Story',
  },
  C: {
    character: '🐱',
    characterName: 'Cat',
    object: '🧶',
    objectName: 'Ball of Wool',
    actionText: 'Cute cat pounces and plays with yarn! 🧶',
    hint: 'C for Cat (बिल्ली)',
    decorations: ['🐾', '✨', '💖'],
    videoTitle: 'C for Cat Animated Story',
  },
  D: {
    character: '🐕',
    characterName: 'Dog',
    object: '🦴',
    objectName: 'Toy Bone',
    actionText: 'Puppy runs and catches the toy bone! 🦴',
    hint: 'D for Dog (कुत्ता)',
    decorations: ['⭐', '🐾', '✨'],
    videoTitle: 'D for Dog Animated Story',
  },
  E: {
    character: '🐘',
    characterName: 'Elephant',
    object: '💦',
    objectName: 'Water Spray',
    actionText: 'Baby elephant sprays cool water with its trunk! 💧',
    hint: 'E for Elephant (हाथी)',
    decorations: ['🫧', '💧', '🌈'],
    videoTitle: 'E for Elephant Animated Story',
  },
  F: {
    character: '🐠',
    characterName: 'Fish',
    object: '🫧',
    objectName: 'Bubbles',
    actionText: 'Colourful fish swims and blows bubbles! 🌊',
    hint: 'F for Fish (मछली)',
    decorations: ['🫧', '🌊', '✨'],
    videoTitle: 'F for Fish Animated Story',
  },
  G: {
    character: '🐒',
    characterName: 'Monkey',
    object: '🍇',
    objectName: 'Grapes',
    actionText: 'Monkey picks juicy grapes and eats them! 🍇',
    hint: 'G for Grapes (अंगूर)',
    decorations: ['🌿', '✨', '🍇'],
    videoTitle: 'G for Grapes Animated Story',
  },
  H: {
    character: '👦',
    characterName: 'Little Builder',
    object: '🏠',
    objectName: 'House',
    actionText: 'Building a colourful house with blocks! 🧱',
    hint: 'H for House (घर)',
    decorations: ['🧱', '✨', '⭐'],
    videoTitle: 'H for House Animated Story',
  },
  I: {
    character: '🧒',
    characterName: 'Child',
    object: '🍦',
    objectName: 'Ice Cream',
    actionText: 'Child holds yummy ice cream and takes a lick! 😋',
    hint: 'I for Ice Cream (आइसक्रीम)',
    decorations: ['💖', '✨', '⭐'],
    videoTitle: 'I for Ice Cream Animated Story',
  },
  J: {
    character: '🐻',
    characterName: 'Bear',
    object: '🧃',
    objectName: 'Juice',
    actionText: 'Cute bear drinks juice through a straw! 🥤',
    hint: 'J for Juice (रस)',
    decorations: ['🫧', '✨', '🍊'],
    videoTitle: 'J for Juice Animated Story',
  },
  K: {
    character: '🧒',
    characterName: 'Child',
    object: '🪁',
    objectName: 'Kite',
    actionText: 'Flying a colourful kite high in the sky! ☁️',
    hint: 'K for Kite (पतंग)',
    decorations: ['☁️', '✨', '🎈'],
    videoTitle: 'K for Kite Animated Story',
  },
  L: {
    character: '🦁',
    characterName: 'Baby Lion',
    object: '👑',
    objectName: 'Crown',
    actionText: 'Baby lion walks and gives a gentle roar! 🦁',
    hint: 'L for Lion (शेर)',
    decorations: ['✨', '⭐', '🌿'],
    videoTitle: 'L for Lion Animated Story',
  },
  M: {
    character: '🐵',
    characterName: 'Monkey',
    object: '🍌',
    objectName: 'Banana',
    actionText: 'Monkey climbs the tree and eats a banana! 🌴',
    hint: 'M for Monkey (बंदर)',
    decorations: ['🌴', '🍌', '✨'],
    videoTitle: 'M for Monkey Animated Story',
  },
  N: {
    character: '🐦',
    characterName: 'Mother Bird',
    object: '🪹',
    objectName: 'Nest',
    actionText: 'Mother bird brings food to baby chicks in nest! 🐣',
    hint: 'N for Nest (घोंसला)',
    decorations: ['🐣', '🌿', '🎶'],
    videoTitle: 'N for Nest Animated Story',
  },
  O: {
    character: '🐰',
    characterName: 'Rabbit',
    object: '🍊',
    objectName: 'Orange',
    actionText: 'Rabbit peels an orange and eats a juicy slice! 🍊',
    hint: 'O for Orange (संतरा)',
    decorations: ['✨', '🍊', '⭐'],
    videoTitle: 'O for Orange Animated Story',
  },
  P: {
    character: '🦜',
    characterName: 'Parrot',
    object: '🌿',
    objectName: 'Tree Branch',
    actionText: 'Colourful parrot perches and speaks nicely! 🎶',
    hint: 'P for Parrot (तोता)',
    decorations: ['🎶', '✨', '🍃'],
    videoTitle: 'P for Parrot Animated Story',
  },
  Q: {
    character: '👸',
    characterName: 'Queen',
    object: '👑',
    objectName: 'Golden Crown',
    actionText: 'Cute queen wears crown and waves gracefully! ✨',
    hint: 'Q for Queen (रानी)',
    decorations: ['✨', '⭐', '💖'],
    videoTitle: 'Q for Queen Animated Story',
  },
  R: {
    character: '🐰',
    characterName: 'Rabbit',
    object: '🥕',
    objectName: 'Carrot',
    actionText: 'Fluffy rabbit hops and munches a crunchy carrot! 🥕',
    hint: 'R for Rabbit (खरगोश)',
    decorations: ['⭐', '✨', '🌿'],
    videoTitle: 'R for Rabbit Animated Story',
  },
  S: {
    character: '☀️',
    characterName: 'Smiling Sun',
    object: '☁️',
    objectName: 'Sunbeams',
    actionText: 'Smiling sun rises and spreads warm golden rays! 🌅',
    hint: 'S for Sun (सूरज)',
    decorations: ['✨', '⭐', '🌈'],
    videoTitle: 'S for Sun Animated Story',
  },
  T: {
    character: '🐯',
    characterName: 'Baby Tiger',
    object: '🍃',
    objectName: 'Jungle Leaves',
    actionText: 'Baby tiger walks and pounces at jungle leaves! 🐾',
    hint: 'T for Tiger (बाघ)',
    decorations: ['🍃', '🐾', '✨'],
    videoTitle: 'T for Tiger Animated Story',
  },
  U: {
    character: '👧',
    characterName: 'Child',
    object: '☂️',
    objectName: 'Umbrella',
    actionText: 'Child opens a bright umbrella in the rain! 🌧️',
    hint: 'U for Umbrella (छाता)',
    decorations: ['💧', '🌧️', '🌈'],
    videoTitle: 'U for Umbrella Animated Story',
  },
  V: {
    character: '🚐',
    characterName: 'Van',
    object: '🛣️',
    objectName: 'Road',
    actionText: 'Colourful van drives smoothly along the road! 💨',
    hint: 'V for Van (वैन)',
    decorations: ['💨', '⭐', '✨'],
    videoTitle: 'V for Van Animated Story',
  },
  W: {
    character: '🍉',
    characterName: 'Watermelon Slice',
    object: '🍉',
    objectName: 'Watermelon',
    actionText: 'Juicy sweet watermelon slice with refreshing melon seeds! 🍉',
    hint: 'W for Watermelon (तरबूज)',
    decorations: ['🍉', '✨', '🌱'],
    videoTitle: 'W for Watermelon Animated Story',
  },
  X: {
    character: '🧒',
    characterName: 'Child',
    object: '🎹',
    objectName: 'Xylophone',
    actionText: 'Child plays colourful xylophone with sweet notes! 🎶',
    hint: 'X for Xylophone (ज़ाइलोफोन)',
    decorations: ['🎶', '🎵', '✨'],
    videoTitle: 'X for Xylophone Animated Story',
  },
  Y: {
    character: '🐃',
    characterName: 'Yak',
    object: '❄️',
    objectName: 'Snow',
    actionText: 'Cute yak walks gently through snowy mountains! 🏔️',
    hint: 'Y for Yak (याक)',
    decorations: ['❄️', '🏔️', '✨'],
    videoTitle: 'Y for Yak Animated Story',
  },
  Z: {
    character: '🦓',
    characterName: 'Zebra',
    object: '🌾',
    objectName: 'Savanna Grass',
    actionText: 'Zebra runs and displays black & white stripes! ✨',
    hint: 'Z for Zebra (ज़ेब्रा)',
    decorations: ['🌾', '⭐', '✨'],
    videoTitle: 'Z for Zebra Animated Story',
  },
};

// Synchronized sound-effect cue schedule per 8-second looping cycle (starts after clear pronunciation finishes)
const ALPHABET_SFX_CUES = {
  A: [{ key: 'hop', time: 2.3 }, { key: 'crunch', time: 3.6 }, { key: 'crunch', time: 4.8 }, { key: 'sparkle', time: 6.1 }],
  B: [{ key: 'bark', time: 2.3 }, { key: 'boing', time: 3.4 }, { key: 'boing', time: 4.8 }, { key: 'boing', time: 6.2 }],
  C: [{ key: 'meow', time: 2.4 }, { key: 'bat', time: 4.2 }, { key: 'meow', time: 5.8 }],
  D: [{ key: 'bark', time: 2.3 }, { key: 'woosh', time: 3.7 }, { key: 'bark', time: 5.1 }, { key: 'sparkle', time: 6.4 }],
  E: [{ key: 'trumpet', time: 2.3 }, { key: 'splash', time: 4.2 }, { key: 'splash', time: 5.8 }],
  F: [{ key: 'bubble', time: 2.4 }, { key: 'bubble', time: 4.0 }, { key: 'bubble', time: 5.7 }],
  G: [{ key: 'monkey', time: 2.3 }, { key: 'pop', time: 4.1 }, { key: 'crunch', time: 5.6 }],
  H: [{ key: 'tap', time: 2.5 }, { key: 'tap', time: 3.6 }, { key: 'tap', time: 4.7 }, { key: 'sparkle', time: 6.0 }],
  I: [{ key: 'sparkle', time: 2.5 }, { key: 'yum', time: 4.4 }, { key: 'sparkle', time: 6.0 }],
  J: [{ key: 'bear', time: 2.3 }, { key: 'slurp', time: 4.2 }, { key: 'bubble', time: 5.8 }],
  K: [{ key: 'wind', time: 2.4 }, { key: 'sparkle', time: 4.8 }, { key: 'wind', time: 6.1 }],
  L: [{ key: 'roar', time: 2.4 }, { key: 'sparkle', time: 5.4 }],
  M: [{ key: 'monkey', time: 2.3 }, { key: 'woosh', time: 4.3 }, { key: 'crunch', time: 5.8 }],
  N: [{ key: 'chirp', time: 2.3 }, { key: 'chirp', time: 4.1 }, { key: 'chirp', time: 5.8 }],
  O: [{ key: 'pop', time: 2.4 }, { key: 'crunch', time: 4.2 }, { key: 'sparkle', time: 5.8 }],
  P: [{ key: 'parrot', time: 2.4 }, { key: 'chirp', time: 4.4 }, { key: 'parrot', time: 5.9 }],
  Q: [{ key: 'harp', time: 2.4 }, { key: 'sparkle', time: 4.6 }, { key: 'harp', time: 6.1 }],
  R: [{ key: 'hop', time: 2.3 }, { key: 'crunch', time: 3.9 }, { key: 'crunch', time: 5.4 }],
  S: [{ key: 'sunrise', time: 2.4 }, { key: 'chirp', time: 4.5 }, { key: 'sparkle', time: 6.0 }],
  T: [{ key: 'tiger', time: 2.4 }, { key: 'woosh', time: 4.5 }, { key: 'sparkle', time: 6.0 }],
  U: [{ key: 'rain', time: 2.3 }, { key: 'plip', time: 4.1 }, { key: 'plip', time: 5.7 }],
  V: [{ key: 'horn', time: 2.4 }, { key: 'engine', time: 4.2 }, { key: 'horn', time: 5.9 }],
  W: [{ key: 'pop', time: 2.5 }, { key: 'crunch', time: 4.2 }, { key: 'sparkle', time: 5.9 }],
  X: [
    { key: 'xylo0', time: 2.4 },
    { key: 'xylo1', time: 3.0 },
    { key: 'xylo2', time: 3.6 },
    { key: 'xylo3', time: 4.2 },
    { key: 'xylo4', time: 4.8 },
    { key: 'xylo5', time: 5.4 },
    { key: 'xylo6', time: 6.0 },
    { key: 'xylo7', time: 6.6 },
  ],
  Y: [{ key: 'yak', time: 2.4 }, { key: 'wind', time: 4.6 }, { key: 'sparkle', time: 6.1 }],
  Z: [{ key: 'gallop', time: 2.3 }, { key: 'gallop', time: 4.1 }, { key: 'whinny', time: 5.8 }],
};

// Generates the lightweight, responsive HTML5 60fps animated educational player with synchronized audio & SFX
export const buildAlphabetVideoHtml = (
  letterChar,
  activityDef,
  videoUrl = null,
  fitMode = 'cover',
  voiceLang = 'en',
  themeColors = null,
) => {
  const l = (letterChar || 'A').toUpperCase();
  const safeActivity = activityDef || ALPHABET_ACTIVITIES[l] || ALPHABET_ACTIVITIES.A;
  const wordLabel = String(safeActivity.objectName || ALPHABET_BY_LETTER[l]?.word || l).replace(/"/g, '&quot;');
  const directVideoUrl = videoUrl || ALPHABET_VIDEO_SOURCES[l] || null;
  const sceneScript = getSceneScriptForLetter(l);
  const cuesJson = JSON.stringify(ALPHABET_SFX_CUES[l] || []);
  const bgTop = Array.isArray(themeColors) && themeColors[0] ? themeColors[0] : '#1E1B4B';
  const bgBottom = Array.isArray(themeColors) && themeColors[themeColors.length - 1] ? themeColors[themeColors.length - 1] : '#312E81';
  const useRecordedMp3 = l !== 'H' && l !== 'W';

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html, body {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, ${bgTop}, ${bgBottom});
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
  }
  #container {
    width: 100%;
    height: 100%;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, ${bgTop}, ${bgBottom});
    overflow: hidden;
  }
  #alphabetVideo {
    width: 100%;
    height: 100%;
    object-fit: ${fitMode || 'cover'};
    background: transparent;
    display: ${directVideoUrl ? 'block' : 'none'};
  }
  #animCanvas {
    width: 100%;
    height: 100%;
    display: ${directVideoUrl ? 'none' : 'block'};
    background: transparent;
  }
</style>
</head>
<body>
  <div id="container">
    <!-- VIDEO • LETTER ${l} -->
    <video id="alphabetVideo" playsinline webkit-playsinline loop autoplay preload="auto"
      ${directVideoUrl ? `src="${directVideoUrl}"` : ''}>
      ${directVideoUrl ? `<source src="${directVideoUrl}" type="video/mp4">` : ''}
    </video>

    ${useRecordedMp3 ? `
    <!-- Clear Pronunciation Narration for Letter ${l} -->
    <audio id="alphabetAudio" preload="auto" playsinline>
      <source src="file:///android_asset/audio/letter_${l.toLowerCase()}_${(voiceLang || 'en') === 'hi' ? 'hi' : 'en'}.mp3" type="audio/mpeg">
      <source src="file:///android_asset/audio/letter_${l.toLowerCase()}_en.mp3" type="audio/mpeg">
      <source src="audio/letter_${l.toLowerCase()}_${(voiceLang || 'en') === 'hi' ? 'hi' : 'en'}.mp3" type="audio/mpeg">
      <source src="audio/letter_${l.toLowerCase()}_en.mp3" type="audio/mpeg">
    </audio>` : ''}

    <!-- Responsive 60fps Canvas Animation Engine -->
    <canvas id="animCanvas" width="640" height="360"></canvas>
  </div>

  <script>
    var currentLetter = "${l}";
    var currentWordLabel = "${wordLabel}";
    var canvas = document.getElementById('animCanvas');
    var ctx = canvas.getContext('2d');
    var video = document.getElementById('alphabetVideo');
    var audio = document.getElementById('alphabetAudio');
    var container = document.getElementById('container');

    var isPlaying = true;
    var duration = 8.0;
    var currentTime = 0;
    var lastTimestamp = 0;
    var lastPostTimestamp = 0;
    var directUrl = ${directVideoUrl ? JSON.stringify(directVideoUrl) : 'null'};
    var isDirectVideo = !!directUrl;
    var isMuted = false;
    var rafId = null;

    var sfxCues = ${cuesJson};
    var voicePlayedInCycle = false;
    var firedSfxKeys = {};
    var isDestroyed = false;

    // ========== RESPONSIVE CANVAS SIZING (OPTIMIZED MEMORY & DPI) ==========
    function resizeCanvas() {
      if (!canvas || !container) return;
      var rect = container.getBoundingClientRect();
      var w = rect.width || window.innerWidth || 640;
      var h = rect.height || window.innerHeight || 360;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var tw = Math.max(320, Math.round(w * dpr));
      var th = Math.max(240, Math.round(h * dpr));
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // ========== SYNCHRONIZED WEB AUDIO SFX ENGINE + WAV ASSET SUPPORT ==========
    var SfxEngine = (function() {
      var actx = null;
      var masterGain = null;
      var compressor = null;
      var activeNodes = [];
      var wavBuffers = {};
      var wavMap = {
        A: 'file:///android_asset/audio/animal_bunny.wav',
        E: 'file:///android_asset/audio/animal_elephant.wav',
        J: 'file:///android_asset/audio/animal_bear.wav',
        L: 'file:///android_asset/audio/animal_lion.wav',
        R: 'file:///android_asset/audio/animal_bunny.wav'
      };

      function ensureContext() {
        if (isDestroyed) return null;
        try {
          if (!actx) {
            var AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            actx = new AC();
            compressor = actx.createDynamicsCompressor();
            masterGain = actx.createGain();
            masterGain.gain.value = isMuted ? 0 : 0.42;
            compressor.connect(masterGain);
            masterGain.connect(actx.destination);
            preloadWavForLetter();
          }
          if (actx.state === 'suspended' && isPlaying && !isMuted) {
            var rp = actx.resume();
            if (rp && rp.catch) rp.catch(function(){});
          }
          return actx;
        } catch (_) {
          return null;
        }
      }

      function preloadWavForLetter() {
        var url = wavMap[currentLetter];
        if (!url || !actx || wavBuffers[currentLetter]) return;
        try {
          var xhr = new XMLHttpRequest();
          xhr.open('GET', url, true);
          xhr.responseType = 'arraybuffer';
          xhr.onload = function() {
            if (xhr.status === 200 || xhr.status === 0) {
              if (xhr.response && actx && actx.decodeAudioData) {
                actx.decodeAudioData(xhr.response.slice(0), function(buf) {
                  wavBuffers[currentLetter] = buf;
                }, function(){});
              }
            }
          };
          xhr.onerror = function(){};
          xhr.send();
        } catch (_) {}
      }

      function trackNode(node) {
        activeNodes.push(node);
        try {
          node.onended = function() {
            var idx = activeNodes.indexOf(node);
            if (idx !== -1) activeNodes.splice(idx, 1);
          };
        } catch (_) {}
      }

      function stopAll() {
        for (var i = 0; i < activeNodes.length; i++) {
          try {
            if (typeof activeNodes[i].stop === 'function') activeNodes[i].stop(0);
          } catch (_) {}
          try {
            if (typeof activeNodes[i].disconnect === 'function') activeNodes[i].disconnect();
          } catch (_) {}
        }
        activeNodes = [];
      }

      function setMutedState(muted) {
        if (masterGain && actx) {
          try {
            masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, actx.currentTime, 0.02);
          } catch (_) {}
        }
        if (muted) stopAll();
      }

      function cleanup() {
        stopAll();
        if (actx) {
          try { actx.close(); } catch (_) {}
          actx = null;
          masterGain = null;
          compressor = null;
        }
      }

      function playTone(freqStart, freqEnd, dur, type, vol, delay) {
        var c = ensureContext();
        if (!c || !compressor) return;
        var t0 = c.currentTime + (delay || 0);
        var osc = c.createOscillator();
        var g = c.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(Math.max(40, freqStart), t0);
        if (freqEnd && freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
        }
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vol || 0.35, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(compressor);
        trackNode(osc);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      }

      function playNoise(dur, filterFreq, filterType, vol, delay) {
        var c = ensureContext();
        if (!c || !compressor) return;
        var len = Math.max(1, Math.floor(c.sampleRate * dur));
        var buf = c.createBuffer(1, len, c.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        var src = c.createBufferSource();
        src.buffer = buf;
        var filter = c.createBiquadFilter();
        filter.type = filterType || 'bandpass';
        filter.frequency.value = filterFreq || 1000;
        filter.Q.value = 1.4;
        var g = c.createGain();
        var t0 = c.currentTime + (delay || 0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vol || 0.25, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(filter);
        filter.connect(g);
        g.connect(compressor);
        trackNode(src);
        src.start(t0);
        src.stop(t0 + dur + 0.02);
      }

      function playWavIfAvailable(vol) {
        var c = ensureContext();
        var buf = wavBuffers[currentLetter];
        if (!c || !compressor || !buf) return false;
        try {
          var src = c.createBufferSource();
          src.buffer = buf;
          var g = c.createGain();
          g.gain.value = vol || 0.65;
          src.connect(g);
          g.connect(compressor);
          trackNode(src);
          src.start(c.currentTime);
          return true;
        } catch (_) {
          return false;
        }
      }

      function playCue(letter, key) {
        if (isMuted || !isPlaying || isDestroyed) return;
        ensureContext();
        if (key === 'hop') {
          playTone(220, 520, 0.16, 'sine', 0.28, 0);
        } else if (key === 'crunch') {
          playNoise(0.11, 1800, 'bandpass', 0.35, 0);
          playNoise(0.09, 2400, 'highpass', 0.25, 0.08);
        } else if (key === 'sparkle') {
          playTone(880, 1175, 0.18, 'sine', 0.20, 0);
          playTone(1175, 1568, 0.22, 'sine', 0.18, 0.09);
        } else if (key === 'boing') {
          playTone(170, 560, 0.22, 'sine', 0.34, 0);
          playTone(560, 280, 0.18, 'sine', 0.20, 0.14);
        } else if (key === 'bark') {
          playTone(320, 170, 0.12, 'triangle', 0.32, 0);
          playTone(360, 190, 0.14, 'triangle', 0.30, 0.18);
        } else if (key === 'meow') {
          playTone(520, 820, 0.22, 'triangle', 0.26, 0);
          playTone(820, 440, 0.30, 'triangle', 0.24, 0.20);
        } else if (key === 'bat') {
          playTone(260, 120, 0.09, 'sine', 0.25, 0);
        } else if (key === 'woosh') {
          playNoise(0.32, 950, 'bandpass', 0.22, 0);
        } else if (key === 'trumpet') {
          if (!playWavIfAvailable(0.68)) {
            playTone(310, 620, 0.25, 'sawtooth', 0.20, 0);
            playTone(620, 490, 0.35, 'sawtooth', 0.18, 0.24);
          }
        } else if (key === 'splash') {
          playNoise(0.40, 1400, 'bandpass', 0.26, 0);
          playTone(420, 740, 0.12, 'sine', 0.16, 0.05);
        } else if (key === 'bubble') {
          playTone(380, 780, 0.10, 'sine', 0.25, 0);
          playTone(480, 960, 0.10, 'sine', 0.22, 0.12);
          playTone(560, 1120, 0.10, 'sine', 0.18, 0.24);
        } else if (key === 'monkey') {
          playTone(540, 880, 0.14, 'sine', 0.24, 0);
          playTone(580, 920, 0.14, 'sine', 0.24, 0.17);
          playTone(620, 980, 0.14, 'sine', 0.22, 0.34);
        } else if (key === 'pop') {
          playTone(260, 680, 0.09, 'sine', 0.32, 0);
        } else if (key === 'tap') {
          playTone(340, 190, 0.08, 'triangle', 0.32, 0);
          playTone(510, 320, 0.07, 'sine', 0.20, 0.03);
        } else if (key === 'yum') {
          playTone(523, 659, 0.16, 'sine', 0.22, 0);
          playTone(659, 784, 0.20, 'sine', 0.22, 0.12);
        } else if (key === 'bear') {
          if (!playWavIfAvailable(0.65)) {
            playTone(160, 110, 0.32, 'sawtooth', 0.18, 0);
          }
        } else if (key === 'slurp') {
          playNoise(0.28, 1700, 'bandpass', 0.20, 0);
          playTone(450, 900, 0.18, 'sine', 0.16, 0.05);
        } else if (key === 'wind') {
          playNoise(0.55, 650, 'bandpass', 0.16, 0);
        } else if (key === 'roar') {
          if (!playWavIfAvailable(0.70)) {
            playTone(190, 115, 0.55, 'sawtooth', 0.22, 0);
            playNoise(0.45, 480, 'lowpass', 0.20, 0.05);
          }
        } else if (key === 'chirp') {
          playTone(1400, 2200, 0.09, 'sine', 0.22, 0);
          playTone(1600, 2450, 0.09, 'sine', 0.22, 0.12);
          playTone(1500, 2300, 0.10, 'sine', 0.20, 0.24);
        } else if (key === 'parrot') {
          playTone(950, 1650, 0.12, 'triangle', 0.24, 0);
          playTone(1550, 1050, 0.14, 'triangle', 0.22, 0.14);
        } else if (key === 'harp') {
          var hNotes = [523.25, 659.25, 783.99, 1046.5];
          for (var hi = 0; hi < hNotes.length; hi++) {
            playTone(hNotes[hi], hNotes[hi], 0.35, 'sine', 0.18, hi * 0.09);
          }
        } else if (key === 'sunrise') {
          playTone(440, 440, 0.45, 'sine', 0.16, 0);
          playTone(554.37, 554.37, 0.45, 'sine', 0.14, 0.08);
          playTone(659.25, 659.25, 0.50, 'sine', 0.16, 0.16);
        } else if (key === 'tiger') {
          playTone(170, 95, 0.42, 'sawtooth', 0.20, 0);
          playNoise(0.30, 520, 'lowpass', 0.18, 0.05);
        } else if (key === 'rain') {
          playNoise(0.75, 2200, 'highpass', 0.14, 0);
        } else if (key === 'plip') {
          playTone(620, 1180, 0.09, 'sine', 0.24, 0);
        } else if (key === 'horn') {
          playTone(440, 440, 0.14, 'triangle', 0.24, 0);
          playTone(554.37, 554.37, 0.14, 'triangle', 0.20, 0);
          playTone(440, 440, 0.18, 'triangle', 0.24, 0.20);
          playTone(554.37, 554.37, 0.18, 'triangle', 0.20, 0.20);
        } else if (key === 'engine') {
          playTone(95, 115, 0.40, 'triangle', 0.14, 0);
        } else if (key && key.indexOf('xylo') === 0) {
          var scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
          var idx = parseInt(key.slice(4), 10) || 0;
          var freq = scale[idx % scale.length];
          playTone(freq, freq, 0.35, 'sine', 0.28, 0);
          playTone(freq * 2, freq * 2, 0.12, 'sine', 0.10, 0);
        } else if (key === 'yak') {
          playTone(145, 120, 0.48, 'sawtooth', 0.16, 0);
          playTone(215, 180, 0.42, 'triangle', 0.12, 0.04);
        } else if (key === 'gallop') {
          playTone(210, 110, 0.07, 'triangle', 0.26, 0);
          playTone(240, 120, 0.07, 'triangle', 0.24, 0.11);
          playTone(210, 110, 0.07, 'triangle', 0.26, 0.22);
        } else if (key === 'whinny') {
          playTone(580, 940, 0.18, 'sawtooth', 0.15, 0);
          playTone(940, 520, 0.26, 'sawtooth', 0.14, 0.16);
        }
      }

      return {
        ensureContext: ensureContext,
        playCue: playCue,
        stopAll: stopAll,
        setMuted: setMutedState,
        cleanup: cleanup
      };
    })();

    function applyAudioRate() {
      if (audio) {
        try {
          audio.playbackRate = 0.94;
        } catch(_) {}
      }
    }

    if (audio) {
      applyAudioRate();
      audio.addEventListener('canplay', applyAudioRate);
      audio.addEventListener('play', applyAudioRate);
      audio.addEventListener('playing', applyAudioRate);
    }

    function setFitMode(mode) {
      if (video) video.style.objectFit = mode;
      if (canvas) canvas.style.objectFit = mode;
    }

    function postTimeUpdate(force) {
      if (isDestroyed) return;
      var now = Date.now();
      if (!force && (now - lastPostTimestamp < 250)) {
        return;
      }
      lastPostTimestamp = now;

      if (window.ReactNativeWebView) {
        var safeD = (isFinite(duration) && duration > 0) ? duration : 8.0;
        var safeC = (isFinite(currentTime) && currentTime >= 0) ? Math.min(currentTime, safeD) : 0;
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'timeupdate',
          currentTime: safeC,
          duration: safeD,
          isPlaying: isPlaying,
          isMuted: isMuted
        }));
      }
    }

    function triggerPronunciation() {
      if (isMuted || !isPlaying || isDestroyed) return;
      if (audio) {
        try {
          audio.pause();
          audio.currentTime = 0;
          applyAudioRate();
          audio.muted = false;
          audio.volume = 1.0;
          var ap = audio.play();
          if (ap && ap.catch) ap.catch(function(){});
        } catch(_) {}
      } else if ((currentLetter === 'H' || currentLetter === 'W') && window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'speakCustomLetter',
          letter: currentLetter
        }));
      }
    }

    function markPastCuesFired(timeSec) {
      firedSfxKeys = {};
      for (var i = 0; i < sfxCues.length; i++) {
        if (sfxCues[i].time < timeSec - 0.08) {
          firedSfxKeys[sfxCues[i].key] = true;
        }
      }
      voicePlayedInCycle = timeSec > 0.35;
    }

    function playVideo() {
      if (isDestroyed) return;
      isPlaying = true;
      SfxEngine.ensureContext();
      if (isDirectVideo && video) {
        try {
          video.muted = isMuted;
          if (!isMuted) video.volume = 1.0;
        } catch(_) {}
        var p = video.play();
        if (p && p.catch) p.catch(function(){});
      }
      if (!voicePlayedInCycle && currentTime < 0.5) {
        voicePlayedInCycle = true;
        triggerPronunciation();
      } else if (audio && audio.paused && audio.currentTime > 0 && !audio.ended && !isMuted) {
        try {
          var ap = audio.play();
          if (ap && ap.catch) ap.catch(function(){});
        } catch(_) {}
      }
      postTimeUpdate(true);
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'play',
          isPlaying: true
        }));
      }
    }

    function pauseVideo() {
      isPlaying = false;
      if (isDirectVideo && video) {
        try { video.pause(); } catch(_) {}
      }
      if (audio) {
        try { audio.pause(); } catch(_) {}
      }
      SfxEngine.stopAll();
      postTimeUpdate(true);
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'pause',
          isPlaying: false
        }));
      }
    }

    function togglePlay() {
      if (isPlaying) {
        pauseVideo();
      } else {
        playVideo();
      }
    }

    function replayVideo() {
      if (isDestroyed) return;
      currentTime = 0;
      lastTimestamp = 0;
      voicePlayedInCycle = false;
      firedSfxKeys = {};
      isPlaying = true;
      SfxEngine.stopAll();
      SfxEngine.ensureContext();
      if (isDirectVideo && video) {
        try {
          video.currentTime = 0;
          video.muted = isMuted;
          if (!isMuted) video.volume = 1.0;
        } catch(_) {}
        var p = video.play();
        if (p && p.catch) p.catch(function(){});
      }
      voicePlayedInCycle = true;
      triggerPronunciation();
      postTimeUpdate(true);
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'replay',
          isPlaying: true
        }));
      }
    }

    function seekTo(targetRatio) {
      if (isFinite(targetRatio)) {
        var safeD = (isFinite(duration) && duration > 0) ? duration : 8.0;
        currentTime = Math.max(0, Math.min(safeD, targetRatio * safeD));
        SfxEngine.stopAll();
        if (audio) {
          try { audio.pause(); } catch(_) {}
        }
        markPastCuesFired(currentTime);
        if (isDirectVideo && video) {
          try { video.currentTime = currentTime; } catch(_) {}
        }
        postTimeUpdate(true);
      }
    }

    function seekBy(seconds) {
      if (isFinite(seconds)) {
        var safeD = (isFinite(duration) && duration > 0) ? duration : 8.0;
        currentTime = Math.max(0, Math.min(safeD, currentTime + seconds));
        SfxEngine.stopAll();
        if (audio) {
          try { audio.pause(); } catch(_) {}
        }
        markPastCuesFired(currentTime);
        if (isDirectVideo && video) {
          try { video.currentTime = currentTime; } catch(_) {}
        }
        postTimeUpdate(true);
      }
    }

    function setMuted(m) {
      isMuted = !!m;
      if (video) {
        try {
          video.muted = isMuted;
          if (!isMuted) video.volume = 1.0;
        } catch(_) {}
      }
      if (audio) {
        try {
          audio.muted = isMuted;
          if (isMuted) audio.pause();
          else audio.volume = 1.0;
        } catch(_) {}
      }
      SfxEngine.setMuted(isMuted);
      postTimeUpdate(true);
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'volumechange',
          isMuted: isMuted
        }));
      }
    }

    function cleanupPlayer() {
      isDestroyed = true;
      isPlaying = false;
      if (rafId) {
        try { cancelAnimationFrame(rafId); } catch(_) {}
        rafId = null;
      }
      if (audio) {
        try { audio.pause(); audio.src = ''; } catch(_) {}
      }
      if (video) {
        try { video.pause(); } catch(_) {}
      }
      SfxEngine.cleanup();
    }

    window.addEventListener('pagehide', cleanupPlayer);
    window.addEventListener('beforeunload', cleanupPlayer);

    if (container) {
      container.addEventListener('click', function() {
        SfxEngine.ensureContext();
        togglePlay();
      });
    }

    // Shared atmospheric & scene helpers
    function drawSky(daylight) {
      var grad = ctx.createLinearGradient(0, -120, 0, 460);
      if (daylight === 'underwater') {
        grad.addColorStop(0, '#0EA5E9');
        grad.addColorStop(0.45, '#0284C7');
        grad.addColorStop(1, '#075985');
      } else if (daylight === 'snow') {
        grad.addColorStop(0, '#38BDF8');
        grad.addColorStop(0.55, '#BAE6FD');
        grad.addColorStop(1, '#F0F9FF');
      } else if (daylight === 'rain') {
        grad.addColorStop(0, '#475569');
        grad.addColorStop(0.55, '#64748B');
        grad.addColorStop(1, '#94A3B8');
      } else {
        grad.addColorStop(0, '#38BDF8');
        grad.addColorStop(0.55, '#93C5FD');
        grad.addColorStop(1, '#E0F2FE');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(-200, -120, 1040, 600);
    }

    function drawSun(x, y, radius, t) {
      ctx.save();
      ctx.translate(x, y);
      var glow = ctx.createRadialGradient(0, 0, radius * 0.5, 0, 0, radius * 2.1);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.rotate(t * 0.45);
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      for (var i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.moveTo(radius + 4, 0);
        ctx.lineTo(radius + 11 + Math.sin(t * 3 + i) * 2, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 5);
      }
      ctx.restore();

      var sg = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 2, 0, 0, radius);
      sg.addColorStop(0, '#FEF9C3');
      sg.addColorStop(0.7, '#FACC15');
      sg.addColorStop(1, '#F59E0B');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.arc(-5, -3, 2.2, 0, Math.PI * 2);
      ctx.arc(5, -3, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 2, 4.2, 0.1, Math.PI - 0.1);
      ctx.stroke();
      ctx.restore();
    }

    function drawCloud(x, y, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.arc(16, -7, 15, 0, Math.PI * 2);
      ctx.arc(33, 0, 18, 0, Math.PI * 2);
      ctx.arc(16, 6, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawGreenHills() {
      var h1 = ctx.createLinearGradient(0, 180, 0, 360);
      h1.addColorStop(0, '#86EFAC');
      h1.addColorStop(1, '#4ADE80');
      ctx.fillStyle = h1;
      ctx.beginPath();
      ctx.arc(170, 420, 255, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(490, 435, 275, 0, Math.PI * 2);
      ctx.fill();

      var fg = ctx.createLinearGradient(0, 265, 0, 460);
      fg.addColorStop(0, '#22C55E');
      fg.addColorStop(1, '#15803D');
      ctx.fillStyle = fg;
      ctx.fillRect(-200, 265, 1040, 220);
    }

    function drawApple(x, y, scale, biteCount) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      var ag = ctx.createRadialGradient(-10, -10, 4, 0, 2, 34);
      ag.addColorStop(0, '#FCA5A5');
      ag.addColorStop(0.35, '#EF4444');
      ag.addColorStop(0.85, '#DC2626');
      ag.addColorStop(1, '#991B1B');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(-13, 0, 23, 0, Math.PI * 2);
      ctx.arc(13, 0, 23, 0, Math.PI * 2);
      ctx.arc(0, 7, 25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.ellipse(-12, -10, 7, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.quadraticCurveTo(4, -33, 8, -36);
      ctx.stroke();

      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.ellipse(12, -30, 10, 5.5, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();

      if (biteCount > 0) {
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(21, -3, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      if (biteCount > 1) {
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(17, 11, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawRabbit(x, y, scale, chewing, smiling, t) {
      var animT = typeof t === 'number' ? t : (Date.now() * 0.001);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Cotton tail
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-26, 24, 10, 0, Math.PI * 2);
      ctx.fill();

      // 3D Plush Body
      var bg = ctx.createRadialGradient(-6, 16, 4, 0, 22, 32);
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(0.75, '#F1F5F9');
      bg.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(0, 22, 28, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Feet
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.ellipse(-16, 40, 12, 7, -0.1, 0, Math.PI * 2);
      ctx.ellipse(16, 40, 12, 7, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      var earTilt = chewing ? Math.sin(animT * 10) * 0.12 : Math.sin(animT * 3.5) * 0.05;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-13, -40, 10, 27, -0.16 + earTilt, 0, Math.PI * 2);
      ctx.ellipse(13, -40, 10, 27, 0.16 - earTilt, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.ellipse(-13, -38, 5.2, 18, -0.16 + earTilt, 0, Math.PI * 2);
      ctx.ellipse(13, -38, 5.2, 18, 0.16 - earTilt, 0, Math.PI * 2);
      ctx.fill();

      // Head
      var hg = ctx.createRadialGradient(-6, -14, 4, 0, -6, 28);
      hg.addColorStop(0, '#FFFFFF');
      hg.addColorStop(0.8, '#F8FAFC');
      hg.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(0, -6, 26, 0, Math.PI * 2);
      ctx.fill();

      // Rosy cheeks
      var chewOffset = chewing ? Math.sin(animT * 18) * 2.2 : 0;
      ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
      ctx.beginPath();
      ctx.arc(-16, 1, 6 + chewOffset * 0.5, 0, Math.PI * 2);
      ctx.arc(16, 1, 6 + chewOffset * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      if (chewing || smiling) {
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(-10, -10, 4.8, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(10, -10, 4.8, Math.PI, 0);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(-10, -10, 4.5, 0, Math.PI * 2);
        ctx.arc(10, -10, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-11.2, -11.5, 1.6, 0, Math.PI * 2);
        ctx.arc(8.8, -11.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nose & Smile
      ctx.fillStyle = '#EC4899';
      ctx.beginPath();
      ctx.arc(0, -2, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-3.5, 4, 4, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3.5, 4, 4, 0, Math.PI);
      ctx.stroke();

      // Paws
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-12, 13, 7.5, 5.5, 0.2, 0, Math.PI * 2);
      ctx.ellipse(12, 13, 7.5, 5.5, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawSparkles(x, y, t) {
      var count = 6;
      for (var i = 0; i < count; i++) {
        var angle = (i / count) * Math.PI * 2 + t * 2.2;
        var r = 34 + Math.sin(t * 4 + i) * 14;
        var px = x + Math.cos(angle) * r;
        var py = y + Math.sin(angle) * r - ((t * 18) % 36);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 2 + i);
        ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FDA4AF';
        ctx.beginPath();
        for (var p = 0; p < 4; p++) {
          ctx.lineTo(6, 0);
          ctx.lineTo(1.8, 1.8);
          ctx.rotate(Math.PI / 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    function drawEducationalBadge(letter, word, t) {
      var pop = Math.min(1, t / 0.45);
      var ease = 1 - Math.pow(1 - pop, 3);
      var bob = Math.sin(t * 2.4) * 1.5;
      ctx.save();
      ctx.translate(458, 22 + bob);
      ctx.scale(ease, ease);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
      ctx.beginPath();
      ctx.roundRect(-60, -14, 120, 28, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#FDE047';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter + '  •  ' + word, 0, 1);
      ctx.restore();
    }

    function render(timestamp) {
      if (isDestroyed || isDirectVideo) return;

      resizeCanvas();

      if (!lastTimestamp) lastTimestamp = timestamp;
      var delta = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;
      if (delta > 0.1 || delta < 0) delta = 0.016;

      if (isPlaying) {
        currentTime += delta;
        if (currentTime >= duration) {
          currentTime = 0;
          voicePlayedInCycle = false;
          firedSfxKeys = {};
        }

        if (currentTime >= 0.08 && !voicePlayedInCycle) {
          voicePlayedInCycle = true;
          triggerPronunciation();
        }

        for (var ci = 0; ci < sfxCues.length; ci++) {
          var cue = sfxCues[ci];
          if (currentTime >= cue.time && currentTime < cue.time + 0.35 && !firedSfxKeys[cue.key]) {
            firedSfxKeys[cue.key] = true;
            SfxEngine.playCue(currentLetter, cue.key);
          }
        }

        postTimeUpdate(false);
      }

      var t = currentTime;
      var cw = canvas.width || 640;
      var ch = canvas.height || 360;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      // Responsive scaling that guarantees central 460x360 safe zone is visible on all phones
      var aspect = cw / Math.max(1, ch);
      var scale = aspect < 1.55
        ? Math.min(cw / 460, ch / 360)
        : Math.max(cw / 640, ch / 360);
      var offsetX = (cw - 640 * scale) * 0.5;
      var offsetY = (ch - 360 * scale) * 0.5;

      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      if (typeof drawLetterScene === 'function') {
        drawLetterScene(t);
      } else {
        drawSky('day');
        drawSun(495, 65, 28, t);
        drawGreenHills();
      }

      drawEducationalBadge(currentLetter, currentWordLabel, t);
      ctx.restore();

      rafId = requestAnimationFrame(render);
    }

    // Individual 60fps Video-Style Animation Routine for Letter ${l}
    ${sceneScript || ''}

    function initPlayer() {
      if (isDirectVideo && video) {
        try {
          video.muted = isMuted;
          if (!isMuted) video.volume = 1.0;
          var p = video.play();
          if (p && p.catch) p.catch(function(){});
        } catch(_) {}
      } else {
        isDirectVideo = false;
        if (video) {
          try { video.pause(); } catch(_) {}
          video.style.display = 'none';
        }
        if (canvas) {
          canvas.style.display = 'block';
        }
        SfxEngine.ensureContext();
        lastTimestamp = 0;
        rafId = requestAnimationFrame(render);
        postTimeUpdate(true);
      }
    }

    initPlayer();

    setTimeout(function() {
      if (window.ReactNativeWebView && !isDestroyed) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready', isPlaying: true }));
      }
    }, 120);
  </script>
</body>
</html>`;
};

const formatTimeDisplay = (s) => {
  const safe = (isFinite(s) && s >= 0) ? Math.floor(s) : 0;
  const m = Math.floor(safe / 60);
  const sec = safe % 60;
  return `${m < 10 ? '0' + m : m}:${sec < 10 ? '0' + sec : sec}`;
};

const AlphabetActivityView = memo(forwardRef(({
  letter = 'A',
  item = null,
  themeColors = null,
  onReplay,
  isSoundOn = true,
  onSpeak,
  onToggleSound,
  voiceLang = 'en',
  style,
}, ref) => {
  const currentLetter = (letter || 'A').toUpperCase();
  const currentActivity = ALPHABET_ACTIVITIES[currentLetter] || ALPHABET_ACTIVITIES.A;
  const videoUrl = item?.videoUrl || ALPHABET_VIDEO_SOURCES[currentLetter] || null;

  const webViewRef = useRef(null);
  const trackWidthRef = useRef(200);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(!isSoundOn);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(8.0);
  const [trackWidth, setTrackWidth] = useState(200);

  // Maintain fresh refs to prevent stale closure bugs across letter transitions
  const itemRef = useRef(item);
  itemRef.current = item;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const isSoundOnRef = useRef(isSoundOn);
  isSoundOnRef.current = isSoundOn;
  const voiceLangRef = useRef(voiceLang);
  voiceLangRef.current = voiceLang;

  useEffect(() => {
    const currentWebView = webViewRef.current;
    return () => {
      try {
        currentWebView?.injectJavaScript?.('if(typeof cleanupPlayer==="function") cleanupPlayer(); true;');
      } catch (_) {}
      try {
        SoundHelper.stop();
      } catch (_) {}
    };
  }, []);

  useImperativeHandle(ref, () => ({
    replay: () => {
      setCurrentTime(0);
      setIsPlaying(true);
      try { SoundHelper.stop(); } catch (_) {}
      webViewRef.current?.injectJavaScript?.('if(typeof replayVideo==="function") replayVideo(); true;');
    },
    pause: () => {
      setIsPlaying(false);
      try { SoundHelper.stop(); } catch (_) {}
      webViewRef.current?.injectJavaScript?.('if(typeof pauseVideo==="function") pauseVideo(); true;');
    },
    play: () => {
      setIsPlaying(true);
      webViewRef.current?.injectJavaScript?.('if(typeof playVideo==="function") playVideo(); true;');
    },
  }), []);

  useEffect(() => {
    setIsMuted(!isSoundOn);
    if (!isSoundOn) {
      try { SoundHelper.stop(); } catch (_) {}
    }
    webViewRef.current?.injectJavaScript?.(
      `if(typeof setMuted==='function') setMuted(${!isSoundOn}); true;`
    );
  }, [isSoundOn]);

  const handleToggleSound = useCallback(() => {
    if (onToggleSound) {
      onToggleSound();
    } else {
      setIsMuted(prev => {
        const next = !prev;
        if (next) {
          try { SoundHelper.stop(); } catch (_) {}
        }
        webViewRef.current?.injectJavaScript?.(
          `if(typeof setMuted==='function') setMuted(${next}); true;`
        );
        return next;
      });
    }
  }, [onToggleSound]);

  // HTML content for this specific letter
  const htmlContent = useMemo(() => {
    return buildAlphabetVideoHtml(currentLetter, currentActivity, videoUrl, 'cover', voiceLang, themeColors);
  }, [currentLetter, currentActivity, videoUrl, voiceLang, themeColors]);

  // Memoize WebView source to prevent unnecessary WebView reloads
  const webViewSource = useMemo(() => ({
    html: htmlContent,
    baseUrl: 'file:///android_asset/',
  }), [htmlContent]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying(prev => {
      const next = !prev;
      if (!next) {
        try { SoundHelper.stop(); } catch (_) {}
      }
      webViewRef.current?.injectJavaScript?.(next ? 'playVideo(); true;' : 'pauseVideo(); true;');
      return next;
    });
  }, []);

  const handleTrackLayout = useCallback((e) => {
    const { width } = e.nativeEvent.layout;
    if (width > 0) {
      setTrackWidth(width);
      trackWidthRef.current = width;
    }
  }, []);

  const safeDuration = (isFinite(duration) && duration > 0) ? duration : 8.0;

  const handleSeek = useCallback((event) => {
    const { locationX } = event.nativeEvent;
    const width = trackWidthRef.current || trackWidth || 200;
    const ratio = Math.max(0, Math.min(1, locationX / width));
    const targetTime = ratio * safeDuration;
    setCurrentTime(targetTime);
    try { SoundHelper.stop(); } catch (_) {}
    webViewRef.current?.injectJavaScript?.(`seekTo(${ratio}); true;`);
  }, [trackWidth, safeDuration]);

  const handleSeekBy = useCallback((seconds) => {
    const targetTime = Math.max(0, Math.min(safeDuration, (currentTime || 0) + seconds));
    const ratio = safeDuration > 0 ? targetTime / safeDuration : 0;
    setCurrentTime(targetTime);
    try { SoundHelper.stop(); } catch (_) {}
    webViewRef.current?.injectJavaScript?.(`if(typeof seekBy==='function'){seekBy(${seconds});}else{seekTo(${ratio});} true;`);
  }, [currentTime, safeDuration]);

  const handleMessage = useCallback((event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'ready') {
        setIsLoading(false);
      } else if (data.type === 'play') {
        setIsPlaying(true);
      } else if (data.type === 'pause') {
        setIsPlaying(false);
        try { SoundHelper.stop(); } catch (_) {}
      } else if (data.type === 'speakCustomLetter') {
        const targetLetter = String(data.letter || currentLetter || '').toUpperCase();
        if (isPlayingRef.current && !isMutedRef.current && isSoundOnRef.current) {
          const activeItem = (itemRef.current && itemRef.current.letter === targetLetter)
            ? itemRef.current
            : (ALPHABET_BY_LETTER[targetLetter] || {
                letter: targetLetter,
                word: targetLetter === 'H' ? 'House' : (targetLetter === 'W' ? 'Watermelon' : targetLetter),
                hindiWord: targetLetter === 'H' ? 'घर' : (targetLetter === 'W' ? 'तरबूज' : ''),
                hindiRoman: targetLetter === 'H' ? 'Ghar' : (targetLetter === 'W' ? 'Tarbooj' : ''),
                hindiPhonics: targetLetter === 'H' ? 'एच फॉर हाउस' : (targetLetter === 'W' ? 'डब्ल्यू फॉर वॉटरमेलन' : `${targetLetter} for ${targetLetter}`),
              });
          SoundHelper.speakLetter(activeItem, voiceLangRef.current);
        }
      } else if (data.type === 'replay') {
        setIsPlaying(true);
        setCurrentTime(0);
      } else if (data.type === 'volumechange') {
        if (typeof data.isMuted === 'boolean') {
          setIsMuted(data.isMuted);
        }
      } else if (data.type === 'timeupdate') {
        if (isFinite(data.currentTime)) {
          setCurrentTime(data.currentTime);
        }
        if (isFinite(data.duration) && data.duration > 0) {
          setDuration(data.duration);
        }
      }
    } catch (_) {}
  }, [currentLetter]);

  const safeCurrentTime = (isFinite(currentTime) && currentTime >= 0) ? Math.min(currentTime, safeDuration) : 0;
  const progressRatio = Math.max(0, Math.min(1, safeCurrentTime / safeDuration));

  const handleStagePress = useCallback(() => {
    handleTogglePlay();
  }, [handleTogglePlay]);

  return (
    <View style={[styles.container, style]}>
      {/* Video Container with continuous rounded player design filling complete available area */}
      <View style={styles.videoStage}>
        {/* Main Animation Section: fills full height and width of stage */}
        <View style={styles.videoFrameContainer}>
          <WebView
            ref={webViewRef}
            source={webViewSource}
            style={styles.webView}
            containerStyle={styles.webViewContainer}
            originWhitelist={['*']}
            allowFileAccess={true}
            allowFileAccessFromFileURLs={true}
            allowUniversalAccessFromFileURLs={true}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            scalesPageToFit={false}
            scrollEnabled={false}
            bounces={false}
            overScrollMode="never"
            androidHardwareAccelerationDisabled={false}
            cacheEnabled={true}
            cacheMode="LOAD_DEFAULT"
            mixedContentMode="always"
            onMessage={handleMessage}
            onLoadStart={() => {}}
            onLoadEnd={() => {
              setIsLoading(false);
              webViewRef.current?.injectJavaScript?.(
                `if(typeof setMuted==='function') setMuted(${!isSoundOn}); true;`
              );
            }}
          />

          {/* Video Loading Indicator */}
          {isLoading && (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.loadingText}>Loading video...</Text>
            </View>
          )}

          {/* Video tap area for toggling play/pause */}
          <TouchableWithoutFeedback onPress={handleStagePress}>
            <View style={styles.videoTapArea} />
          </TouchableWithoutFeedback>
        </View>

        {/* Hidden screen-reader info for accessibility and testing */}
        <View style={styles.srOnly} pointerEvents="none">
          <Text style={styles.srOnlyText}>{currentActivity.characterName}</Text>
          <Text style={styles.srOnlyText}>{currentActivity.objectName}</Text>
        </View>

        {/* Essential Video Controls: Gradient overlay anchored at the bottom of the video */}
        <LinearGradient
          colors={['transparent', 'rgba(0, 0, 0, 0.4)', 'rgba(0, 0, 0, 0.85)']}
          style={styles.controlsOverlay}
          pointerEvents="box-none"
        >
          {/* Progress Bar Track with Current Playback Time and Total Duration */}
          <View style={styles.progressRow} pointerEvents="box-none">
            <Text style={styles.timeCounterText}>{formatTimeDisplay(safeCurrentTime)}</Text>
            <TouchableOpacity
              style={styles.progressBarWrapper}
              activeOpacity={1}
              onLayout={handleTrackLayout}
              onPress={handleSeek}
              hitSlop={{ top: 12, bottom: 12, left: 4, right: 4 }}
              accessibilityLabel="Video seek progress bar"
            >
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${Math.round(progressRatio * 100)}%` },
                  ]}
                />
              </View>
            </TouchableOpacity>
            <Text style={styles.timeCounterText}>{formatTimeDisplay(safeDuration)}</Text>
          </View>

          {/* Essential Controls Action Row: [Sound ON/OFF] ... [Rewind 10s] [Play/Pause (centered)] [Forward 10s] ... [Spacer] */}
          <View style={styles.actionsRow} pointerEvents="box-none">
            {/* Left: Sound ON/OFF Button */}
            <View style={styles.sideGroupLeft}>
              <TouchableOpacity
                style={[styles.soundBtn, isMuted && styles.soundBtnMuted]}
                onPress={handleToggleSound}
                activeOpacity={0.8}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel={isMuted ? 'Turn sound on' : 'Turn sound off'}
              >
                <MaterialIcons
                  name={isMuted ? 'volume-off' : 'volume-up'}
                  size={20}
                  color={isMuted ? '#EF4444' : '#FFFFFF'}
                />
              </TouchableOpacity>
            </View>

            {/* Center: Rewind 10s, Centered Play/Pause, Forward 10s */}
            <View style={styles.centerPlaybackGroup} pointerEvents="box-none">
              {/* Rewind 10 Seconds */}
              <TouchableOpacity
                style={styles.seekButton}
                activeOpacity={0.75}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                onPress={() => handleSeekBy(-10)}
                accessibilityLabel="Rewind 10 seconds"
              >
                <MaterialIcons name="replay-10" size={24} color="#FFFFFF" />
              </TouchableOpacity>

              {/* Centered Play / Pause Button */}
              <TouchableOpacity
                style={styles.mainPlayPauseBtn}
                activeOpacity={0.8}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                onPress={handleTogglePlay}
                accessibilityLabel={isPlaying ? 'Pause video' : 'Play video'}
              >
                <LinearGradient
                  colors={['#EF4444', '#DC2626']}
                  style={styles.mainPlayPauseGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <MaterialIcons
                    name={isPlaying ? 'pause' : 'play-arrow'}
                    size={28}
                    color="#FFFFFF"
                    style={!isPlaying ? styles.playArrowIconOffset : null}
                  />
                </LinearGradient>
              </TouchableOpacity>

              {/* Forward 10 Seconds */}
              <TouchableOpacity
                style={styles.seekButton}
                activeOpacity={0.75}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                onPress={() => handleSeekBy(10)}
                accessibilityLabel="Forward 10 seconds"
              >
                <MaterialIcons name="forward-10" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Right: Symmetrical placeholder keeping Center Playback Group centered */}
            <View style={styles.sideGroupRight} />
          </View>
        </LinearGradient>
      </View>
    </View>
  );
}));

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  videoStage: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 20,
    borderWidth: 0,
    borderColor: 'transparent',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000000',
    elevation: 0,
  },
  videoFrameContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  webView: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },
  webViewContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },
  videoTapArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 80,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    zIndex: 10,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#EDE9FE',
  },
  srOnly: {
    display: 'none',
  },
  srOnlyText: {
    fontSize: 1,
    color: 'transparent',
  },
  controlsOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingTop: 18,
    paddingBottom: 10,
    justifyContent: 'flex-end',
    zIndex: 20,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 8,
    marginBottom: 8,
  },
  timeCounterText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#EDE9FE',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  progressBarWrapper: {
    flex: 1,
    height: 16,
    justifyContent: 'center',
  },
  progressBarTrack: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#EF4444',
    borderRadius: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  sideGroupLeft: {
    width: 44,
    alignItems: 'flex-start',
  },
  sideGroupRight: {
    width: 44,
  },
  centerPlaybackGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  soundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  soundBtnMuted: {
    backgroundColor: 'rgba(239, 68, 68, 0.4)',
    borderColor: 'rgba(239, 68, 68, 0.8)',
  },
  seekButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainPlayPauseBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    elevation: 6,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.45,
    shadowRadius: 6,
  },
  mainPlayPauseGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playArrowIconOffset: {
    marginLeft: 3,
  },
});

export default AlphabetActivityView;
