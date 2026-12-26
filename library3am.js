(function () {
  'use strict';

  var LIB3AM_PREFS_KEY = 'sublime_lib3am_prefs_v1';
  var LIB3AM_PROGRESS_KEY = 'sublime_lib3am_progress_v1';
  var LIB3AM_MAX_IMPLEMENTED = 1;

  var LIB3AM_ROOM = {
    width: 12,
    depth: 10,
    height: 4.2,
    halfW: 6,
    halfD: 5,
    wallPad: 0.55
  };

  var LIB3AM_LEVEL_DEFS = [
    {
      level: 1,
      title: 'Phòng đọc nhỏ · 3 Giờ Sáng',
      desc: 'Một phòng thư viện nhỏ 3D góc nhìn thứ ba: nhân vật đầy đủ đầu, mặt, thân, tay, chân và tủ sách, bàn đọc, cửa sổ ánh trăng.',
      timeLimit: 300,
      batteryDrain: 0.35,
      implemented: true
    }
  ];

  var host = {
    render: function () {},
    toast: function () {},
    escapeHtml: function (s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    },
    setMobilePlaying: function () {}
  };

  function readLib3amPrefs() {
    var def = { allowLoudAudio: true, allowFlashing: true };
    try {
      var raw = localStorage.getItem(LIB3AM_PREFS_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return {
        allowLoudAudio: parsed.allowLoudAudio !== false,
        allowFlashing: parsed.allowFlashing !== false
      };
    } catch (_e) {
      return def;
    }
  }

  function saveLib3amPrefs(prefs) {
    try { localStorage.setItem(LIB3AM_PREFS_KEY, JSON.stringify(prefs)); } catch (_e) {}
  }

  function readLib3amProgress() {
    var def = { unlockedLevel: 1, clearedLevels: [], bestTimes: {} };
    try {
      var raw = localStorage.getItem(LIB3AM_PROGRESS_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, Math.min(5, Number(parsed.unlockedLevel) || 1)),
        clearedLevels: Array.isArray(parsed.clearedLevels) ? parsed.clearedLevels : [],
        bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {}
      };
    } catch (_e) {
      return def;
    }
  }

  var lib3amAudio = {
    ctx: null,
    master: null,
    windGain: null,
    activeSources: [],
    windSource: null,
    windLfo: null,
    ensure: function () {
      try {
        var AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;
        if (!this.ctx || this.ctx.state === 'closed') {
          this.ctx = new AudioCtor();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.72;
          this.master.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(function () {});
        }
        return this.ctx;
      } catch (_e) {
        return null;
      }
    },
    trackSource: function (node) {
      var self = this;
      this.activeSources.push(node);
      if (node && typeof node.onended !== 'undefined') {
        node.onended = function () {
          self.activeSources = self.activeSources.filter(function (s) { return s !== node; });
        };
      }
      return node;
    },
    getNoiseBuffer: function (ctx, seconds) {
      var len = Math.floor(ctx.sampleRate * (seconds || 2));
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      var b0 = 0;
      for (var i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        b0 = 0.92 * b0 + w * 0.08;
        data[i] = b0 * 2.4;
      }
      return buf;
    },
    startWind: function () {
      var ctx = this.ensure();
      if (!ctx || this.windSource) return;
      try {
        var src = ctx.createBufferSource();
        src.buffer = this.getNoiseBuffer(ctx, 3);
        src.loop = true;

        var filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 240;
        filter.Q.value = 1.6;

        var lfo = ctx.createOscillator();
        var lfoGain = ctx.createGain();
        lfo.frequency.value = 0.16;
        lfoGain.gain.value = 110;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        var g = ctx.createGain();
        g.gain.value = 0.16;

        src.connect(filter);
        filter.connect(g);
        g.connect(this.master);

        src.start();
        lfo.start();
        this.windSource = src;
        this.windLfo = lfo;
        this.windGain = g;
      } catch (_e) {}
    },
    connectWithPan: function (ctx, node, pan) {
      if (typeof ctx.createStereoPanner === 'function') {
        var p = ctx.createStereoPanner();
        p.pan.value = Math.max(-1, Math.min(1, pan || 0));
        node.connect(p);
        p.connect(this.master);
      } else {
        node.connect(this.master);
      }
    },
    playFootstep: function (pan, volume, heavy) {
      var ctx = this.ensure();
      if (!ctx || volume <= 0.005) return;
      try {
        var now = ctx.currentTime;
        var src = this.trackSource(ctx.createBufferSource());
        src.buffer = this.getNoiseBuffer(ctx, 0.14);
        var filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = heavy ? 190 : 380;
        filt.Q.value = 1.2;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(Math.min(0.35, volume), now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.13 : 0.08));
        src.connect(filt);
        filt.connect(g);
        this.connectWithPan(ctx, g, pan);
        src.start(now);
        src.stop(now + 0.14);

        if (heavy) {
          var thud = this.trackSource(ctx.createOscillator());
          thud.type = 'sine';
          thud.frequency.setValueAtTime(88, now);
          thud.frequency.exponentialRampToValueAtTime(38, now + 0.11);
          var tg = ctx.createGain();
          tg.gain.setValueAtTime(Math.min(0.28, volume * 0.9), now);
          tg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          thud.connect(tg);
          this.connectWithPan(ctx, tg, pan);
          thud.start(now);
          thud.stop(now + 0.13);
        }
      } catch (_e) {}
    },
    playHeartbeat: function (intensity) {
      var ctx = this.ensure();
      if (!ctx || intensity <= 0.05) return;
      try {
        var now = ctx.currentTime;
        var vol = 0.08 + intensity * 0.24;
        [0, 0.16].forEach(function (offset, idx) {
          var osc = lib3amAudio.trackSource(ctx.createOscillator());
          osc.type = 'sine';
          var f0 = idx === 0 ? 58 : 50;
          osc.frequency.setValueAtTime(f0, now + offset);
          osc.frequency.exponentialRampToValueAtTime(30, now + offset + 0.13);
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.001, now + offset);
          g.gain.linearRampToValueAtTime(idx === 0 ? vol : vol * 0.72, now + offset + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
          osc.connect(g);
          g.connect(lib3amAudio.master);
          osc.start(now + offset);
          osc.stop(now + offset + 0.15);
        });
      } catch (_e) {}
    },
    playCreak: function (pan) {
      var ctx = this.ensure();
      if (!ctx) return;
      try {
        var now = ctx.currentTime;
        var osc = this.trackSource(ctx.createOscillator());
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.linearRampToValueAtTime(132, now + 0.35);
        osc.frequency.linearRampToValueAtTime(160, now + 0.52);
        var filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 540;
        filt.Q.value = 4.2;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.08, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(filt);
        filt.connect(g);
        this.connectWithPan(ctx, g, pan || 0);
        osc.start(now);
        osc.stop(now + 0.56);
      } catch (_e) {}
    },
    playWhisper: function (pan) {
      var ctx = this.ensure();
      if (!ctx) return;
      try {
        var now = ctx.currentTime;
        var src = this.trackSource(ctx.createBufferSource());
        src.buffer = this.getNoiseBuffer(ctx, 0.85);
        var filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(1150, now);
        filt.frequency.linearRampToValueAtTime(2150, now + 0.4);
        filt.frequency.linearRampToValueAtTime(980, now + 0.8);
        filt.Q.value = 4.5;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.14, now + 0.16);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.84);
        src.connect(filt);
        filt.connect(g);
        this.connectWithPan(ctx, g, pan || 0);
        src.start(now);
        src.stop(now + 0.85);
      } catch (_e) {}
    },
    playPickup: function (kind) {
      var ctx = this.ensure();
      if (!ctx) return;
      try {
        var now = ctx.currentTime;
        if (kind === 'page') {
          var src = this.trackSource(ctx.createBufferSource());
          src.buffer = this.getNoiseBuffer(ctx, 0.2);
          var hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 1800;
          var ng = ctx.createGain();
          ng.gain.setValueAtTime(0.11, now);
          ng.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          src.connect(hp); hp.connect(ng); ng.connect(this.master);
          src.start(now); src.stop(now + 0.19);
          var chime = this.trackSource(ctx.createOscillator());
          chime.type = 'triangle';
          chime.frequency.setValueAtTime(523, now);
          chime.frequency.setValueAtTime(659, now + 0.08);
          var cg = ctx.createGain();
          cg.gain.setValueAtTime(0.09, now);
          cg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
          chime.connect(cg); cg.connect(this.master);
          chime.start(now); chime.stop(now + 0.35);
        } else if (kind === 'key') {
          [1140, 1710].forEach(function (freq, idx) {
            var o = lib3amAudio.trackSource(ctx.createOscillator());
            o.type = 'sine';
            o.frequency.setValueAtTime(freq, now + idx * 0.05);
            var g = ctx.createGain();
            g.gain.setValueAtTime(0.12, now + idx * 0.05);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            o.connect(g); g.connect(lib3amAudio.master);
            o.start(now + idx * 0.05); o.stop(now + 0.44);
          });
        } else if (kind === 'battery') {
          var bo = this.trackSource(ctx.createOscillator());
          bo.type = 'sine';
          bo.frequency.setValueAtTime(340, now);
          bo.frequency.exponentialRampToValueAtTime(680, now + 0.16);
          var bg = ctx.createGain();
          bg.gain.setValueAtTime(0.1, now);
          bg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          bo.connect(bg); bg.connect(this.master);
          bo.start(now); bo.stop(now + 0.19);
        } else {
          this.playCreak(0);
        }
      } catch (_e) {}
    },
    playJumpscare: function (allowLoud) {
      var ctx = this.ensure();
      if (!ctx) return;
      try {
        var now = ctx.currentTime;
        var cap = allowLoud ? 0.34 : 0.07;
        var freqs = allowLoud ? [110, 118, 233, 466] : [92, 138];
        freqs.forEach(function (f) {
          var o = lib3amAudio.trackSource(ctx.createOscillator());
          o.type = allowLoud ? 'sawtooth' : 'sine';
          o.frequency.setValueAtTime(f, now);
          o.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.58);
          var g = ctx.createGain();
          g.gain.setValueAtTime(cap / freqs.length, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
          o.connect(g);
          g.connect(lib3amAudio.master);
          o.start(now);
          o.stop(now + 0.62);
        });
        if (allowLoud) {
          var ns = this.trackSource(ctx.createBufferSource());
          ns.buffer = this.getNoiseBuffer(ctx, 0.5);
          var g2 = ctx.createGain();
          g2.gain.setValueAtTime(0.22, now);
          g2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
          ns.connect(g2); g2.connect(this.master);
          ns.start(now); ns.stop(now + 0.48);
        }
      } catch (_e) {}
    },
    stopAll: function () {
      if (this.windSource) {
        try { this.windSource.stop(); } catch (_e) {}
        try { this.windSource.disconnect(); } catch (_e) {}
        this.windSource = null;
      }
      if (this.windLfo) {
        try { this.windLfo.stop(); } catch (_e) {}
        try { this.windLfo.disconnect(); } catch (_e) {}
        this.windLfo = null;
      }
      this.activeSources.forEach(function (node) {
        try { node.stop(); } catch (_e) {}
        try { node.disconnect(); } catch (_e) {}
      });
      this.activeSources = [];
      if (this.ctx) {
        var oldCtx = this.ctx;
        this.ctx = null;
        this.master = null;
        this.windGain = null;
        try { oldCtx.close().catch(function () {}); } catch (_e) {}
      }
    }
  };

  var lib3am = {
    phase: 'WARNING',
    prefs: readLib3amPrefs(),
    progress: readLib3amProgress(),
    activeLevel: 1,
    landscape: false,
    rotatePromptNeeded: false,
    rotatePromptDismissed: false,
    rotateCheckTimerId: 0,
    camMode: 'face34',
    camYawOffset: 0.34,
    camPitch: 0.24,
    rafId: 0,
    paceTimerId: 0,
    lastFrameMs: 0,
    lightCanvas: null,
    bgCanvas: null,
    three: null,
    isSoftwareGl: false,
    keys: {},
    joy: { active: false, pointerId: null, dx: 0, dy: 0, mag: 0 },
    orbitDrag: { active: false, pointerId: null, lastX: 0, lastY: 0 },
    world: null,
    listenersBound: false,
    onKeyDownRef: null,
    onKeyUpRef: null,
    onBlurRef: null,
    onVisRef: null,
    onResizeRef: null,
    onGlobalResizeRef: null
  };

  function lib3amIsPortraitViewport() {
    return window.innerHeight > window.innerWidth;
  }

  function lib3amShouldShowRotateNotice() {
    return Boolean(
      lib3am.landscape &&
      lib3am.rotatePromptNeeded &&
      !lib3am.rotatePromptDismissed &&
      lib3amIsPortraitViewport()
    );
  }

  function lib3amSyncRotateNoticeDom() {
    var notice = document.getElementById('lib3am-rotate-notice');
    if (!notice) return;
    var show = lib3amShouldShowRotateNotice();
    notice.hidden = !show;
    notice.classList.toggle('is-visible', show);
  }

  function lib3amSyncLandscapeLayout() {
    var stage = document.querySelector('.lib3am-stage');
    if (!stage) return;
    var activeLand = Boolean(lib3am.landscape);
    var rotated = activeLand && lib3amIsPortraitViewport();
    stage.classList.toggle('is-landscape', activeLand);
    stage.classList.toggle('is-portrait-rotated', rotated);
    if (!rotated && lib3am.rotatePromptNeeded) {
      lib3am.rotatePromptNeeded = false;
    }
    lib3amSyncRotateNoticeDom();
    if (lib3am.three && lib3am.three.renderer && lib3am.three.camera) {
      var vp = stage.querySelector('.lib3am-viewport');
      if (vp) {
        var rw = Math.max(320, vp.clientWidth || (rotated ? window.innerHeight : window.innerWidth));
        var rh = Math.max(180, vp.clientHeight || (rotated ? window.innerWidth : window.innerHeight));
        lib3am.three.renderer.setSize(rw, rh, false);
        lib3am.three.camera.aspect = rw / rh;
        lib3am.three.camera.updateProjectionMatrix();
      }
    }
  }

  function lib3amTryOrientationLock() {
    if (lib3am.rotateCheckTimerId) {
      clearTimeout(lib3am.rotateCheckTimerId);
      lib3am.rotateCheckTimerId = 0;
    }
    var markBlockedIfPortrait = function () {
      if (lib3am.landscape && lib3amIsPortraitViewport()) {
        lib3am.rotatePromptNeeded = true;
      } else {
        lib3am.rotatePromptNeeded = false;
      }
      lib3amSyncLandscapeLayout();
    };
    if (screen && screen.orientation && typeof screen.orientation.lock === 'function') {
      try {
        var lockPromise = screen.orientation.lock('landscape');
        if (lockPromise && typeof lockPromise.then === 'function') {
          lockPromise.then(function () {
            lib3am.rotateCheckTimerId = setTimeout(function () {
              lib3am.rotateCheckTimerId = 0;
              markBlockedIfPortrait();
            }, 280);
          }).catch(function () {
            markBlockedIfPortrait();
          });
          return;
        }
      } catch (_e) {}
    }
    markBlockedIfPortrait();
  }

  function lib3amEnterLandscapeOnStage() {
    lib3am.landscape = true;
    lib3am.rotatePromptDismissed = false;
    lib3amSyncLandscapeLayout();
    var stage = document.querySelector('.lib3am-stage');
    if (!stage) return;
    if (stage.requestFullscreen) {
      try {
        var fsPromise = stage.requestFullscreen();
        if (fsPromise && typeof fsPromise.then === 'function') {
          fsPromise.then(function () {
            lib3amTryOrientationLock();
          }).catch(function () {
            lib3amTryOrientationLock();
          });
          return;
        }
      } catch (_e) {}
    }
    lib3amTryOrientationLock();
  }

  function lib3amExitFullscreenSafe() {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
      if (screen && screen.orientation && screen.orientation.unlock) {
        screen.orientation.unlock();
      }
    } catch (_e) {}
  }

  function lib3amToggleLandscape() {
    lib3am.landscape = !lib3am.landscape;
    if (lib3am.landscape) {
      lib3amEnterLandscapeOnStage();
    } else {
      lib3am.rotatePromptNeeded = false;
      lib3am.rotatePromptDismissed = false;
      lib3amExitFullscreenSafe();
      lib3amSyncLandscapeLayout();
    }
    var btn = document.getElementById('lib3am-btn-landscape');
    if (btn) btn.textContent = lib3am.landscape ? 'Thu nhỏ' : '⛶ Ngang';
  }

  function lib3amDisposeThreeScene() {
    var t3 = lib3am.three;
    if (!t3) return;
    try {
      if (t3.scene) {
        t3.scene.traverse(function (obj) {
          if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach(function (m) {
                if (m && typeof m.dispose === 'function') m.dispose();
              });
            } else if (typeof obj.material.dispose === 'function') {
              obj.material.dispose();
            }
          }
        });
      }
      if (t3.textures && t3.textures.length) {
        t3.textures.forEach(function (tx) {
          if (tx && typeof tx.dispose === 'function') tx.dispose();
        });
      }
      if (t3.pmremTarget && typeof t3.pmremTarget.dispose === 'function') {
        t3.pmremTarget.dispose();
      }
      if (t3.renderer && typeof t3.renderer.dispose === 'function') {
        t3.renderer.dispose();
      }
    } catch (_e) {}
    lib3am.three = null;
  }

  function lib3amStopEngine(nextPhase) {
    if (lib3am.rafId) {
      cancelAnimationFrame(lib3am.rafId);
      lib3am.rafId = 0;
    }
    if (lib3am.paceTimerId) {
      clearTimeout(lib3am.paceTimerId);
      lib3am.paceTimerId = 0;
    }
    if (lib3am.rotateCheckTimerId) {
      clearTimeout(lib3am.rotateCheckTimerId);
      lib3am.rotateCheckTimerId = 0;
    }
    lib3amAudio.stopAll();
    lib3am.keys = {};
    lib3am.joy = { active: false, pointerId: null, dx: 0, dy: 0, mag: 0 };
    lib3am.orbitDrag = { active: false, pointerId: null, lastX: 0, lastY: 0 };
    if (lib3am.listenersBound) {
      if (lib3am.onKeyDownRef) window.removeEventListener('keydown', lib3am.onKeyDownRef);
      if (lib3am.onKeyUpRef) window.removeEventListener('keyup', lib3am.onKeyUpRef);
      if (lib3am.onBlurRef) window.removeEventListener('blur', lib3am.onBlurRef);
      if (lib3am.onVisRef) document.removeEventListener('visibilitychange', lib3am.onVisRef);
      if (lib3am.onResizeRef) {
        window.removeEventListener('resize', lib3am.onResizeRef);
        window.removeEventListener('orientationchange', lib3am.onResizeRef);
      }
      lib3am.listenersBound = false;
    }
    lib3amDisposeThreeScene();
    if (!nextPhase) {
      lib3am.landscape = false;
      lib3am.rotatePromptNeeded = false;
      lib3am.rotatePromptDismissed = false;
      if (lib3am.onGlobalResizeRef) {
        window.removeEventListener('resize', lib3am.onGlobalResizeRef);
        window.removeEventListener('orientationchange', lib3am.onGlobalResizeRef);
        document.removeEventListener('fullscreenchange', lib3am.onGlobalResizeRef);
        lib3am.onGlobalResizeRef = null;
      }
      lib3amExitFullscreenSafe();
    }
    if (nextPhase) lib3am.phase = nextPhase;
  }

  function lib3amCreateWorld(levelNum) {
    var def = LIB3AM_LEVEL_DEFS.find(function (d) { return d.level === levelNum; }) || LIB3AM_LEVEL_DEFS[0];
    lib3am.camMode = 'face34';
    lib3am.camYawOffset = 0.34;
    lib3am.camPitch = 0.24;

    var colliders = [
      // Back wall bookshelves flanking door
      { id: 'shelf-bl', minX: -4.6, maxX: -2.0, minZ: -4.95, maxZ: -4.15, low: false },
      { id: 'shelf-br', minX: 2.0, maxX: 4.6, minZ: -4.95, maxZ: -4.15, low: false },
      // Left wall bookshelf & hiding closet
      { id: 'shelf-l', minX: -5.95, maxX: -5.15, minZ: -3.7, maxZ: -1.3, low: false },
      { id: 'closet-l', minX: -5.95, maxX: -4.95, minZ: -0.5, maxZ: 1.3, low: false },
      // Right wall reading desk
      { id: 'desk-r', minX: 3.3, maxX: 5.1, minZ: 0.7, maxZ: 2.4, low: false },
      // Low wooden reading bench (can walk around or jump over)
      { id: 'bench-c', minX: -2.4, maxX: -0.8, minZ: 1.75, maxZ: 2.4, low: true }
    ];

    var hideSpots = [
      { id: 'hs-closet', kind: 'closet', x: -4.55, z: 0.4 }
    ];

    return {
      def: def,
      room: LIB3AM_ROOM,
      viewW: 960,
      viewH: 540,
      colliders: colliders,
      hideSpots: hideSpots,
      player: {
        x: 0.2,
        z: 1.15,
        radius: 0.34,
        angle: Math.PI / 2,
        visualYaw: 0,
        flashOn: true,
        battery: 100,
        stamina: 100,
        sprintToggle: false,
        jumpY: 0,
        jumpVy: 0,
        hidden: false,
        hideSpot: null,
        sprinting: false,
        walkPhase: 0,
        stepAcc: 0
      },
      timeLeft: def.timeLimit,
      elapsed: 0,
      ambientCreakAcc: 18,
      hintText: 'Phòng đọc nhỏ 3D · Kéo màn hình để xoay góc nhìn, WASD/joystick để đi.',
      hintTimer: 5.0
    };
  }

  function lib3amResolveRoomMove(world, p, dx, dz) {
    var r = p.radius;
    var room = world.room || LIB3AM_ROOM;
    var minRX = -room.halfW + room.wallPad;
    var maxRX = room.halfW - room.wallPad;
    var minRZ = -room.halfD + room.wallPad;
    var maxRZ = room.halfD - room.wallPad;

    var blocked = function (nx, nz) {
      if (nx < minRX || nx > maxRX || nz < minRZ || nz > maxRZ) return true;
      for (var i = 0; i < world.colliders.length; i++) {
        var c = world.colliders[i];
        if (c.low && p.jumpY >= 0.48) continue;
        if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) {
          return true;
        }
      }
      return false;
    };

    if (dx !== 0 && !blocked(p.x + dx, p.z)) p.x += dx;
    if (dz !== 0 && !blocked(p.x, p.z + dz)) p.z += dz;
  }

  function lib3amPushOutOfLowProp(world, p) {
    var r = p.radius;
    for (var i = 0; i < world.colliders.length; i++) {
      var c = world.colliders[i];
      if (!c.low) continue;
      if (p.x + r > c.minX && p.x - r < c.maxX && p.z + r > c.minZ && p.z - r < c.maxZ) {
        var cz = (c.minZ + c.maxZ) * 0.5;
        p.z = p.z < cz ? c.minZ - r - 0.05 : c.maxZ + r + 0.05;
      }
    }
  }

  function lib3amGetNearestHideSpot(world) {
    var p = world.player;
    var best = null;
    var bestDist = 1.45;
    for (var i = 0; i < world.hideSpots.length; i++) {
      var hs = world.hideSpots[i];
      var d = Math.hypot(hs.x - p.x, hs.z - p.z);
      if (d <= bestDist) { bestDist = d; best = hs; }
    }
    return best;
  }

  function lib3amTriggerVault() {
    var w = lib3am.world;
    if (!w || lib3am.phase !== 'PLAYING') return;
    var p = w.player;
    if (p.hidden) {
      lib3amToggleHide();
      return;
    }
    if (p.jumpY <= 0.03) {
      p.jumpVy = 5.4;
      lib3amAudio.playFootstep(0, 0.08, false);
      lib3amSyncTouchBtnState();
    }
  }

  function lib3amToggleSprint() {
    var w = lib3am.world;
    if (!w || lib3am.phase !== 'PLAYING') return;
    var p = w.player;
    if (!p.sprintToggle && p.stamina < 8) {
      w.hintText = 'Đang hụt hơi! Chờ hồi thể lực một chút...';
      w.hintTimer = 1.5;
      return;
    }
    p.sprintToggle = !p.sprintToggle;
    lib3amSyncTouchBtnState();
  }

  function lib3amCycleCamMode() {
    var modes = ['face34', 'chase'];
    var idx = modes.indexOf(lib3am.camMode);
    lib3am.camMode = modes[(idx + 1) % modes.length];
    if (lib3am.camMode === 'face34') {
      lib3am.camYawOffset = 0.34;
      lib3am.camPitch = 0.24;
    } else {
      lib3am.camPitch = 0.28;
    }
    var btn = document.getElementById('lib3am-btn-cam');
    if (btn) {
      btn.textContent = lib3am.camMode === 'face34' ? 'Góc: Thấy mặt' : 'Góc: Sau lưng';
    }
  }

  function lib3amToggleHide() {
    var w = lib3am.world;
    if (!w || lib3am.phase !== 'PLAYING') return;
    var p = w.player;
    if (p.hidden) {
      p.hidden = false;
      p.hideSpot = null;
      lib3amAudio.playCreak(0);
      w.hintText = 'Đã bước ra khỏi tủ gỗ.';
      w.hintTimer = 1.6;
      lib3amSyncTouchBtnState();
      return;
    }
    var nearSpot = lib3amGetNearestHideSpot(w);
    if (!nearSpot) {
      w.hintText = 'Hãy lại gần tủ gỗ bên trái để trốn!';
      w.hintTimer = 2.0;
      return;
    }
    p.hidden = true;
    p.hideSpot = nearSpot;
    p.x = nearSpot.x;
    p.z = nearSpot.z;
    p.jumpY = 0;
    p.jumpVy = 0;
    lib3amAudio.playCreak(0);
    w.hintText = 'Đang trốn trong tủ gỗ. Bấm [E] hoặc Ra ngoài để thoát.';
    w.hintTimer = 2.4;
    lib3amSyncTouchBtnState();
  }

  function lib3amToggleFlashlight() {
    var w = lib3am.world;
    if (!w || lib3am.phase !== 'PLAYING') return;
    var p = w.player;
    if (!p.flashOn && p.battery <= 0) {
      p.battery = 100;
    }
    p.flashOn = !p.flashOn;
    lib3amAudio.playPickup('battery');
    lib3amSyncTouchBtnState();
  }

  function lib3amSyncTouchBtnState() {
    var hideBtn = document.getElementById('lib3am-btn-hide');
    var flashBtn = document.getElementById('lib3am-btn-flash');
    var sprintBtn = document.getElementById('lib3am-btn-sprint');
    var vaultBtn = document.getElementById('lib3am-btn-vault');
    var w = lib3am.world;
    if (!w) return;
    if (hideBtn) {
      var near = lib3amGetNearestHideSpot(w);
      hideBtn.classList.toggle('is-active', Boolean(w.player.hidden));
      hideBtn.classList.toggle('is-ready', Boolean(!w.player.hidden && near));
      var hLbl = hideBtn.querySelector('.lib3am-btn-lbl');
      if (hLbl) hLbl.textContent = w.player.hidden ? 'Ra ngoài' : 'Trốn';
    }
    if (flashBtn) {
      var isLit = Boolean(w.player.flashOn && w.player.battery > 0);
      flashBtn.classList.toggle('is-active', isLit);
      var fLbl = flashBtn.querySelector('.lib3am-btn-lbl');
      if (fLbl) fLbl.textContent = isLit ? 'Đèn bật' : 'Đèn tắt';
    }
    if (sprintBtn) {
      var isSprinting = Boolean(w.player.sprintToggle || lib3am.keys['ShiftLeft'] || lib3am.keys['ShiftRight']);
      sprintBtn.classList.toggle('is-active', isSprinting);
      var sLbl = sprintBtn.querySelector('.lib3am-btn-lbl');
      if (sLbl) sLbl.textContent = isSprinting ? 'Đang chạy' : 'Chạy';
    }
    if (vaultBtn) {
      vaultBtn.classList.toggle('is-active', w.player.jumpY > 0.04);
    }
  }

  function lib3amUpdateHud() {
    var w = lib3am.world;
    if (!w) return;
    var batEl = document.getElementById('lib3am-hud-battery');
    var stamEl = document.getElementById('lib3am-hud-stamina');
    if (batEl) {
      var pct = Math.ceil(w.player.battery);
      batEl.textContent = 'Pin: ' + pct + '%';
      batEl.className = pct <= 20 ? 'lib3am-stat-danger' : (pct <= 45 ? 'lib3am-stat-warn' : '');
    }
    if (stamEl) {
      var st = Math.round(w.player.stamina);
      stamEl.textContent = 'Thể lực: ' + st + '%';
      stamEl.className = st <= 20 ? 'lib3am-stat-danger' : (st <= 45 ? 'lib3am-stat-warn' : '');
    }
    var bannerEl = document.getElementById('lib3am-banner-hint');
    if (bannerEl) {
      var nearHide = !w.player.hidden ? lib3amGetNearestHideSpot(w) : null;
      var msg = (w.hintTimer > 0 && w.hintText)
        ? w.hintText
        : (nearHide ? 'Gần tủ gỗ — bấm [E] hoặc nút Trốn' : '');
      bannerEl.textContent = msg;
      bannerEl.style.display = msg ? 'block' : 'none';
      bannerEl.classList.remove('is-danger');
    }
    lib3amSyncTouchBtnState();
  }

  function lib3amShortestAngleDiff(a, b) {
    var d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function lib3amStepWorld(dt) {
    var w = lib3am.world;
    if (!w) return;
    var p = w.player;
    w.elapsed += dt;
    if (w.hintTimer > 0) w.hintTimer = Math.max(0, w.hintTimer - dt);

    if (p.flashOn) {
      p.battery = Math.max(0, p.battery - (w.def.batteryDrain || 0.35) * dt);
      if (p.battery <= 0) {
        p.flashOn = false;
        w.hintText = 'Đèn pin tạm hết — bấm [F] để nạp lại pin.';
        w.hintTimer = 2.6;
      }
    }

    if (p.jumpY > 0 || p.jumpVy > 0) {
      p.jumpY += p.jumpVy * dt;
      p.jumpVy -= 14.5 * dt;
      if (p.jumpY <= 0) {
        p.jumpY = 0;
        p.jumpVy = 0;
        lib3amPushOutOfLowProp(w, p);
        lib3amAudio.playFootstep(0, 0.06, false);
      }
    }

    if (!p.hidden) {
      var inX = 0;
      var inY = 0;
      if (lib3am.keys['KeyW'] || lib3am.keys['ArrowUp']) inY -= 1;
      if (lib3am.keys['KeyS'] || lib3am.keys['ArrowDown']) inY += 1;
      if (lib3am.keys['KeyA'] || lib3am.keys['ArrowLeft']) inX -= 1;
      if (lib3am.keys['KeyD'] || lib3am.keys['ArrowRight']) inX += 1;
      if (lib3am.joy.active && lib3am.joy.mag > 0.12) {
        inX += lib3am.joy.dx;
        inY += lib3am.joy.dy;
      }
      var mLen = Math.hypot(inX, inY);
      if (mLen > 0.05) {
        var ux = inX / mLen;
        var uy = inY / mLen;
        var camYaw = lib3am.camMode === 'chase' ? (-Math.PI / 2 - p.angle) : lib3am.camYawOffset;
        var fwdX = -Math.sin(camYaw);
        var fwdZ = -Math.cos(camYaw);
        var rightX = Math.cos(camYaw);
        var rightZ = -Math.sin(camYaw);
        var mvX = rightX * ux + fwdX * (-uy);
        var mvZ = rightZ * ux + fwdZ * (-uy);
        var mvLen = Math.hypot(mvX, mvZ) || 1;
        var nx = mvX / mvLen;
        var nz = mvZ / mvLen;
        p.angle = Math.atan2(nz, nx);

        var wantSprint = Boolean(
          p.sprintToggle ||
          lib3am.keys['ShiftLeft'] ||
          lib3am.keys['ShiftRight'] ||
          (lib3am.joy.active && lib3am.joy.mag > 0.82)
        );
        var isSprint = wantSprint && p.stamina > 2;
        if (wantSprint && p.stamina <= 2) p.sprintToggle = false;
        p.sprinting = isSprint;
        p.stamina = isSprint ? Math.max(0, p.stamina - 18 * dt) : Math.min(100, p.stamina + 16 * dt);

        var spd = isSprint ? 4.35 : 2.65;
        lib3amResolveRoomMove(w, p, nx * spd * dt, nz * spd * dt);

        if (p.jumpY <= 0.04) {
          p.walkPhase += (isSprint ? 13 : 8.5) * dt;
          p.stepAcc += spd * dt;
          if (p.stepAcc >= (isSprint ? 1.0 : 1.15)) {
            p.stepAcc = 0;
            lib3amAudio.playFootstep(0, isSprint ? 0.09 : 0.04, false);
          }
        }
      } else {
        p.sprinting = false;
        p.stamina = Math.min(100, p.stamina + 20 * dt);
      }
    } else {
      p.sprinting = false;
      p.stamina = Math.min(100, p.stamina + 22 * dt);
    }

    var targetYaw = Math.PI / 2 - p.angle;
    p.visualYaw += lib3amShortestAngleDiff(p.visualYaw, targetYaw) * (1 - Math.exp(-12 * dt));

    w.ambientCreakAcc -= dt;
    if (w.ambientCreakAcc <= 0) {
      w.ambientCreakAcc = 16 + Math.random() * 14;
      lib3amAudio.playCreak((Math.random() * 2 - 1) * 0.6);
    }
  }

  // --- Three.js 3D Engine: 1 Small Library Room & Third-Person Character ---
  function lib3amDetectSoftwareGl() {
    try {
      var probe = document.createElement('canvas');
      var gl = probe.getContext('webgl2');
      if (!gl) return true;
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      var param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      var gpu = String(gl.getParameter(param) || '');
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch (_e) {
      return true;
    }
  }

  function lib3amMakeFloorTexture(THREE, maxAniso) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#3b2517';
    g.fillRect(0, 0, 256, 256);
    var pH = 32;
    var pW = 128;
    for (var y = 0; y < 256; y += pH) {
      var row = Math.floor(y / pH);
      var off = (row % 2) * 64;
      for (var x = -pW; x < 384; x += pW) {
        var tone = (row * 3 + Math.floor(x / pW)) & 3;
        g.fillStyle = tone === 0 ? '#4e3220' : (tone === 1 ? '#422919' : (tone === 2 ? '#563724' : '#482d1c'));
        g.fillRect(x + off + 1, y + 1, pW - 2, pH - 2);
        g.fillStyle = 'rgba(255,222,180,0.06)';
        g.fillRect(x + off + 4, y + 5, pW - 8, 2);
        g.fillStyle = 'rgba(0,0,0,0.12)';
        g.fillRect(x + off + 2, y + pH - 4, pW - 4, 2);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 5);
    tex.anisotropy = maxAniso;
    return tex;
  }

  function lib3amMakeWallTexture(THREE, maxAniso) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var g = c.getContext('2d');
    // Upper muted slate-plum library wallpaper
    g.fillStyle = '#283044';
    g.fillRect(0, 0, 256, 178);
    for (var px = 0; px < 256; px += 32) {
      g.fillStyle = 'rgba(255,255,255,0.03)';
      g.fillRect(px, 0, 14, 178);
    }
    // Wainscoting chair rail & dark wood panels
    g.fillStyle = '#4b2e1b';
    g.fillRect(0, 178, 256, 8);
    g.fillStyle = '#311d11';
    g.fillRect(0, 186, 256, 70);
    for (var wx = 8; wx < 256; wx += 64) {
      g.strokeStyle = '#4d2e1b';
      g.lineWidth = 3;
      g.strokeRect(wx, 196, 48, 46);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(3, 1);
    tex.anisotropy = maxAniso;
    return tex;
  }

  function lib3amMakeRugTexture(THREE, maxAniso) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 192;
    var g = c.getContext('2d');
    g.fillStyle = '#6e1e26';
    g.fillRect(0, 0, 256, 192);
    g.strokeStyle = '#d4a359';
    g.lineWidth = 6;
    g.strokeRect(10, 10, 236, 172);
    g.strokeStyle = '#261c24';
    g.lineWidth = 3;
    g.strokeRect(20, 20, 216, 152);
    g.strokeStyle = 'rgba(212,163,89,0.55)';
    g.lineWidth = 2;
    g.strokeRect(30, 30, 196, 132);
    g.fillStyle = '#4f141a';
    g.beginPath();
    g.moveTo(128, 46);
    g.lineTo(186, 96);
    g.lineTo(128, 146);
    g.lineTo(70, 96);
    g.closePath();
    g.fill();
    g.strokeStyle = '#d4a359';
    g.stroke();
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  }

  function lib3amMakeShelfTexture(THREE, maxAniso) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#3b2011';
    g.fillRect(0, 0, 256, 256);
    var cols = ['#8c2424', '#1c5c39', '#214296', '#8c4a16', '#60228c', '#a35619', '#3f4c63'];
    for (var sy = 14; sy < 244; sy += 58) {
      g.fillStyle = '#180c06';
      g.fillRect(10, sy, 236, 44);
      for (var bx = 14; bx < 236; bx += 14) {
        var idx = Math.floor((sy + bx) / 14) % cols.length;
        var hVar = 34 + ((bx * 7 + sy) % 7);
        g.fillStyle = cols[idx];
        g.fillRect(bx, sy + 44 - hVar, 11, hVar);
        g.fillStyle = 'rgba(251,191,36,0.52)';
        g.fillRect(bx + 1, sy + 44 - hVar + 6, 9, 2);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  }

  function lib3amMakeContactShadowTex(THREE) {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(64, 64, 6, 64, 64, 58);
    grad.addColorStop(0, 'rgba(0,0,0,0.62)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function lib3amBuildHuman3D(THREE) {
    var grp = new THREE.Group();
    var skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c7a6, roughness: 0.62, metalness: 0.03 });
    var cheekMat = new THREE.MeshStandardMaterial({ color: 0xe39b86, roughness: 0.72, metalness: 0.02 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1717, roughness: 0.82, metalness: 0.04 });
    var coatMat = new THREE.MeshStandardMaterial({ color: 0x2c4260, roughness: 0.76, metalness: 0.06 });
    var lapelMat = new THREE.MeshStandardMaterial({ color: 0x1f3047, roughness: 0.8, metalness: 0.05 });
    var shirtMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.84, metalness: 0.02 });
    var pantsMat = new THREE.MeshStandardMaterial({ color: 0x1c2433, roughness: 0.78, metalness: 0.04 });
    var beltMat = new THREE.MeshStandardMaterial({ color: 0x452715, roughness: 0.52, metalness: 0.12 });
    var bootMat = new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.42, metalness: 0.18 });
    var metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.88 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.28, metalness: 0.85 });
    var bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 1.5, roughness: 0.2 });
    var eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 });
    var eyeDarkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18 });
    var mouthMat = new THREE.MeshStandardMaterial({ color: 0x9b4642, roughness: 0.65 });

    // Legs pivoted at hip (y = 0.80) so boots sit flush at y = 0.00
    function makeLeg(side) {
      var hip = new THREE.Group();
      hip.position.set(side * 0.135, 0.8, 0);
      var thigh = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.42, 0.18), pantsMat);
      thigh.position.y = -0.21;
      thigh.castShadow = true;
      var knee = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), pantsMat);
      knee.position.y = -0.41;
      var shin = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.34, 0.15), pantsMat);
      shin.position.y = -0.57;
      shin.castShadow = true;
      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.27), bootMat);
      boot.position.set(0, -0.74, 0.045);
      boot.castShadow = true;
      hip.add(thigh, knee, shin, boot);
      return hip;
    }
    var leftLeg = makeLeg(-1);
    var rightLeg = makeLeg(1);
    grp.add(leftLeg, rightLeg);

    // Torso pivoted at waist (y = 0.80)
    var bodyGrp = new THREE.Group();
    bodyGrp.position.y = 0.8;
    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.6, 0.26), coatMat);
    torso.position.y = 0.3;
    torso.castShadow = true;
    var shirt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.05), shirtMat);
    shirt.position.set(0, 0.35, 0.12);
    var lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.04), lapelMat);
    lapelL.position.set(-0.11, 0.38, 0.13);
    lapelL.rotation.z = -0.14;
    var lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.04), lapelMat);
    lapelR.position.set(0.11, 0.38, 0.13);
    lapelR.rotation.z = 0.14;
    var belt = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.075, 0.28), beltMat);
    belt.position.y = 0.07;
    var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.078, 0.03), brassMat);
    buckle.position.set(0, 0.07, 0.145);
    bodyGrp.add(torso, shirt, lapelL, lapelR, belt, buckle);

    // Neck & Head with clear expressive face facing +Z
    var headGrp = new THREE.Group();
    headGrp.position.set(0, 0.62, 0);
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.09, 0.12, 12), skinMat);
    neck.position.y = 0.04;
    var skull = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.3), skinMat);
    skull.position.y = 0.25;
    skull.castShadow = true;
    var earL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.065), skinMat);
    earL.position.set(-0.175, 0.24, -0.01);
    var earR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.065), skinMat);
    earR.position.set(0.175, 0.24, -0.01);

    // Hair (crown, back, side locks, bangs above eyes)
    var hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.355, 0.12, 0.335), hairMat);
    hairTop.position.set(0, 0.415, -0.01);
    hairTop.castShadow = true;
    var hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.345, 0.28, 0.13), hairMat);
    hairBack.position.set(0, 0.25, -0.115);
    var hairFringe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.05), hairMat);
    hairFringe.position.set(0, 0.365, 0.142);

    // Facial features on +Z face
    var eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.048, 0.02), eyeWhiteMat);
    eyeL.position.set(-0.072, 0.265, 0.151);
    var pupilL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.038, 0.024), eyeDarkMat);
    pupilL.position.set(-0.072, 0.265, 0.155);
    var glintL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.026), eyeWhiteMat);
    glintL.position.set(-0.062, 0.276, 0.157);

    var eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.048, 0.02), eyeWhiteMat);
    eyeR.position.set(0.072, 0.265, 0.151);
    var pupilR = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.038, 0.024), eyeDarkMat);
    pupilR.position.set(0.072, 0.265, 0.155);
    var glintR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.026), eyeWhiteMat);
    glintR.position.set(0.082, 0.276, 0.157);

    var browL = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.022, 0.025), hairMat);
    browL.position.set(-0.072, 0.315, 0.155);
    var browR = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.022, 0.025), hairMat);
    browR.position.set(0.072, 0.315, 0.155);

    var nose = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.068, 0.052), skinMat);
    nose.position.set(0, 0.215, 0.168);
    var cheekL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 0.012), cheekMat);
    cheekL.position.set(-0.105, 0.21, 0.151);
    var cheekR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 0.012), cheekMat);
    cheekR.position.set(0.105, 0.21, 0.151);
    var mouth = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.022, 0.02), mouthMat);
    mouth.position.set(0, 0.145, 0.153);

    headGrp.add(
      neck, skull, earL, earR, hairTop, hairBack, hairFringe,
      eyeL, pupilL, glintL, eyeR, pupilR, glintR,
      browL, browR, nose, cheekL, cheekR, mouth
    );
    bodyGrp.add(headGrp);

    // Arms pivoted at shoulders
    var leftArm = new THREE.Group();
    leftArm.position.set(-0.305, 0.54, 0);
    var lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.44, 0.135), coatMat);
    lSleeve.position.y = -0.2;
    lSleeve.castShadow = true;
    var lCuff = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.05, 0.138), shirtMat);
    lCuff.position.y = -0.41;
    var lHand = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.105, 0.105), skinMat);
    lHand.position.y = -0.48;
    leftArm.add(lSleeve, lCuff, lHand);

    var rightArm = new THREE.Group();
    rightArm.position.set(0.305, 0.54, 0);
    var rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.42, 0.135), coatMat);
    rSleeve.position.set(0, -0.17, 0.11);
    rSleeve.rotation.x = -0.72;
    rSleeve.castShadow = true;
    var rHand = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.105, 0.105), skinMat);
    rHand.position.set(0, -0.31, 0.27);
    var flashBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.26, 12), metalMat);
    flashBody.rotation.x = Math.PI / 2;
    flashBody.position.set(0, -0.3, 0.41);
    var flashHead = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.07, 12), brassMat);
    flashHead.rotation.x = Math.PI / 2;
    flashHead.position.set(0, -0.3, 0.53);
    var flashLens = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 12), bulbMat);
    flashLens.rotation.x = Math.PI / 2;
    flashLens.position.set(0, -0.3, 0.568);
    rightArm.add(rSleeve, rHand, flashBody, flashHead, flashLens);

    bodyGrp.add(leftArm, rightArm);
    grp.add(bodyGrp);

    return {
      group: grp,
      leftLeg: leftLeg,
      rightLeg: rightLeg,
      leftArm: leftArm,
      rightArm: rightArm,
      bodyGrp: bodyGrp,
      headGrp: headGrp,
      bulbMat: bulbMat
    };
  }

  function lib3amBuildBookshelf(THREE, shelfTex, woodMat, width) {
    var g = new THREE.Group();
    var body = new THREE.Mesh(
      new THREE.BoxGeometry(width, 2.75, 0.65),
      [woodMat, woodMat, woodMat, woodMat, new THREE.MeshStandardMaterial({ map: shelfTex, roughness: 0.68, metalness: 0.05 }), woodMat]
    );
    body.position.y = 1.375;
    body.castShadow = true;
    body.receiveShadow = true;
    var crown = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.16, 0.74), woodMat);
    crown.position.y = 2.82;
    crown.castShadow = true;
    var base = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.14, 0.7), woodMat);
    base.position.y = 0.07;
    g.add(body, crown, base);
    return g;
  }

  function lib3amBuildSmallLibraryRoom(THREE, scene, textures, maxAniso, isSoft) {
    var room = LIB3AM_ROOM;
    var floorTex = lib3amMakeFloorTexture(THREE, maxAniso);
    var wallTex = lib3amMakeWallTexture(THREE, maxAniso);
    var rugTex = lib3amMakeRugTexture(THREE, maxAniso);
    var shelfTex = lib3amMakeShelfTexture(THREE, maxAniso);
    textures.push(floorTex, wallTex, rugTex, shelfTex);

    var woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.62, metalness: 0.06 });
    var woodWarmMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.58, metalness: 0.05 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a246, roughness: 0.28, metalness: 0.86 });
    var wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.88, metalness: 0.02 });
    var ceilMat = new THREE.MeshStandardMaterial({ color: 0x1b2030, roughness: 0.92, metalness: 0.02 });

    // Floor & ornate center rug (offset Y=0.015 to avoid Z-fighting)
    var floor = new THREE.Mesh(
      new THREE.PlaneGeometry(room.width, room.depth),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.74, metalness: 0.04 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    var rug = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.02, 3.4),
      new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.94, metalness: 0.01 })
    );
    rug.position.set(0, 0.01, 0.35);
    rug.receiveShadow = true;
    scene.add(rug);

    // 4 enclosing walls with wainscoting
    var backWall = new THREE.Mesh(new THREE.BoxGeometry(room.width, room.height, 0.2), wallMat);
    backWall.position.set(0, room.height / 2, -room.halfD - 0.1);
    backWall.receiveShadow = true;
    scene.add(backWall);

    var frontWall = new THREE.Mesh(new THREE.BoxGeometry(room.width, room.height, 0.2), wallMat);
    frontWall.position.set(0, room.height / 2, room.halfD + 0.1);
    frontWall.receiveShadow = true;
    scene.add(frontWall);

    var leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, room.height, room.depth), wallMat);
    leftWall.position.set(-room.halfW - 0.1, room.height / 2, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    var rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, room.height, room.depth), wallMat);
    rightWall.position.set(room.halfW + 0.1, room.height / 2, 0);
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    // Ceiling & cross beams
    var ceil = new THREE.Mesh(new THREE.PlaneGeometry(room.width, room.depth), ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = room.height;
    scene.add(ceil);

    [-2.8, 0, 2.8].forEach(function (bz) {
      var beam = new THREE.Mesh(new THREE.BoxGeometry(room.width, 0.24, 0.28), woodDarkMat);
      beam.position.set(0, room.height - 0.12, bz);
      scene.add(beam);
    });

    // Hanging brass ceiling lantern
    var chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), brassMat);
    chain.position.set(0, room.height - 0.45, 0);
    var shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.26, 12, 1, true), brassMat);
    shade.position.set(0, 3.24, 0);
    var bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xfbbf24, emissiveIntensity: 1.8, roughness: 0.2 })
    );
    bulb.position.set(0, 3.12, 0);
    scene.add(chain, shade, bulb);

    // Back wall wooden door
    var doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.75, 0.16), woodDarkMat);
    doorFrame.position.set(0, 1.375, -room.halfD + 0.06);
    var doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.58, 0.1), woodWarmMat);
    doorPanel.position.set(0, 1.29, -room.halfD + 0.12);
    var knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), brassMat);
    knob.position.set(0.5, 1.18, -room.halfD + 0.2);
    scene.add(doorFrame, doorPanel, knob);

    // Back bookshelves
    var shelfBL = lib3amBuildBookshelf(THREE, shelfTex, woodDarkMat, 2.5);
    shelfBL.position.set(-3.3, 0, -4.55);
    var shelfBR = lib3amBuildBookshelf(THREE, shelfTex, woodDarkMat, 2.5);
    shelfBR.position.set(3.3, 0, -4.55);
    scene.add(shelfBL, shelfBR);

    // Left wall bookshelf & hiding closet
    var shelfL = lib3amBuildBookshelf(THREE, shelfTex, woodDarkMat, 2.2);
    shelfL.rotation.y = Math.PI / 2;
    shelfL.position.set(-5.55, 0, -2.5);
    scene.add(shelfL);

    var closet = new THREE.Group();
    var clBody = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.55, 1.75), woodDarkMat);
    clBody.position.y = 1.275;
    clBody.castShadow = !isSoft;
    clBody.receiveShadow = true;
    var clCrown = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.14, 1.85), woodWarmMat);
    clCrown.position.y = 2.6;
    var clHandleL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.05), brassMat);
    clHandleL.position.set(0.53, 1.25, -0.09);
    var clHandleR = clHandleL.clone();
    clHandleR.position.z = 0.09;
    closet.add(clBody, clCrown, clHandleL, clHandleR);
    closet.position.set(-5.45, 0, 0.4);
    scene.add(closet);

    // Right wall moonlight window
    var winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 2.25), woodDarkMat);
    winFrame.position.set(room.halfW - 0.04, 2.15, -0.5);
    var winGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.96, 2.04),
      new THREE.MeshStandardMaterial({ color: 0x1d3557, emissive: 0x3b82f6, emissiveIntensity: 0.72, roughness: 0.2 })
    );
    winGlass.rotation.y = -Math.PI / 2;
    winGlass.position.set(room.halfW - 0.08, 2.15, -0.5);
    var mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 0.08), woodDarkMat);
    mullionV.position.set(room.halfW - 0.1, 2.15, -0.5);
    var mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.04), woodDarkMat);
    mullionH.position.set(room.halfW - 0.1, 2.15, -0.5);
    scene.add(winFrame, winGlass, mullionV, mullionH);

    // Reading desk with books & green banker lamp
    var desk = new THREE.Group();
    var deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.1, 1.5), woodWarmMat);
    deskTop.position.y = 0.82;
    deskTop.castShadow = !isSoft;
    deskTop.receiveShadow = true;
    [[-0.7, -0.62], [0.7, -0.62], [-0.7, 0.62], [0.7, 0.62]].forEach(function (lp) {
      var leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), woodDarkMat);
      leg.position.set(lp[0], 0.4, lp[1]);
      leg.castShadow = !isSoft;
      desk.add(leg);
    });
    var book1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.3), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.75 }));
    book1.position.set(-0.32, 0.915, 0.18);
    book1.rotation.y = 0.22;
    var book2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.26), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.75 }));
    book2.position.set(-0.3, 1.0, 0.16);
    var lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.38, 10), brassMat);
    lampStem.position.set(0.34, 1.06, -0.25);
    var lampShade = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.12, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x15803d, emissive: 0x22c55e, emissiveIntensity: 0.75, roughness: 0.35 })
    );
    lampShade.position.set(0.34, 1.24, -0.25);
    desk.add(deskTop, book1, book2, lampStem, lampShade);
    desk.position.set(4.2, 0, 1.55);
    scene.add(desk);

    // Low wooden reading bench (aligned with low collider)
    var bench = new THREE.Group();
    var seat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, 0.56), woodWarmMat);
    seat.position.y = 0.44;
    seat.castShadow = !isSoft;
    seat.receiveShadow = true;
    var bLegL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.46), woodDarkMat);
    bLegL.position.set(-0.6, 0.21, 0);
    var bLegR = bLegL.clone();
    bLegR.position.x = 0.6;
    bench.add(seat, bLegL, bLegR);
    bench.position.set(-1.6, 0, 2.08);
    scene.add(bench);
  }

  var _v3CamTarget = null;
  var _v3CamPos = null;
  var _v3FlashTarget = null;

  function lib3amInitThreeScene(canvas, world) {
    var THREE = window.__THREE__;
    if (!THREE || !canvas || !world) return null;

    var isSoft = lib3amDetectSoftwareGl();
    lib3am.isSoftwareGl = isSoft;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: !isSoft,
        powerPreference: 'high-performance'
      });
    } catch (_e) {
      return null;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoft;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    var vp = canvas.parentElement;
    var wPx = Math.max(320, (vp && vp.clientWidth) || canvas.width || 960);
    var hPx = Math.max(180, (vp && vp.clientHeight) || canvas.height || 540);
    renderer.setSize(wPx, hPx, false);

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b101b);
    scene.fog = new THREE.FogExp2(0x0b101b, 0.032);

    var camera = new THREE.PerspectiveCamera(52, wPx / hPx, 0.12, 40);

    var textures = [];
    var pmremTarget = null;
    if (window.__THREE_ROOM_ENV__) {
      try {
        var pmrem = new THREE.PMREMGenerator(renderer);
        pmremTarget = pmrem.fromScene(new window.__THREE_ROOM_ENV__(), 0.04);
        scene.environment = pmremTarget.texture;
        pmrem.dispose();
      } catch (_e) {}
    }

    var maxAniso = (renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function')
      ? Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1)
      : 1;

    lib3amBuildSmallLibraryRoom(THREE, scene, textures, maxAniso, isSoft);

    // Warm/cool studio interior lighting rig
    var hemi = new THREE.HemisphereLight(0x8ba8d8, 0x3b2618, 1.05);
    scene.add(hemi);

    var ceilingLantern = new THREE.PointLight(0xffd089, 18, 22, 1.45);
    ceilingLantern.position.set(0, 3.02, 0);
    ceilingLantern.castShadow = !isSoft;
    ceilingLantern.shadow.mapSize.set(512, 512);
    ceilingLantern.shadow.bias = -0.0005;
    scene.add(ceilingLantern);

    var moonLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
    moonLight.position.set(6, 4.2, -0.5);
    scene.add(moonLight);

    var deskGlow = new THREE.PointLight(0x86efac, 3.4, 6, 1.5);
    deskGlow.position.set(4.5, 1.38, 1.3);
    scene.add(deskGlow);

    var spot = new THREE.SpotLight(0xfff3c4, 14, 18, Math.PI * 0.25, 0.45, 1.4);
    scene.add(spot);
    scene.add(spot.target);

    var faceGlow = new THREE.PointLight(0xffe9cc, 1.45, 5.8, 1.5);
    scene.add(faceGlow);

    // Player character & grounded contact shadow disc
    var human = lib3amBuildHuman3D(THREE);
    scene.add(human.group);

    var shadowTex = lib3amMakeContactShadowTex(THREE);
    textures.push(shadowTex);
    var contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.52, depthWrite: false })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.025;
    scene.add(contactShadow);

    if (!_v3CamTarget) {
      _v3CamTarget = new THREE.Vector3();
      _v3CamPos = new THREE.Vector3();
      _v3FlashTarget = new THREE.Vector3();
    }

    if (!isSoft && typeof renderer.compile === 'function') {
      try { renderer.compile(scene, camera); } catch (_e) {}
    }

    return {
      renderer: renderer,
      scene: scene,
      camera: camera,
      spot: spot,
      faceGlow: faceGlow,
      human: human,
      contactShadow: contactShadow,
      textures: textures,
      pmremTarget: pmremTarget
    };
  }

  function lib3amRender3D(t3, world, dt) {
    var p = world.player;
    var room = world.room || LIB3AM_ROOM;

    // Character transform & articulation
    t3.human.group.position.set(p.x, p.jumpY || 0, p.z);
    t3.human.group.rotation.y = p.visualYaw;
    t3.human.group.visible = !p.hidden;

    var stride = (p.hidden || p.jumpY > 0.04)
      ? (p.jumpY > 0.04 ? 0.55 : 0)
      : Math.sin(p.walkPhase) * (p.sprinting ? 0.68 : 0.42);
    t3.human.leftLeg.rotation.x = stride;
    t3.human.rightLeg.rotation.x = -stride;
    t3.human.leftArm.rotation.x = -stride * 0.58;
    t3.human.bodyGrp.position.y = 0.8 + Math.sin(world.elapsed * 2.4) * 0.012;
    t3.human.headGrp.rotation.y = Math.sin(world.elapsed * 0.9) * 0.06;

    // Grounded contact shadow follows player and shrinks slightly during jump
    var sScale = Math.max(0.55, 1 - (p.jumpY || 0) * 0.35);
    t3.contactShadow.visible = !p.hidden;
    t3.contactShadow.position.set(p.x, 0.025, p.z);
    t3.contactShadow.scale.set(sScale, sScale, 1);

    // Flashlight beam & gentle front face fill
    var flashActive = Boolean(p.flashOn && p.battery > 0 && !p.hidden);
    t3.spot.intensity = flashActive ? 14 : 0;
    t3.human.bulbMat.emissiveIntensity = flashActive ? 1.6 : 0.08;
    var fdx = Math.cos(p.angle);
    var fdz = Math.sin(p.angle);
    t3.spot.position.set(p.x + fdx * 0.36, 1.15 + (p.jumpY || 0), p.z + fdz * 0.36);
    _v3FlashTarget.set(p.x + fdx * 6, 0.85 + (p.jumpY || 0), p.z + fdz * 6);
    t3.spot.target.position.copy(_v3FlashTarget);
    t3.spot.target.updateMatrixWorld();

    t3.faceGlow.position.set(p.x + fdx * 0.95, 1.65 + (p.jumpY || 0), p.z + fdz * 0.95);

    // Third-person camera clamped inside the small room walls
    var orbitYaw = lib3am.camMode === 'chase' ? (-Math.PI / 2 - p.angle) : lib3am.camYawOffset;
    var dist = lib3am.camMode === 'chase' ? 3.55 : 3.35;
    var camH = 1.48 + lib3am.camPitch * 1.45;
    var desiredX = p.x + Math.sin(orbitYaw) * dist;
    var desiredZ = p.z + Math.cos(orbitYaw) * dist;
    var desiredY = camH + (p.jumpY || 0) * 0.38;

    desiredX = Math.max(-room.halfW + 0.45, Math.min(room.halfW - 0.45, desiredX));
    desiredZ = Math.max(-room.halfD + 0.45, Math.min(room.halfD - 0.45, desiredZ));
    desiredY = Math.max(0.65, Math.min(room.height - 0.45, desiredY));

    _v3CamTarget.set(p.x, 1.12 + (p.jumpY || 0) * 0.42, p.z);
    _v3CamPos.set(desiredX, desiredY, desiredZ);

    var alpha = 1 - Math.exp(-9.5 * dt);
    if (t3.camera.position.lengthSq() < 0.01) {
      t3.camera.position.copy(_v3CamPos);
    } else {
      t3.camera.position.lerp(_v3CamPos, alpha);
    }
    t3.camera.lookAt(_v3CamTarget);
    t3.renderer.render(t3.scene, t3.camera);
  }

  function lib3amRenderCanvasFallback(canvas) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Đang khởi tạo cảnh 3D Three.js...', canvas.width / 2, canvas.height / 2);
  }

  function lib3amStartLevel(levelNum) {
    if (levelNum > LIB3AM_MAX_IMPLEMENTED) {
      host.toast('Cấp ' + levelNum + ' chưa mở. Nhắn "tiếp" để thêm cấp kế tiếp!', 'info');
      return;
    }
    lib3amStopEngine('PLAYING');
    lib3am.activeLevel = levelNum;
    lib3am.world = lib3amCreateWorld(levelNum);
    lib3amAudio.ensure();
    lib3amAudio.startWind();
    host.render();
  }

  function lib3amScheduleNextTick(tickFn) {
    if (lib3am.phase !== 'PLAYING') return;
    if (lib3am.isSoftwareGl && lib3am.three && lib3am.three.renderer) {
      try {
        var gl = lib3am.three.renderer.getContext();
        if (gl && typeof gl.fenceSync === 'function') {
          var sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          var poll = function () {
            if (lib3am.phase !== 'PLAYING') {
              try { if (sync) gl.deleteSync(sync); } catch (_e) {}
              return;
            }
            var status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
            if (status === gl.UNSIGNALED) {
              lib3am.paceTimerId = window.setTimeout(poll, 5);
            } else {
              try { if (sync) gl.deleteSync(sync); } catch (_e) {}
              lib3am.paceTimerId = window.setTimeout(function () {
                lib3am.rafId = requestAnimationFrame(tickFn);
              }, 80);
            }
          };
          lib3am.paceTimerId = window.setTimeout(poll, 5);
          return;
        }
      } catch (_e) {}
    }
    lib3am.rafId = requestAnimationFrame(tickFn);
  }

  function lib3amRunLoop() {
    if (lib3am.phase !== 'PLAYING' || !lib3am.world) return;
    var canvas = document.getElementById('lib3am-canvas');
    if (!canvas) {
      lib3amStopEngine();
      return;
    }

    if (!lib3am.listenersBound) {
      lib3am.listenersBound = true;
      lib3am.onKeyDownRef = function (ev) {
        if (lib3am.phase !== 'PLAYING') return;
        var k = ev.code;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(k) !== -1) {
          ev.preventDefault();
        }
        lib3am.keys[k] = true;
        if (k === 'Space') lib3amTriggerVault();
        else if (k === 'KeyE') lib3amToggleHide();
        else if (k === 'KeyF') lib3amToggleFlashlight();
        else if (k === 'KeyC') lib3amCycleCamMode();
        else if (k === 'KeyP' || k === 'Escape') {
          lib3amStopEngine('PAUSED');
          host.render();
        }
      };
      lib3am.onKeyUpRef = function (ev) {
        lib3am.keys[ev.code] = false;
      };
      lib3am.onBlurRef = function () {
        lib3am.keys = {};
        if (lib3am.phase === 'PLAYING') {
          lib3amStopEngine('PAUSED');
          host.render();
        }
      };
      lib3am.onVisRef = function () {
        if (document.hidden && lib3am.phase === 'PLAYING') {
          lib3amStopEngine('PAUSED');
          host.render();
        }
      };
      lib3am.onResizeRef = function () {
        lib3amSyncLandscapeLayout();
      };
      window.addEventListener('keydown', lib3am.onKeyDownRef);
      window.addEventListener('keyup', lib3am.onKeyUpRef);
      window.addEventListener('blur', lib3am.onBlurRef);
      document.addEventListener('visibilitychange', lib3am.onVisRef);
      window.addEventListener('resize', lib3am.onResizeRef);
      window.addEventListener('orientationchange', lib3am.onResizeRef);
    }

    lib3am.lastFrameMs = performance.now();
    var tick = function (now) {
      if (lib3am.phase !== 'PLAYING') return;
      var dt = Math.min(0.05, Math.max(0.001, (now - lib3am.lastFrameMs) / 1000));
      lib3am.lastFrameMs = now;
      lib3amStepWorld(dt, now);
      if (lib3am.phase !== 'PLAYING') return;
      if (lib3am.three) {
        lib3amRender3D(lib3am.three, lib3am.world, dt);
      } else {
        lib3amRenderCanvasFallback(canvas);
      }
      lib3amUpdateHud();
      lib3amScheduleNextTick(tick);
    };
    lib3am.rafId = requestAnimationFrame(tick);
  }

  function mountLibrary3amDom() {
    if (!lib3am.onGlobalResizeRef) {
      lib3am.onGlobalResizeRef = function () {
        if (lib3am.landscape && lib3amIsPortraitViewport() && !document.fullscreenElement) {
          lib3am.rotatePromptNeeded = true;
        }
        lib3amSyncLandscapeLayout();
      };
      window.addEventListener('resize', lib3am.onGlobalResizeRef);
      window.addEventListener('orientationchange', lib3am.onGlobalResizeRef);
      document.addEventListener('fullscreenchange', lib3am.onGlobalResizeRef);
    }
    lib3amSyncLandscapeLayout();
    var canvas = document.getElementById('lib3am-canvas');
    if (canvas && lib3am.world) {
      if (!lib3am.three && window.__THREE__) {
        lib3am.three = lib3amInitThreeScene(canvas, lib3am.world);
      }
      if (lib3am.three) {
        lib3amRender3D(lib3am.three, lib3am.world, 0.016);
      } else {
        lib3amRenderCanvasFallback(canvas);
      }
      lib3amUpdateHud();

      canvas.onpointerdown = function (ev) {
        if (lib3am.phase !== 'PLAYING') return;
        lib3am.orbitDrag.active = true;
        lib3am.orbitDrag.pointerId = ev.pointerId;
        lib3am.orbitDrag.lastX = ev.clientX;
        lib3am.orbitDrag.lastY = ev.clientY;
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(ev.pointerId); } catch (_e) {}
        }
      };
      canvas.onpointermove = function (ev) {
        if (!lib3am.orbitDrag.active || ev.pointerId !== lib3am.orbitDrag.pointerId) return;
        var sx = ev.clientX - lib3am.orbitDrag.lastX;
        var sy = ev.clientY - lib3am.orbitDrag.lastY;
        lib3am.orbitDrag.lastX = ev.clientX;
        lib3am.orbitDrag.lastY = ev.clientY;
        var rotated = Boolean(lib3am.landscape && lib3amIsPortraitViewport());
        var dx = rotated ? sy : sx;
        var dy = rotated ? -sx : sy;
        if (lib3am.camMode === 'chase' && lib3am.world) {
          lib3am.camYawOffset = -Math.PI / 2 - lib3am.world.player.angle;
          lib3am.camMode = 'face34';
          var camBtn = document.getElementById('lib3am-btn-cam');
          if (camBtn) camBtn.textContent = 'Góc: Thấy mặt';
        }
        lib3am.camYawOffset -= dx * 0.008;
        lib3am.camPitch = Math.max(0.05, Math.min(0.95, lib3am.camPitch + dy * 0.005));
      };
      var endOrbit = function () {
        lib3am.orbitDrag.active = false;
        lib3am.orbitDrag.pointerId = null;
      };
      canvas.onpointerup = endOrbit;
      canvas.onpointercancel = endOrbit;
    }

    var joyBase = document.getElementById('lib3am-joystick');
    var joyKnob = document.getElementById('lib3am-joystick-knob');
    if (joyBase && joyKnob) {
      var updateJoy = function (clientX, clientY) {
        var rect = joyBase.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var maxR = Math.max(18, Math.min(rect.width, rect.height) * 0.36);
        var sx = clientX - cx;
        var sy = clientY - cy;
        var rotated = Boolean(lib3am.landscape && lib3amIsPortraitViewport());
        // Stage rotated +90deg clockwise on portrait screens:
        // local +X = screen +Y (sy), local +Y = screen -X (-sx)
        var vx = rotated ? sy : sx;
        var vy = rotated ? -sx : sy;
        var dist = Math.hypot(vx, vy);
        var clamped = Math.min(maxR, dist);
        var ang = Math.atan2(vy, vx);
        var kx = dist > 0 ? Math.cos(ang) * clamped : 0;
        var ky = dist > 0 ? Math.sin(ang) * clamped : 0;
        joyKnob.style.transform = 'translate3d(' + kx.toFixed(1) + 'px,' + ky.toFixed(1) + 'px,0)';
        lib3am.joy.dx = dist > 0 ? Math.cos(ang) : 0;
        lib3am.joy.dy = dist > 0 ? Math.sin(ang) : 0;
        lib3am.joy.mag = maxR > 0 ? clamped / maxR : 0;
      };
      var resetJoy = function () {
        lib3am.joy = { active: false, pointerId: null, dx: 0, dy: 0, mag: 0 };
        joyKnob.style.transform = 'translate3d(0,0,0)';
      };
      joyBase.onpointerdown = function (ev) {
        ev.preventDefault();
        lib3amAudio.ensure();
        lib3am.joy.active = true;
        lib3am.joy.pointerId = ev.pointerId;
        if (joyBase.setPointerCapture) {
          try { joyBase.setPointerCapture(ev.pointerId); } catch (_e) {}
        }
        updateJoy(ev.clientX, ev.clientY);
      };
      joyBase.onpointermove = function (ev) {
        if (!lib3am.joy.active || ev.pointerId !== lib3am.joy.pointerId) return;
        updateJoy(ev.clientX, ev.clientY);
      };
      joyBase.onpointerup = resetJoy;
      joyBase.onpointercancel = resetJoy;
    }

    if (lib3am.phase === 'PLAYING') {
      lib3amRunLoop();
    }
  }

  function renderRotateNoticeHtml() {
    var show = lib3amShouldShowRotateNotice();
    return (
      '<div id="lib3am-rotate-notice" class="lib3am-rotate-notice' + (show ? ' is-visible' : '') + '" role="status" aria-live="polite"' + (show ? '' : ' hidden') + '>' +
      '<svg class="lib3am-rotate-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="7" y="2" width="10" height="16" rx="2"/>' +
      '<path d="M12 14h.01"/>' +
      '<path d="M2 12a10 10 0 0 0 10 10l-1.5-1.5"/>' +
      '<path d="M22 12a10 10 0 0 0-3-7.1l-1.5 1.5"/>' +
      '</svg>' +
      '<span class="lib3am-rotate-text">Máy không hỗ trợ tự xoay — hãy xoay ngang điện thoại để chơi.</span>' +
      '<button type="button" class="btn btn-sm lib3am-rotate-dismiss" data-lib3am-action="dismiss-rotate">Đã hiểu</button>' +
      '</div>'
    );
  }

  function renderLibrary3amStageHtml() {
    var prefs = lib3am.prefs;
    var prog = lib3am.progress;
    var esc = host.escapeHtml;
    var landCls = lib3am.landscape ? (' is-landscape' + (lib3amIsPortraitViewport() ? ' is-portrait-rotated' : '')) : '';
    var rotateNoticeHtml = renderRotateNoticeHtml();
    var backHead =
      '<div class="game-head-row">' +
      '<div class="game-head-left">' +
      '<button type="button" class="btn btn-sm btn-ghost game-back-btn" data-game-back="1">← Quay lại</button>' +
      '<div class="min-w-0"><h3 class="section-title-lg no-margin truncate">🕯️ Thư Viện Lúc 3 Giờ</h3>' +
      '<div class="meta-line truncate">Chế độ 3D ngang · Thấy mặt, thân, chân &amp; vượt rào</div></div>' +
      '</div></div>';

    if (lib3am.phase === 'WARNING') {
      return (
        '<div class="card game-stage-card lib3am-stage' + landCls + '">' +
        backHead +
        rotateNoticeHtml +
        '<div class="lib3am-overlay">' +
        '<div class="row-between" style="margin-bottom:8px;">' +
        '<strong>🕯️ Thư Viện Lúc 3 Giờ (3D)</strong>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-lib3am-action="exit">Thoát</button>' +
        '</div>' +
        '<div class="lib3am-warning-box">' +
        '<strong>Cảnh báo nội dung &amp; An toàn trải nghiệm</strong><br />' +
        'Trò chơi 3D có <strong>âm thanh lớn bất ngờ</strong> (tiếng động, nhịp tim, jumpscare) và <strong>hiệu ứng ánh sáng nhấp nháy</strong> (giới hạn an toàn tối đa 3 lần/giây).' +
        '</div>' +
        '<div class="lib3am-toggle-list">' +
        '<div class="lib3am-toggle-row">' +
        '<div><strong>Âm thanh lớn</strong><div class="meta-line">' + (prefs.allowLoudAudio ? 'Bật âm lượng đầy đủ' : 'Đã tắt · chỉ giữ âm nhẹ') + '</div></div>' +
        '<button type="button" class="btn btn-sm' + (prefs.allowLoudAudio ? ' btn-primary' : '') + '" data-lib3am-action="toggle-loud">' + (prefs.allowLoudAudio ? 'Đang bật' : 'Đã tắt') + '</button>' +
        '</div>' +
        '<div class="lib3am-toggle-row">' +
        '<div><strong>Ánh sáng nhấp nháy</strong><div class="meta-line">' + (prefs.allowFlashing ? 'Bật (≤ 3 lần/giây)' : 'Đã tắt hoàn toàn') + '</div></div>' +
        '<button type="button" class="btn btn-sm' + (prefs.allowFlashing ? ' btn-primary' : '') + '" data-lib3am-action="toggle-flash-fx">' + (prefs.allowFlashing ? 'Đang bật' : 'Đã tắt') + '</button>' +
        '</div></div>' +
        '<div class="row-between">' +
        '<span class="meta-line">Cấp đã mở: <strong>Cấp ' + prog.unlockedLevel + '</strong></span>' +
        '<button type="button" class="btn btn-primary" data-lib3am-action="accept-warning">Tiếp tục</button>' +
        '</div></div></div>'
      );
    }

    if (lib3am.phase === 'LEVEL_SELECT') {
      return (
        '<div class="card game-stage-card lib3am-stage' + landCls + '">' +
        backHead +
        rotateNoticeHtml +
        '<div class="lib3am-overlay">' +
        '<div class="game-controls-row">' +
        '<button type="button" class="btn btn-sm" data-lib3am-action="show-warning">Cảnh báo &amp; Cài đặt</button>' +
        '<span class="meta-line">Phòng đọc nhỏ 3D</span>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-lib3am-action="exit">Thoát</button>' +
        '</div>' +
        '<div class="lib3am-level-grid">' +
        LIB3AM_LEVEL_DEFS.map(function (lv) {
          var canPlay = lv.implemented;
          var statusTxt = !lv.implemented ? 'Sắp mở' : 'Sẵn sàng · Góc nhìn thứ ba';
          return (
            '<div class="lib3am-level-card ' + (canPlay ? 'is-unlocked' : 'is-locked') + '">' +
            '<div class="min-w-0">' +
            '<strong>' + esc(lv.title) + '</strong>' +
            '<div class="meta-line">' + esc(lv.desc) + '</div>' +
            '<div class="meta-line" style="margin-top:4px;">' + esc(statusTxt) + '</div>' +
            '</div>' +
            (canPlay
              ? '<button type="button" class="btn btn-primary btn-sm shrink-0" data-lib3am-start="' + lv.level + '">Vào phòng</button>'
              : '<button type="button" class="btn btn-sm shrink-0" disabled>Khóa</button>') +
            '</div>'
          );
        }).join('') +
        '</div></div></div>'
      );
    }

    var w = lib3am.world || lib3amCreateWorld(lib3am.activeLevel || 1);
    var modalHtml = '';
    if (lib3am.phase === 'PAUSED') {
      modalHtml =
        '<div class="lib3am-overlay lib3am-overlay--modal">' +
        '<h4 class="section-title-lg no-margin">Đã tạm dừng · Phòng nhỏ 3D</h4>' +
        '<p class="page-sub no-margin">Âm thanh đã dừng. Chọn Tiếp tục để khám phá tiếp hoặc Thoát để quay về menu.</p>' +
        '<div class="row center">' +
        '<button type="button" class="btn btn-primary btn-sm" data-lib3am-action="resume">Tiếp tục</button>' +
        '<button type="button" class="btn btn-sm" data-lib3am-action="restart">Đặt lại phòng</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-lib3am-action="exit">Thoát</button>' +
        '</div></div>';
    }

    var camLabel = lib3am.camMode === 'face34' ? 'Góc: Thấy mặt' : 'Góc: Sau lưng';

    return (
      '<div class="card game-stage-card lib3am-stage' + landCls + '">' +
      backHead +
      '<div class="lib3am-hud">' +
      '<div class="lib3am-hud-stats">' +
      '<strong>Phòng đọc nhỏ 3D</strong>' +
      '<span class="lib3am-hud-sep">·</span><span id="lib3am-hud-battery">Pin: ' + Math.ceil(w.player.battery) + '%</span>' +
      '<span class="lib3am-hud-sep">·</span><span id="lib3am-hud-stamina">Thể lực: ' + Math.round(w.player.stamina) + '%</span>' +
      '</div>' +
      '<div class="row">' +
      '<button type="button" id="lib3am-btn-cam" class="btn btn-sm" data-lib3am-action="cam-mode">' + camLabel + '</button>' +
      '<button type="button" id="lib3am-btn-landscape" class="btn btn-sm" data-lib3am-action="toggle-landscape">' + (lib3am.landscape ? 'Thu nhỏ' : '⛶ Ngang') + '</button>' +
      '<button type="button" class="btn btn-sm" data-lib3am-action="pause">Tạm dừng</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-lib3am-action="exit">Thoát</button>' +
      '</div></div>' +
      rotateNoticeHtml +
      '<div class="lib3am-play-shell">' +
      '<div class="lib3am-viewport">' +
      '<canvas id="lib3am-canvas" class="lib3am-canvas" width="' + w.viewW + '" height="' + w.viewH + '"></canvas>' +
      '<div id="lib3am-banner-hint" class="lib3am-banner-hint" style="display:none;"></div>' +
      modalHtml +
      '</div>' +
      '<div class="lib3am-touch-controls">' +
      '<div id="lib3am-joystick" class="lib3am-joystick-base" aria-label="Joystick di chuyển">' +
      '<span class="lib3am-joy-arrow is-up" aria-hidden="true"></span>' +
      '<span class="lib3am-joy-arrow is-down" aria-hidden="true"></span>' +
      '<span class="lib3am-joy-arrow is-left" aria-hidden="true"></span>' +
      '<span class="lib3am-joy-arrow is-right" aria-hidden="true"></span>' +
      '<div id="lib3am-joystick-knob" class="lib3am-joystick-knob"></div>' +
      '</div>' +
      '<div class="lib3am-touch-actions">' +
      '<button type="button" id="lib3am-btn-sprint" class="lib3am-touch-btn" data-lib3am-action="sprint" aria-label="Chạy">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' +
      '<span class="lib3am-btn-lbl">Chạy</span></button>' +
      '<button type="button" id="lib3am-btn-vault" class="lib3am-touch-btn" data-lib3am-action="vault" aria-label="Nhảy">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V6"/><path d="M6 12l6-6 6 6"/><path d="M5 20h14"/></svg>' +
      '<span class="lib3am-btn-lbl">Nhảy</span></button>' +
      '<button type="button" id="lib3am-btn-hide" class="lib3am-touch-btn" data-lib3am-action="hide" aria-label="Trốn">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' +
      '<span class="lib3am-btn-lbl">Trốn</span></button>' +
      '<button type="button" id="lib3am-btn-flash" class="lib3am-touch-btn" data-lib3am-action="flash" aria-label="Đèn">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' +
      '<span class="lib3am-btn-lbl">Đèn</span></button>' +
      '</div></div>' +
      '<div class="lib3am-key-hint">WASD / Mũi tên di chuyển · Shift chạy · Space nhảy · Kéo chuột xoay góc nhìn · E trốn · F đèn · C đổi góc</div>' +
      '</div></div>'
    );
  }

  function handleAction(lAct) {
    if (lAct === 'toggle-loud') {
      lib3am.prefs.allowLoudAudio = !lib3am.prefs.allowLoudAudio;
      saveLib3amPrefs(lib3am.prefs);
      host.render();
    } else if (lAct === 'toggle-flash-fx') {
      lib3am.prefs.allowFlashing = !lib3am.prefs.allowFlashing;
      saveLib3amPrefs(lib3am.prefs);
      host.render();
    } else if (lAct === 'toggle-landscape') {
      lib3amToggleLandscape();
    } else if (lAct === 'accept-warning') {
      lib3amAudio.ensure();
      lib3am.phase = 'LEVEL_SELECT';
      host.render();
    } else if (lAct === 'show-warning') {
      lib3am.phase = 'WARNING';
      host.render();
    } else if (lAct === 'pause') {
      if (lib3am.phase === 'PLAYING') {
        lib3amStopEngine('PAUSED');
        host.render();
      }
    } else if (lAct === 'resume') {
      if (lib3am.phase === 'PAUSED' && lib3am.world) {
        lib3am.phase = 'PLAYING';
        lib3amAudio.ensure();
        lib3amAudio.startWind();
        host.render();
      }
    } else if (lAct === 'restart') {
      lib3amStartLevel(lib3am.activeLevel || 1);
    } else if (lAct === 'exit') {
      lib3amStopEngine('LEVEL_SELECT');
      lib3am.landscape = false;
      lib3am.rotatePromptNeeded = false;
      lib3am.rotatePromptDismissed = false;
      lib3amExitFullscreenSafe();
      host.setMobilePlaying(false);
      host.render();
    } else if (lAct === 'dismiss-rotate') {
      lib3am.rotatePromptDismissed = true;
      lib3amSyncRotateNoticeDom();
    } else if (lAct === 'hide') {
      lib3amToggleHide();
    } else if (lAct === 'flash') {
      lib3amToggleFlashlight();
    } else if (lAct === 'vault') {
      lib3amTriggerVault();
    } else if (lAct === 'sprint') {
      lib3amToggleSprint();
    } else if (lAct === 'cam-mode') {
      lib3amCycleCamMode();
    }
  }

  window.SublimeLib3am = {
    setHost: function (h) {
      if (h) host = Object.assign(host, h);
    },
    renderStageHtml: renderLibrary3amStageHtml,
    mountDom: mountLibrary3amDom,
    stopEngine: lib3amStopEngine,
    enterLandscape: lib3amEnterLandscapeOnStage,
    startLevel: function (levelNum) {
      lib3am.landscape = true;
      lib3amStartLevel(levelNum);
      lib3amEnterLandscapeOnStage();
    },
    handleAction: handleAction
  };

  window.addEventListener('sublime:three-ready', function () {
    if (lib3am.phase === 'PLAYING' && !lib3am.three) {
      var canvas = document.getElementById('lib3am-canvas');
      if (canvas && lib3am.world && window.__THREE__) {
        lib3am.three = lib3amInitThreeScene(canvas, lib3am.world);
      }
    }
  });
})();
