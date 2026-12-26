(function () {
  'use strict';

  var LIB3AM_PREFS_KEY = 'sublime_lib3am_prefs_v1';
  var LIB3AM_PROGRESS_KEY = 'sublime_lib3am_progress_v1';
  var LIB3AM_MAX_IMPLEMENTED = 2;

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

  var LIB3AM_MAP_L1 = [
    '####################',
    '#1..RB..C..B.R.2..T#',
    '#.##.B..R..B.##.##.#',
    '#.R..H..G..H..R....#',
    '#.BBBB..R.BBBB..B..#',
    '#T..RB....B.R..C...#',
    '#.##..R.3...##.##.R#',
    '#.R..BBB.BB.R..B..4#',
    '#.C..B.R..B.H..B.R.#',
    '#...RB.K..B..R.B...#',
    '#.BB..R.B..R.BB..C.#',
    '#T.R.H..B....R.....#',
    '#P..R...R......B..5#',
    '#########E##########'
  ];

  var LIB3AM_MAP_L2 = [
    '####################',
    '#1.RB...T.R..B..R.2#',
    '#.#.B.BB.B.B.B.##..#',
    '#.RH....G.R..H..C..#',
    '#.BBBB.BBBBB.BBBB.R#',
    '#C.R.B..R....B....3#',
    '#.##.B.BBBBB.B.##..#',
    '#.R4...R.K..R..B...#',
    '#.BBBBB..BB.BB.B.H.#',
    '#...RB.R.T..RB..R..#',
    '#.C..B.BBBB..B..##.#',
    '#.RH....R.B..R...5.#',
    '#P...R....B.R..C...#',
    '#########E##########'
  ];

  var LIB3AM_LEVEL_DEFS = [
    {
      level: 1,
      title: 'Cấp 1 · Hành lang Tầng Một',
      desc: 'Tối vừa phải, 3 viên pin dự phòng, nhiều rào cản để nhảy vượt, Người Gác Sách đi tuần chậm.',
      timeLimit: 165,
      darknessAlpha: 0.87,
      flashRange: 230,
      flashCone: 0.56,
      batteryDrain: 0.9,
      watcherPatrolSpeed: 74,
      watcherInvestigateSpeed: 102,
      watcherChaseSpeed: 130,
      hearingMult: 1,
      watcherVisionOn: 208,
      watcherVisionOff: 132,
      map: LIB3AM_MAP_L1,
      waypoints: [
        { col: 8, row: 3 },
        { col: 17, row: 3 },
        { col: 17, row: 11 },
        { col: 9, row: 11 },
        { col: 3, row: 11 },
        { col: 3, row: 5 }
      ],
      implemented: true
    },
    {
      level: 2,
      title: 'Cấp 2 · Kho Lưu Trữ Cấm',
      desc: 'Không gian tối hơn (pin còn 2 viên), rào chắn dày đặc, Người Gác Sách nghe xa và đuổi nhanh hơn.',
      timeLimit: 150,
      darknessAlpha: 0.93,
      flashRange: 205,
      flashCone: 0.49,
      batteryDrain: 1.2,
      watcherPatrolSpeed: 88,
      watcherInvestigateSpeed: 116,
      watcherChaseSpeed: 144,
      hearingMult: 1.35,
      watcherVisionOn: 235,
      watcherVisionOff: 145,
      map: LIB3AM_MAP_L2,
      waypoints: [
        { col: 8, row: 3 },
        { col: 17, row: 3 },
        { col: 17, row: 7 },
        { col: 9, row: 7 },
        { col: 3, row: 7 },
        { col: 6, row: 11 },
        { col: 17, row: 11 },
        { col: 1, row: 7 }
      ],
      implemented: true
    },
    {
      level: 3,
      title: 'Cấp 3 · Hành Lang Gió Hú',
      desc: 'Người Gác Sách di chuyển nhanh và đổi lộ trình tuần tra.',
      implemented: false
    },
    {
      level: 4,
      title: 'Cấp 4 · Tầng Hầm Mất Dấu',
      desc: 'Bóng tối dày đặc, pin cạn nhanh, truy đuổi quyết liệt.',
      implemented: false
    },
    {
      level: 5,
      title: 'Cấp 5 · Ảo Ảnh Lúc 3 Giờ',
      desc: 'Đèn chập chờn, manh mối giả và kệ sách đổi vị trí.',
      implemented: false
    }
  ];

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
    camYawOffset: 2.62,
    camPitch: 0.28,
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

  function lib3amBuildBgCache(world) {
    var cnv = document.createElement('canvas');
    cnv.width = world.width;
    cnv.height = world.height;
    var g = cnv.getContext('2d');
    var tile = world.tile;

    g.fillStyle = '#1c140e';
    g.fillRect(0, 0, world.width, world.height);
    var plankH = 12;
    var plankW = 48;
    for (var py = 0; py < world.height; py += plankH) {
      var rowIdx = Math.floor(py / plankH);
      var xOff = (rowIdx % 2) * (plankW / 2);
      for (var px = -plankW; px < world.width + plankW; px += plankW) {
        var shade = ((rowIdx * 7 + Math.floor(px / plankW) * 13) & 3);
        g.fillStyle = shade === 0 ? '#241a12' : shade === 1 ? '#1e150f' : shade === 2 ? '#291d14' : '#211811';
        g.fillRect(px + xOff, py, plankW - 1, plankH - 1);
      }
    }

    [3, 7, 11].forEach(function (cr) {
      var cy = cr * tile + 9;
      var ch = tile - 18;
      g.fillStyle = 'rgba(88, 22, 28, 0.58)';
      g.fillRect(tile, cy, world.width - tile * 2, ch);
      g.strokeStyle = 'rgba(217, 160, 72, 0.32)';
      g.lineWidth = 1.4;
      g.strokeRect(tile + 2, cy + 2, world.width - tile * 2 - 4, ch - 4);
    });

    var bookColors = ['#7f1d1d', '#14532d', '#1e3a8a', '#78350f', '#581c87', '#92400e', '#334155'];
    for (var r = 0; r < world.rows; r++) {
      for (var c = 0; c < world.cols; c++) {
        var cell = world.grid[r][c];
        var x = c * tile;
        var y = r * tile;
        if (cell === '#') {
          g.fillStyle = '#1d2330';
          g.fillRect(x, y, tile, tile);
          g.strokeStyle = '#090b10';
          g.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
        } else if (cell === 'B') {
          g.fillStyle = '#3b2213';
          g.fillRect(x + 2, y + 2, tile - 4, tile - 4);
          [y + 7, y + 26].forEach(function (sy, rowBand) {
            g.fillStyle = '#1d1008';
            g.fillRect(x + 5, sy, tile - 10, 14);
            for (var bx = 0; bx < 6; bx++) {
              g.fillStyle = bookColors[(r * 5 + c * 3 + bx + rowBand * 2) % bookColors.length];
              g.fillRect(x + 6 + bx * 6, sy + 1, 5, 12);
            }
          });
        } else if (cell === 'R') {
          g.fillStyle = '#92400e';
          g.fillRect(x + 6, y + 18, tile - 12, 12);
          g.strokeStyle = '#fbbf24';
          g.lineWidth = 1.5;
          g.strokeRect(x + 6, y + 18, tile - 12, 12);
        }
      }
    }

    for (var hi = 0; hi < world.hideSpots.length; hi++) {
      var hs = world.hideSpots[hi];
      if (hs.kind === 'closet') {
        g.fillStyle = '#382419';
        g.fillRect(hs.x - 15, hs.y - 15, 30, 30);
        g.strokeStyle = '#7c583c';
        g.lineWidth = 1.6;
        g.strokeRect(hs.x - 15, hs.y - 15, 30, 30);
      }
    }
    return cnv;
  }

  function lib3amCreateWorld(levelNum) {
    var def = LIB3AM_LEVEL_DEFS.find(function (d) { return d.level === levelNum; }) || LIB3AM_LEVEL_DEFS[0];
    var tile = 48;
    var levelMap = def.map || LIB3AM_MAP_L1;
    var rows = levelMap.length;
    var cols = levelMap[0].length;
    var grid = [];
    var pages = [];
    var batteries = [];
    var hideSpots = [];
    var hurdles = [];
    var keyItem = null;
    var exitDoor = { col: 9, row: 13, x: 9.5 * tile, y: 13.5 * tile };
    var playerStart = { x: 1.5 * tile, y: 12.5 * tile };
    var watcherStart = { x: 8.5 * tile, y: 3.5 * tile };

    for (var r = 0; r < rows; r++) {
      var line = levelMap[r];
      var rowArr = [];
      for (var c = 0; c < cols; c++) {
        var ch = line.charAt(c);
        var cx = (c + 0.5) * tile;
        var cy = (r + 0.5) * tile;
        if (ch === '#' || ch === 'B') {
          rowArr.push(ch);
        } else if (ch === 'R') {
          rowArr.push('R');
          hurdles.push({
            id: 'hur-' + r + '-' + c,
            col: c,
            row: r,
            x: cx,
            y: cy,
            kind: (r * 3 + c) % 3,
            horizontal: line.charAt(Math.max(0, c - 1)) === '#' || line.charAt(Math.min(cols - 1, c + 1)) === '#' || line.charAt(Math.max(0, c - 1)) === 'B' || line.charAt(Math.min(cols - 1, c + 1)) === 'B'
          });
        } else if (ch === 'E') {
          rowArr.push('E');
          exitDoor = { col: c, row: r, x: cx, y: cy };
        } else {
          rowArr.push('.');
          if (ch === 'P') playerStart = { x: cx, y: cy };
          else if (ch === 'G') watcherStart = { x: cx, y: cy };
          else if (ch === 'C' || ch === 'H') {
            hideSpots.push({
              id: 'hs-' + r + '-' + c,
              kind: ch === 'C' ? 'closet' : 'shelf',
              col: c,
              row: r,
              x: cx,
              y: cy
            });
          } else if (ch >= '1' && ch <= '5') {
            pages.push({ id: 'pg-' + ch, num: Number(ch), x: cx, y: cy, collected: false });
          } else if (ch === 'K') {
            keyItem = { x: cx, y: cy, collected: false };
          } else if (ch === 'T') {
            batteries.push({ id: 'bat-' + r + '-' + c, x: cx, y: cy, collected: false });
          }
        }
      }
      grid.push(rowArr);
    }

    var patrolWaypoints = def.waypoints || [
      { col: 8, row: 3 },
      { col: 17, row: 3 },
      { col: 17, row: 11 },
      { col: 9, row: 11 },
      { col: 3, row: 11 },
      { col: 3, row: 5 }
    ];

    var dust = [];
    for (var di = 0; di < 48; di++) {
      dust.push({
        x: Math.random() * cols * tile,
        y: Math.random() * rows * tile,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.5) * 6,
        size: 0.9 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2
      });
    }

    var ghosts = [
      { x: 14.5 * tile, y: 1.5 * tile, vx: -22, vy: 10, phase: 0.4 },
      { x: 4.5 * tile, y: 7.5 * tile, vx: 20, vy: -12, phase: 2.1 },
      { x: 16.5 * tile, y: 10.5 * tile, vx: -18, vy: -14, phase: 4.0 },
      { x: 9.5 * tile, y: 11.5 * tile, vx: 24, vy: 9, phase: 5.2 }
    ];

    lib3am.camYawOffset = 2.62;
    lib3am.camPitch = 0.28;

    var worldObj = {
      def: def,
      tile: tile,
      cellMeters: 3.0,
      cols: cols,
      rows: rows,
      width: cols * tile,
      height: rows * tile,
      viewW: 960,
      viewH: 540,
      camX: 0,
      camY: 130,
      camZoom: 1.24,
      grid: grid,
      pages: pages,
      keyItem: keyItem,
      batteries: batteries,
      hideSpots: hideSpots,
      hurdles: hurdles,
      exitDoor: exitDoor,
      dust: dust,
      ghosts: ghosts,
      footprints: [],
      shadowParticles: [],
      nightmareHunt: false,
      exitSealed: false,
      player: {
        x: playerStart.x,
        y: playerStart.y,
        radius: 13,
        angle: -Math.PI / 2,
        flashOn: true,
        battery: 100,
        stamina: 100,
        sprintToggle: false,
        jumpY: 0,
        jumpVy: 0,
        vaultBoostTimer: 0,
        hurdlesVaulted: 0,
        hidden: false,
        hideSpot: null,
        hideWasSeen: false,
        pagesCollected: 0,
        hasKey: false,
        sprinting: false,
        walkPhase: 0,
        stepAcc: 0
      },
      watcher: {
        x: watcherStart.x,
        y: watcherStart.y,
        radius: 14,
        angle: 0,
        mode: 'PATROL',
        patrolIdx: 0,
        waypoints: patrolWaypoints,
        targetPos: null,
        investigateTimer: 0,
        lostSightTimer: 0,
        walkPhase: 0,
        stepAcc: 0
      },
      ripples: [],
      timeLeft: def.timeLimit,
      elapsed: 0,
      heartbeatAcc: 0,
      ambientCreakAcc: 10,
      whisperAcc: 13,
      lastFlashToggleMs: 0,
      flashTintOn: false,
      scareOverlayMs: 0,
      rareScareUsed: false,
      hintText: 'Tìm 5 trang sách & Chìa khóa! Bấm Vượt rào để nhảy qua vật cản, Chạy để tăng tốc.',
      hintTimer: 5.8,
      endReason: ''
    };
    lib3am.bgCanvas = lib3amBuildBgCache(worldObj);
    return worldObj;
  }

  function lib3amIsBlocked(world, col, row, ignoreHurdles, jumpY) {
    if (row < 0 || row >= world.rows || col < 0 || col >= world.cols) return true;
    var t = world.grid[row][col];
    if (t === '#' || t === 'B') return true;
    if (t === 'R') {
      if (ignoreHurdles) return false;
      return (jumpY || 0) < 0.48;
    }
    if (t === 'E') {
      if (world.exitSealed) return true;
      return !(world.player.pagesCollected >= 5 && world.player.hasKey);
    }
    return false;
  }

  function lib3amMoveCircle(world, ent, dx, dy, ignoreHurdles) {
    var tile = world.tile;
    var r = ent.radius;
    var jy = ent.jumpY || 0;
    var resolve = function (nx, ny) {
      var minC = Math.max(0, Math.floor((nx - r) / tile));
      var maxC = Math.min(world.cols - 1, Math.floor((nx + r) / tile));
      var minR = Math.max(0, Math.floor((ny - r) / tile));
      var maxR = Math.min(world.rows - 1, Math.floor((ny + r) / tile));
      for (var rr = minR; rr <= maxR; rr++) {
        for (var cc = minC; cc <= maxC; cc++) {
          if (lib3amIsBlocked(world, cc, rr, ignoreHurdles, jy)) return true;
        }
      }
      return false;
    };
    if (dx !== 0 && !resolve(ent.x + dx, ent.y)) ent.x += dx;
    if (dy !== 0 && !resolve(ent.x, ent.y + dy)) ent.y += dy;
  }

  function lib3amPushOutOfHurdle(world, p) {
    var tile = world.tile;
    var c = Math.max(0, Math.min(world.cols - 1, Math.floor(p.x / tile)));
    var r = Math.max(0, Math.min(world.rows - 1, Math.floor(p.y / tile)));
    if (world.grid[r][c] !== 'R') return;
    var step = tile * 0.65;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var i = 0; i < dirs.length; i++) {
      var nx = p.x + dirs[i][0] * step;
      var ny = p.y + dirs[i][1] * step;
      var nc = Math.floor(nx / tile);
      var nr = Math.floor(ny / tile);
      if (nr >= 0 && nr < world.rows && nc >= 0 && nc < world.cols && world.grid[nr][nc] !== '#' && world.grid[nr][nc] !== 'B' && world.grid[nr][nc] !== 'R') {
        p.x = nx;
        p.y = ny;
        return;
      }
    }
  }

  function lib3amHasLos(world, x1, y1, x2, y2) {
    var dist = Math.hypot(x2 - x1, y2 - y1);
    var steps = Math.max(1, Math.ceil(dist / 9));
    var tile = world.tile;
    for (var i = 1; i < steps; i++) {
      var t = i / steps;
      var px = x1 + (x2 - x1) * t;
      var py = y1 + (y2 - y1) * t;
      var c = Math.floor(px / tile);
      var r = Math.floor(py / tile);
      if (r < 0 || r >= world.rows || c < 0 || c >= world.cols) return false;
      var cell = world.grid[r][c];
      if (cell === '#' || cell === 'B') return false;
    }
    return true;
  }

  function lib3amFindGridStep(world, fromX, fromY, toX, toY, ignoreHurdles) {
    var tile = world.tile;
    var sc = Math.max(0, Math.min(world.cols - 1, Math.floor(fromX / tile)));
    var sr = Math.max(0, Math.min(world.rows - 1, Math.floor(fromY / tile)));
    var tc = Math.max(0, Math.min(world.cols - 1, Math.floor(toX / tile)));
    var tr = Math.max(0, Math.min(world.rows - 1, Math.floor(toY / tile)));
    if (sc === tc && sr === tr) return { x: toX, y: toY };

    var queue = [{ c: sc, r: sr }];
    var visited = {};
    var parent = {};
    visited[sc + ',' + sr] = true;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var found = false;

    for (var qi = 0; qi < queue.length; qi++) {
      var cur = queue[qi];
      if (cur.c === tc && cur.r === tr) { found = true; break; }
      for (var di = 0; di < dirs.length; di++) {
        var nc = cur.c + dirs[di][0];
        var nr = cur.r + dirs[di][1];
        var key = nc + ',' + nr;
        if (visited[key] || lib3amIsBlocked(world, nc, nr, ignoreHurdles, 0)) continue;
        visited[key] = true;
        parent[key] = cur;
        queue.push({ c: nc, r: nr });
      }
    }
    if (!found) return { x: toX, y: toY };
    var step = { c: tc, r: tr };
    while (parent[step.c + ',' + step.r]) {
      var p = parent[step.c + ',' + step.r];
      if (p.c === sc && p.r === sr) break;
      step = p;
    }
    return { x: (step.c + 0.5) * tile, y: (step.r + 0.5) * tile };
  }

  function lib3amEmitNoise(world, x, y, radius, alertWatcher) {
    world.ripples.push({ x: x, y: y, r: 6, maxR: radius, alpha: 0.65 });
    if (alertWatcher) {
      var w = world.watcher;
      var dist = Math.hypot(w.x - x, w.y - y);
      if (dist <= radius && w.mode !== 'CHASE') {
        w.mode = 'INVESTIGATE';
        w.targetPos = { x: x, y: y };
        w.investigateTimer = 5.4;
      }
    }
  }

  function lib3amGetNearestHideSpot(world) {
    var p = world.player;
    var best = null;
    var bestDist = 52;
    for (var i = 0; i < world.hideSpots.length; i++) {
      var hs = world.hideSpots[i];
      var d = Math.hypot(hs.x - p.x, hs.y - p.y);
      if (d <= bestDist) { bestDist = d; best = hs; }
    }
    return best;
  }

  function lib3amGetNearestHurdle(world) {
    var p = world.player;
    var best = null;
    var bestDist = 72;
    for (var i = 0; i < world.hurdles.length; i++) {
      var hr = world.hurdles[i];
      var d = Math.hypot(hr.x - p.x, hr.y - p.y);
      if (d <= bestDist) { bestDist = d; best = hr; }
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
    if (p.jumpY <= 0.05) {
      p.jumpVy = 6.2;
      p.vaultBoostTimer = 0.44;
      var nearH = lib3amGetNearestHurdle(w);
      if (nearH) {
        p.hurdlesVaulted = (p.hurdlesVaulted || 0) + 1;
        w.hintText = 'Vượt rào! (' + p.hurdlesVaulted + ' lần)';
        w.hintTimer = 1.4;
      }
      lib3amAudio.playFootstep(0, 0.09, false);
      lib3amEmitNoise(w, p.x, p.y, 130, false);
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
    var modes = ['face34', 'chase', 'wide'];
    var idx = modes.indexOf(lib3am.camMode);
    lib3am.camMode = modes[(idx + 1) % modes.length];
    if (lib3am.camMode === 'face34') {
      lib3am.camYawOffset = 2.62;
      lib3am.camPitch = 0.28;
    } else if (lib3am.camMode === 'wide') {
      lib3am.camPitch = 0.68;
    } else {
      lib3am.camPitch = 0.34;
    }
    var btn = document.getElementById('lib3am-btn-cam');
    if (btn) {
      btn.textContent = lib3am.camMode === 'face34' ? 'Góc: Thấy mặt' : (lib3am.camMode === 'chase' ? 'Góc: Sau lưng' : 'Góc: Rộng');
    }
  }

  function lib3amToggleHide() {
    var w = lib3am.world;
    if (!w || lib3am.phase !== 'PLAYING') return;
    var p = w.player;
    if (p.hidden) {
      p.hidden = false;
      p.hideSpot = null;
      p.hideWasSeen = false;
      lib3amAudio.playCreak(0);
      w.hintText = 'Đã rời khỏi chỗ trốn.';
      w.hintTimer = 1.6;
      lib3amSyncTouchBtnState();
      return;
    }
    var nearSpot = lib3amGetNearestHideSpot(w);
    if (!nearSpot) {
      w.hintText = 'Hãy đến sát Tủ gỗ hoặc Kệ sách để trốn!';
      w.hintTimer = 2.0;
      return;
    }
    var distW = Math.hypot(w.watcher.x - p.x, w.watcher.y - p.y);
    var sawEnter = (w.watcher.mode === 'CHASE' && distW < 155 && lib3amHasLos(w, w.watcher.x, w.watcher.y, p.x, p.y));
    p.hidden = true;
    p.hideSpot = nearSpot;
    p.hideWasSeen = sawEnter || w.nightmareHunt;
    p.x = nearSpot.x;
    p.y = nearSpot.y;
    p.jumpY = 0;
    p.jumpVy = 0;
    if (nearSpot.kind === 'closet') lib3amAudio.playCreak(0);
    w.hintText = p.hideWasSeen
      ? 'Ác quỷ đã đánh hơi thấy bạn chui vào!'
      : (nearSpot.kind === 'closet' ? 'Đang trốn trong tủ gỗ. Giữ im lặng!' : 'Đang nấp khuất sau kệ sách.');
    w.hintTimer = 2.6;
    lib3amSyncTouchBtnState();
  }

  function lib3amToggleFlashlight() {
    var w = lib3am.world;
    if (!w || lib3am.phase !== 'PLAYING') return;
    var p = w.player;
    if (!p.flashOn && p.battery <= 0) {
      w.hintText = 'Đèn pin đã hết pin! Hãy tìm pin dự phòng.';
      w.hintTimer = 2.2;
      return;
    }
    p.flashOn = !p.flashOn;
    lib3amAudio.playPickup('battery');
    lib3amEmitNoise(w, p.x, p.y, 110, false);
    lib3amSyncTouchBtnState();
  }

  function lib3amFormatClock(world) {
    var ratio = Math.max(0, Math.min(1, 1 - world.timeLeft / world.def.timeLimit));
    var totalMins = Math.floor(ratio * 150);
    var hh = 3 + Math.floor(totalMins / 60);
    var mm = totalMins % 60;
    return '0' + hh + ':' + (mm < 10 ? '0' + mm : mm) + ' AM';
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
      flashBtn.classList.toggle('is-active', Boolean(w.player.flashOn && w.player.battery > 0));
      var fLbl = flashBtn.querySelector('.lib3am-btn-lbl');
      if (fLbl) fLbl.textContent = 'Đèn (' + Math.ceil(w.player.battery) + '%)';
    }
    if (sprintBtn) {
      var isSprinting = Boolean(w.player.sprintToggle || lib3am.keys['ShiftLeft'] || lib3am.keys['ShiftRight']);
      sprintBtn.classList.toggle('is-active', isSprinting);
      var sLbl = sprintBtn.querySelector('.lib3am-btn-lbl');
      if (sLbl) sLbl.textContent = 'Chạy (' + Math.round(w.player.stamina) + '%)';
    }
    if (vaultBtn) {
      var nearH = lib3amGetNearestHurdle(w);
      vaultBtn.classList.toggle('is-active', w.player.jumpY > 0.05);
      vaultBtn.classList.toggle('is-ready', Boolean(nearH && w.player.jumpY <= 0.05));
    }
  }

  function lib3amUpdateHud() {
    var w = lib3am.world;
    if (!w) return;
    var pagesEl = document.getElementById('lib3am-hud-pages');
    var keyEl = document.getElementById('lib3am-hud-key');
    var batEl = document.getElementById('lib3am-hud-battery');
    var stamEl = document.getElementById('lib3am-hud-stamina');
    var timeEl = document.getElementById('lib3am-hud-time');
    if (pagesEl) {
      pagesEl.textContent = 'Trang: ' + w.player.pagesCollected + '/5';
      pagesEl.className = w.player.pagesCollected >= 5 ? 'lib3am-stat-ok' : '';
    }
    if (keyEl) {
      keyEl.textContent = w.exitSealed ? 'Cửa: NIÊM PHONG' : (w.player.hasKey ? 'Chìa khóa: Đã có' : 'Chìa khóa: Chưa');
      keyEl.className = w.exitSealed ? 'lib3am-stat-danger' : (w.player.hasKey ? 'lib3am-stat-ok' : 'lib3am-stat-warn');
    }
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
    if (timeEl) {
      timeEl.textContent = lib3amFormatClock(w);
      timeEl.className = w.timeLeft <= 25 ? 'lib3am-stat-danger' : '';
    }
    var bannerEl = document.getElementById('lib3am-banner-hint');
    if (bannerEl) {
      var nearHide = !w.player.hidden ? lib3amGetNearestHideSpot(w) : null;
      var nearHur = !w.player.hidden ? lib3amGetNearestHurdle(w) : null;
      var msg = (w.hintTimer > 0 && w.hintText)
        ? w.hintText
        : (nearHur ? 'Trước mặt có vật cản — bấm [Space] hoặc Vượt rào!' : (nearHide ? (nearHide.kind === 'closet' ? 'Gần Tủ gỗ — bấm [E] hoặc Trốn' : 'Gần Kệ khuất — bấm [E] hoặc Trốn') : ''));
      bannerEl.textContent = msg;
      bannerEl.style.display = msg ? 'block' : 'none';
      bannerEl.classList.toggle('is-danger', Boolean(w.exitSealed || w.nightmareHunt));
    }
    lib3amSyncTouchBtnState();
  }

  function lib3amStepWorld(dt, nowMs) {
    var w = lib3am.world;
    if (!w) return;
    var p = w.player;
    var wt = w.watcher;
    var def = w.def;
    var scale = 48 / 36;

    w.elapsed += dt;
    w.timeLeft -= dt;
    if (w.hintTimer > 0) w.hintTimer -= dt;
    if (w.scareOverlayMs > 0) w.scareOverlayMs = Math.max(0, w.scareOverlayMs - dt * 1000);

    if (lib3am.prefs.allowFlashing && (wt.mode === 'CHASE' || w.scareOverlayMs > 0 || w.nightmareHunt)) {
      if (nowMs - w.lastFlashToggleMs >= 370) {
        w.lastFlashToggleMs = nowMs;
        w.flashTintOn = !w.flashTintOn;
      }
    } else {
      w.flashTintOn = false;
    }

    if (w.timeLeft <= 0) {
      w.timeLeft = 0;
      w.endReason = 'Trời đã sáng nhưng lời nguyền 03:00 AM vẫn giữ chặt bạn trong thư viện...';
      lib3amStopEngine('GAME_OVER');
      host.render();
      return;
    }

    if (p.flashOn) {
      p.battery = Math.max(0, p.battery - def.batteryDrain * 1.12 * dt);
      if (p.battery <= 0) {
        p.flashOn = false;
        w.hintText = 'Đèn pin đã cạn! Bóng tối nuốt chửng hành lang...';
        w.hintTimer = 3.2;
      }
    }

    if (p.vaultBoostTimer > 0) p.vaultBoostTimer = Math.max(0, p.vaultBoostTimer - dt);
    if (p.jumpY > 0 || p.jumpVy > 0) {
      p.jumpY += p.jumpVy * dt;
      p.jumpVy -= 17.5 * dt;
      if (p.jumpY <= 0) {
        p.jumpY = 0;
        p.jumpVy = 0;
        lib3amPushOutOfHurdle(w, p);
        lib3amAudio.playFootstep(0, 0.08, false);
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
      if (mLen > 0.05 || p.vaultBoostTimer > 0) {
        var ux = mLen > 0.05 ? inX / mLen : 0;
        var uy = mLen > 0.05 ? inY / mLen : 0;
        var nx, ny;
        if (mLen > 0.05) {
          var camYaw = lib3am.camYawOffset;
          if (lib3am.camMode === 'chase') {
            camYaw = -p.angle - Math.PI / 2;
          }
          var fwdX = -Math.sin(camYaw);
          var fwdY = -Math.cos(camYaw);
          var rightX = Math.cos(camYaw);
          var rightY = -Math.sin(camYaw);
          var mvX = rightX * ux + fwdX * (-uy);
          var mvY = rightY * ux + fwdY * (-uy);
          var mvLen = Math.hypot(mvX, mvY) || 1;
          nx = mvX / mvLen;
          ny = mvY / mvLen;
          p.angle = Math.atan2(ny, nx);
        } else {
          nx = Math.cos(p.angle);
          ny = Math.sin(p.angle);
        }

        var wantSprint = Boolean(
          p.sprintToggle ||
          lib3am.keys['ShiftLeft'] ||
          lib3am.keys['ShiftRight'] ||
          (lib3am.joy.active && lib3am.joy.mag > 0.82)
        );
        var isSprint = wantSprint && p.stamina > 2;
        if (wantSprint && p.stamina <= 2) {
          p.sprintToggle = false;
        }
        p.sprinting = isSprint;
        if (isSprint) {
          p.stamina = Math.max(0, p.stamina - 22 * dt);
        } else {
          p.stamina = Math.min(100, p.stamina + 14 * dt);
        }
        var baseSpd = isSprint ? 172 : 112;
        if (p.vaultBoostTimer > 0) baseSpd = Math.max(baseSpd, 186);
        var spd = baseSpd * scale;
        lib3amMoveCircle(w, p, nx * spd * dt, ny * spd * dt, false);

        if (p.jumpY <= 0.05) {
          p.walkPhase += (isSprint ? 15 : 9.5) * dt;
          p.stepAcc += spd * dt;
          var stepEvery = (isSprint ? 34 : 44) * scale;
          if (p.stepAcc >= stepEvery) {
            p.stepAcc = 0;
            var hMult = (def.hearingMult || 1) * 1.15;
            var walkHearAlert = !isSprint && (hMult > 1.08 || w.nightmareHunt);
            var noiseRad = (isSprint ? 245 : 75) * hMult * scale;
            lib3amAudio.playFootstep(0, isSprint ? 0.11 : 0.04, false);
            lib3amEmitNoise(w, p.x, p.y, noiseRad, isSprint || walkHearAlert);
          }
        }
      } else {
        p.sprinting = false;
        p.stamina = Math.min(100, p.stamina + 18 * dt);
      }
    } else {
      p.stamina = Math.min(100, p.stamina + 20 * dt);
    }

    var lookAhead = p.flashOn ? 28 : 10;
    var visW = w.viewW / w.camZoom;
    var visH = w.viewH / w.camZoom;
    var targetCamX = Math.max(0, Math.min(w.width - visW, p.x + Math.cos(p.angle) * lookAhead - visW / 2));
    var targetCamY = Math.max(0, Math.min(w.height - visH, p.y + Math.sin(p.angle) * lookAhead - visH / 2));
    w.camX += (targetCamX - w.camX) * Math.min(1, 8.5 * dt);
    w.camY += (targetCamY - w.camY) * Math.min(1, 8.5 * dt);

    for (var di = 0; di < w.dust.length; di++) {
      var dm = w.dust[di];
      dm.x += dm.vx * dt;
      dm.y += dm.vy * dt;
      if (dm.x < 0) dm.x += w.width;
      if (dm.x > w.width) dm.x -= w.width;
      if (dm.y < 0) dm.y += w.height;
      if (dm.y > w.height) dm.y -= w.height;
    }

    for (var gi = 0; gi < w.ghosts.length; gi++) {
      var gh = w.ghosts[gi];
      gh.phase += 2.6 * dt;
      if (w.nightmareHunt) {
        var gxDir = w.exitDoor.x - gh.x;
        var gyDir = w.exitDoor.y - 38 - gh.y;
        var gd = Math.hypot(gxDir, gyDir);
        if (gd > 12) {
          gh.x += (gxDir / gd) * 44 * dt;
          gh.y += (gyDir / gd) * 44 * dt;
        }
      } else {
        gh.x += gh.vx * dt;
        gh.y += gh.vy * dt;
        if (gh.x < w.tile || gh.x > w.width - w.tile) gh.vx *= -1;
        if (gh.y < w.tile || gh.y > w.height - w.tile) gh.vy *= -1;
      }
      if (Math.hypot(gh.x - p.x, gh.y - p.y) < 34 && !p.hidden && w.elapsed > 8) {
        p.battery = Math.max(0, p.battery - 9 * dt);
      }
    }

    for (var pi = 0; pi < w.pages.length; pi++) {
      var pg = w.pages[pi];
      if (!pg.collected && Math.hypot(pg.x - p.x, pg.y - p.y) < 30) {
        pg.collected = true;
        p.pagesCollected++;
        lib3amAudio.playPickup('page');
        w.hintText = p.pagesCollected >= 5
          ? 'Đủ 5 trang sách! Tiếng gào thét vang lên khắp thư viện!'
          : 'Nhặt được Trang sách (' + p.pagesCollected + '/5).';
        w.hintTimer = 3.2;
      }
    }
    if (w.keyItem && !w.keyItem.collected && Math.hypot(w.keyItem.x - p.x, w.keyItem.y - p.y) < 30) {
      w.keyItem.collected = true;
      p.hasKey = true;
      lib3amAudio.playPickup('key');
      w.hintText = 'Đã cầm Chìa khóa đồng! Bóng ma đang tràn về cửa thoát!';
      w.hintTimer = 3.4;
    }
    for (var bi = 0; bi < w.batteries.length; bi++) {
      var bat = w.batteries[bi];
      if (!bat.collected && Math.hypot(bat.x - p.x, bat.y - p.y) < 30) {
        bat.collected = true;
        p.battery = Math.min(100, p.battery + 28);
        lib3amAudio.playPickup('battery');
        w.hintText = 'Đã thay pin (+28% pin).';
        w.hintTimer = 2.0;
      }
    }

    if (!w.nightmareHunt && (p.pagesCollected >= 4 || (p.hasKey && p.pagesCollected >= 3))) {
      w.nightmareHunt = true;
      w.scareOverlayMs = 520;
      wt.mode = 'CHASE';
      wt.targetPos = { x: p.x, y: p.y };
      lib3amAudio.playJumpscare(lib3am.prefs.allowLoudAudio);
      lib3amAudio.playWhisper(0);
      w.hintText = 'BÁO ĐỘNG ĐỎ: Người Gác Sách hóa Ác Quỷ và ma quỷ đang săn bạn!';
      w.hintTimer = 4.2;
    }

    if (p.pagesCollected >= 5 && p.hasKey && !w.exitSealed) {
      var distExit = Math.hypot(w.exitDoor.x - p.x, w.exitDoor.y - p.y);
      if (distExit < 42) {
        w.exitSealed = true;
        w.nightmareHunt = true;
        w.scareOverlayMs = 700;
        lib3amAudio.playJumpscare(lib3am.prefs.allowLoudAudio);
        lib3amAudio.playCreak(0);
        wt.x = Math.max(w.tile * 1.5, Math.min(w.width - w.tile * 1.5, p.x));
        wt.y = Math.max(w.tile * 1.5, p.y - w.tile * 2.1);
        wt.mode = 'CHASE';
        wt.targetPos = { x: p.x, y: p.y };
        w.hintText = 'KHÔNG THỂ THOÁT! Ma quỷ đã niêm phong cánh cửa bằng xiềng xích!';
        w.hintTimer = 5.0;
      }
    }

    var distToP = Math.hypot(wt.x - p.x, wt.y - p.y);
    var visOn = (def.watcherVisionOn || 208) * scale;
    var visOff = (def.watcherVisionOff || 132) * scale;
    var visionDist = p.flashOn ? visOn : visOff;
    var canSeePlayer = w.nightmareHunt || (!p.hidden && distToP <= visionDist && lib3amHasLos(w, wt.x, wt.y, p.x, p.y));

    if (canSeePlayer) {
      if (wt.mode !== 'CHASE') {
        w.hintText = 'Người Gác Sách đã phát hiện ra bạn!';
        w.hintTimer = 2.6;
      }
      wt.mode = 'CHASE';
      wt.targetPos = { x: p.x, y: p.y };
      wt.lostSightTimer = 0;
    } else if (wt.mode === 'CHASE') {
      if (p.hidden && p.hideWasSeen) {
        wt.targetPos = { x: p.x, y: p.y };
      } else {
        wt.lostSightTimer += dt;
        if (wt.lostSightTimer >= 2.8) {
          wt.mode = 'INVESTIGATE';
          wt.investigateTimer = 4.6;
        }
      }
    }

    var dest = null;
    var huntBoost = w.nightmareHunt ? 1.38 : 1.06;
    var wSpeed = def.watcherPatrolSpeed * scale * huntBoost;
    if (wt.mode === 'CHASE') {
      wSpeed = Math.max(def.watcherChaseSpeed, w.nightmareHunt ? 174 : 138) * scale;
      dest = wt.targetPos || { x: p.x, y: p.y };
    } else if (wt.mode === 'INVESTIGATE') {
      wSpeed = def.watcherInvestigateSpeed * scale * huntBoost;
      dest = wt.targetPos;
      wt.investigateTimer -= dt;
      if (!dest || Math.hypot(dest.x - wt.x, dest.y - wt.y) < 18 || wt.investigateTimer <= 0) {
        wt.mode = 'PATROL';
        wt.targetPos = null;
      }
    }
    if (wt.mode === 'PATROL') {
      var wp = wt.waypoints[wt.patrolIdx % wt.waypoints.length];
      dest = { x: (wp.col + 0.5) * w.tile, y: (wp.row + 0.5) * w.tile };
      if (Math.hypot(dest.x - wt.x, dest.y - wt.y) < 18) {
        wt.patrolIdx = (wt.patrolIdx + 1) % wt.waypoints.length;
        wp = wt.waypoints[wt.patrolIdx];
        dest = { x: (wp.col + 0.5) * w.tile, y: (wp.row + 0.5) * w.tile };
      }
    }

    if (dest) {
      var nextStep = lib3amFindGridStep(w, wt.x, wt.y, dest.x, dest.y, true);
      var wdx = nextStep.x - wt.x;
      var wdy = nextStep.y - wt.y;
      var wLen = Math.hypot(wdx, wdy);
      if (wLen > 1) {
        wt.x += (wdx / wLen) * wSpeed * dt;
        wt.y += (wdy / wLen) * wSpeed * dt;
        wt.angle = Math.atan2(wdy, wdx);
        wt.walkPhase += (wt.mode === 'CHASE' ? 14 : 8) * dt;
        wt.stepAcc += wSpeed * dt;
        if (wt.stepAcc >= 36 * scale) {
          wt.stepAcc = 0;
          w.footprints.push({ x: wt.x, y: wt.y, angle: wt.angle, alpha: 0.72 });
          if (w.footprints.length > 18) w.footprints.shift();
          var pan = Math.max(-1, Math.min(1, (wt.x - p.x) / 280));
          var prox = Math.max(0, 1 - distToP / 460);
          if (prox > 0.03) lib3amAudio.playFootstep(pan, prox * 0.26, true);
        }
      }
    }

    if (Math.random() < 26 * dt) {
      w.shadowParticles.push({
        x: wt.x + (Math.random() - 0.5) * 18,
        y: wt.y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 16,
        vy: -10 - Math.random() * 14,
        r: 4 + Math.random() * 6,
        alpha: 0.55
      });
    }
    for (var spi = w.shadowParticles.length - 1; spi >= 0; spi--) {
      var sp = w.shadowParticles[spi];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.alpha -= 0.7 * dt;
      if (sp.alpha <= 0) w.shadowParticles.splice(spi, 1);
    }
    for (var fi = w.footprints.length - 1; fi >= 0; fi--) {
      w.footprints[fi].alpha -= 0.14 * dt;
      if (w.footprints[fi].alpha <= 0) w.footprints.splice(fi, 1);
    }

    if (distToP < 27 && (!p.hidden || p.hideWasSeen || w.nightmareHunt)) {
      lib3amAudio.playJumpscare(lib3am.prefs.allowLoudAudio);
      w.endReason = w.exitSealed
        ? 'Cửa thoát hiểm đã bị ma quỷ niêm phong và Ác Quỷ đã tóm gọn bạn lúc 03:33 AM.'
        : (p.hideWasSeen
          ? 'Người Gác Sách đã kéo phăng cánh tủ gỗ ra và bắt lấy bạn...'
          : 'Ác Quỷ Gác Sách đã đuổi kịp bạn trong hành lang tối.');
      lib3amStopEngine('GAME_OVER');
      lib3am.world.scareOverlayMs = 680;
      host.render();
      return;
    }

    for (var ri = w.ripples.length - 1; ri >= 0; ri--) {
      var rp = w.ripples[ri];
      rp.r += 230 * dt;
      rp.alpha -= 1.05 * dt;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) w.ripples.splice(ri, 1);
    }

    var heartProx = Math.max(0, 1 - distToP / 340);
    if (heartProx > 0.08 || wt.mode === 'CHASE') {
      var bpm = 68 + heartProx * 90 + (wt.mode === 'CHASE' ? 22 : 0);
      w.heartbeatAcc += dt;
      if (w.heartbeatAcc >= 60 / bpm) {
        w.heartbeatAcc = 0;
        lib3amAudio.playHeartbeat(Math.min(1, heartProx + (wt.mode === 'CHASE' ? 0.22 : 0)));
      }
    }

    w.ambientCreakAcc -= dt;
    if (w.ambientCreakAcc <= 0) {
      w.ambientCreakAcc = 10 + Math.random() * 12;
      lib3amAudio.playCreak((Math.random() * 2 - 1) * 0.7);
    }

    w.whisperAcc -= dt;
    if (w.whisperAcc <= 0) {
      w.whisperAcc = 11 + Math.random() * 12;
      if (distToP < 360) {
        lib3amAudio.playWhisper(Math.max(-1, Math.min(1, (wt.x - p.x) / 280)));
      }
    }

    if (!w.rareScareUsed && w.elapsed > 26 && distToP > 100 && distToP < 240 && !p.hidden) {
      if (Math.random() < 0.09 * dt) {
        w.rareScareUsed = true;
        w.scareOverlayMs = 460;
        lib3amAudio.playJumpscare(lib3am.prefs.allowLoudAudio);
        lib3amAudio.playWhisper(0);
      }
    }
  }

  // --- Three.js 3D Engine + Procedural PBR Textures & Multi-part Actors ---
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
    g.fillStyle = '#24180f';
    g.fillRect(0, 0, 256, 256);
    var pH = 32;
    var pW = 128;
    for (var y = 0; y < 256; y += pH) {
      var row = Math.floor(y / pH);
      var off = (row % 2) * 64;
      for (var x = -pW; x < 384; x += pW) {
        g.fillStyle = ((row + Math.floor(x / pW)) & 1) ? '#2b1c12' : '#21150d';
        g.fillRect(x + off + 1, y + 1, pW - 2, pH - 2);
        g.fillStyle = 'rgba(255,215,170,0.04)';
        g.fillRect(x + off + 4, y + 4, pW - 8, 3);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 10);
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
    var cols = ['#7f1d1d', '#14532d', '#1e3a8a', '#78350f', '#581c87', '#92400e', '#334155'];
    for (var sy = 14; sy < 240; sy += 58) {
      g.fillStyle = '#180c06';
      g.fillRect(10, sy, 236, 44);
      for (var bx = 14; bx < 236; bx += 14) {
        var idx = Math.floor((sy + bx) / 14) % cols.length;
        g.fillStyle = cols[idx];
        g.fillRect(bx, sy + 4, 11, 38);
        g.fillStyle = 'rgba(251,191,36,0.45)';
        g.fillRect(bx, sy + 10, 11, 3);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  }

  function lib3amBuildHuman3D(THREE) {
    var grp = new THREE.Group();
    var skinMat = new THREE.MeshStandardMaterial({ color: 0xe6bfa3, roughness: 0.62, metalness: 0.04 });
    var hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78, metalness: 0.05 });
    var coatMat = new THREE.MeshStandardMaterial({ color: 0x2a3548, roughness: 0.72, metalness: 0.08 });
    var shirtMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8, metalness: 0.02 });
    var pantsMat = new THREE.MeshStandardMaterial({ color: 0x182030, roughness: 0.75, metalness: 0.05 });
    var bootMat = new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.45, metalness: 0.2 });
    var metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.88 });
    var bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 1.6, roughness: 0.2 });
    var eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    var eyeDarkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });

    // Legs articulated at hip (y = 0.82) so boots sit flush at y = 0
    function makeLeg(side) {
      var hip = new THREE.Group();
      hip.position.set(side * 0.14, 0.82, 0);
      var thigh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.18), pantsMat);
      thigh.position.y = -0.22;
      thigh.castShadow = true;
      var shin = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.36, 0.15), pantsMat);
      shin.position.y = -0.58;
      shin.castShadow = true;
      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.26), bootMat);
      boot.position.set(0, -0.75, 0.04);
      boot.castShadow = true;
      hip.add(thigh, shin, boot);
      return hip;
    }
    var leftLeg = makeLeg(-1);
    var rightLeg = makeLeg(1);
    grp.add(leftLeg, rightLeg);

    // Torso (trench coat + shirt collar + belt)
    var bodyGrp = new THREE.Group();
    bodyGrp.position.y = 0.82;
    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), coatMat);
    torso.position.y = 0.31;
    torso.castShadow = true;
    var shirt = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.06), shirtMat);
    shirt.position.set(0, 0.36, 0.12);
    var belt = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.28), bootMat);
    belt.position.y = 0.08;
    bodyGrp.add(torso, shirt, belt);

    // Neck & Head with clearly visible 3D Face facing +Z in local frame
    var headGrp = new THREE.Group();
    headGrp.position.set(0, 0.66, 0);
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.12, 10), skinMat);
    neck.position.y = 0.04;
    var skull = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.3), skinMat);
    skull.position.y = 0.24;
    skull.castShadow = true;
    var hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.33), hairMat);
    hairTop.position.set(0, 0.39, -0.01);
    var hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.14), hairMat);
    hairBack.position.set(0, 0.24, -0.11);

    // Face features on +Z front face
    var eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.045, 0.02), eyeWhiteMat);
    eyeL.position.set(-0.07, 0.26, 0.152);
    var pupilL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.035, 0.024), eyeDarkMat);
    pupilL.position.set(-0.07, 0.26, 0.156);
    var eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.045, 0.02), eyeWhiteMat);
    eyeR.position.set(0.07, 0.26, 0.152);
    var pupilR = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.035, 0.024), eyeDarkMat);
    pupilR.position.set(0.07, 0.26, 0.156);
    var browL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.025), hairMat);
    browL.position.set(-0.07, 0.31, 0.155);
    var browR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.025), hairMat);
    browR.position.set(0.07, 0.31, 0.155);
    var nose = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.065, 0.045), skinMat);
    nose.position.set(0, 0.21, 0.165);
    var mouth = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.02), new THREE.MeshStandardMaterial({ color: 0x8f3f3c, roughness: 0.7 }));
    mouth.position.set(0, 0.14, 0.154);

    headGrp.add(neck, skull, hairTop, hairBack, eyeL, pupilL, eyeR, pupilR, browL, browR, nose, mouth);
    bodyGrp.add(headGrp);

    // Arms (Right arm holds flashlight forward)
    var leftArm = new THREE.Group();
    leftArm.position.set(-0.31, 0.56, 0);
    var lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.14), coatMat);
    lSleeve.position.y = -0.21;
    lSleeve.castShadow = true;
    var lHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), skinMat);
    lHand.position.y = -0.47;
    leftArm.add(lSleeve, lHand);

    var rightArm = new THREE.Group();
    rightArm.position.set(0.31, 0.56, 0);
    var rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), coatMat);
    rSleeve.position.set(0, -0.18, 0.12);
    rSleeve.rotation.x = -0.75;
    rSleeve.castShadow = true;
    var rHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), skinMat);
    rHand.position.set(0, -0.32, 0.28);
    var flashBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.28, 10), metalMat);
    flashBody.rotation.x = Math.PI / 2;
    flashBody.position.set(0, -0.31, 0.42);
    var flashLens = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 10), bulbMat);
    flashLens.rotation.x = Math.PI / 2;
    flashLens.position.set(0, -0.31, 0.56);
    rightArm.add(rSleeve, rHand, flashBody, flashLens);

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
      flashLens: flashLens,
      bulbMat: bulbMat
    };
  }

  function lib3amBuildWatcher3D(THREE) {
    var grp = new THREE.Group();
    var robeMat = new THREE.MeshStandardMaterial({ color: 0x18131a, roughness: 0.85, metalness: 0.05 });
    var skullMat = new THREE.MeshStandardMaterial({ color: 0xb8b8c2, roughness: 0.55, metalness: 0.1 });
    var eyeGlowMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 2.2, roughness: 0.2 });
    var clawMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.4, metalness: 0.4 });

    function makeLeg(sx) {
      var g = new THREE.Group();
      g.position.set(sx * 0.16, 0.95, 0);
      var m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.18), robeMat);
      m.position.y = -0.47;
      m.castShadow = true;
      g.add(m);
      return g;
    }
    var leftLeg = makeLeg(-1);
    var rightLeg = makeLeg(1);
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.95, 8), robeMat);
    torso.position.y = 1.4;
    torso.castShadow = true;

    var head = new THREE.Group();
    head.position.set(0, 2.02, 0.04);
    var cranium = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.34), skullMat);
    cranium.castShadow = true;
    var eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeGlowMat);
    eyeL.position.set(-0.08, 0.04, 0.17);
    var eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeGlowMat);
    eyeR.position.set(0.08, 0.04, 0.17);
    var jaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.26), new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 }));
    jaw.position.set(0, -0.16, 0.07);
    head.add(cranium, eyeL, eyeR, jaw);

    var leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 0.12), clawMat);
    leftArm.position.set(-0.36, 1.55, 0.22);
    leftArm.rotation.x = -0.85;
    var rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.88, 0.12), clawMat);
    rightArm.position.set(0.36, 1.55, 0.22);
    rightArm.rotation.x = -0.85;

    grp.add(leftLeg, rightLeg, torso, head, leftArm, rightArm);
    return {
      group: grp,
      leftLeg: leftLeg,
      rightLeg: rightLeg,
      leftArm: leftArm,
      rightArm: rightArm,
      eyeGlowMat: eyeGlowMat,
      robeMat: robeMat
    };
  }

  function lib3amBuildGhost3D(THREE) {
    var grp = new THREE.Group();
    var shroudMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.52,
      roughness: 0.4
    });
    var shroud = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.55, 10, 1, true), shroudMat);
    shroud.position.y = 0.85;
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 12), shroudMat);
    head.position.y = 1.68;
    var eyeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 2.0 });
    var eL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeMat);
    eL.position.set(-0.07, 1.7, 0.21);
    var eR = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeMat);
    eR.position.set(0.07, 1.7, 0.21);
    grp.add(shroud, head, eL, eR);
    return grp;
  }

  function lib3amBuildHurdle3D(THREE, hr) {
    var grp = new THREE.Group();
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3e22, roughness: 0.65, metalness: 0.05 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.85 });
    var velvetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.82 });

    if (hr.kind === 0) {
      // Book cart hurdle
      var base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.85), woodMat);
      base.position.y = 0.18;
      var top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.85), woodMat);
      top.position.y = 0.72;
      var p1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.76, 0.75), brassMat);
      p1.position.set(-0.88, 0.42, 0);
      var p2 = p1.clone();
      p2.position.x = 0.88;
      grp.add(base, top, p1, p2);
    } else if (hr.kind === 1) {
      // Velvet rope barrier
      var postL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.86, 10), brassMat);
      postL.position.set(-0.95, 0.43, 0);
      var postR = postL.clone();
      postR.position.x = 0.95;
      var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 10), velvetMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.y = 0.76;
      grp.add(postL, postR, bar);
    } else {
      // Stacked crates/books barrier
      var c1 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 0.78), woodMat);
      c1.position.y = 0.28;
      var c2 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.62), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 }));
      c2.position.set(0.1, 0.74, 0);
      grp.add(c1, c2);
    }
    grp.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    if (!hr.horizontal) grp.rotation.y = Math.PI / 2;
    return grp;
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
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoft;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    var vp = canvas.parentElement;
    var wPx = Math.max(320, (vp && vp.clientWidth) || canvas.width || 960);
    var hPx = Math.max(180, (vp && vp.clientHeight) || canvas.height || 540);
    renderer.setSize(wPx, hPx, false);

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05070e);
    scene.fog = new THREE.FogExp2(0x05070e, 0.052);

    var camera = new THREE.PerspectiveCamera(54, wPx / hPx, 0.15, 75);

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
    var floorTex = lib3amMakeFloorTexture(THREE, maxAniso);
    var shelfTex = lib3amMakeShelfTexture(THREE, maxAniso);
    textures.push(floorTex, shelfTex);

    var cellM = world.cellMeters || 3.0;
    var pxToM = cellM / world.tile;
    var worldW = world.cols * cellM;
    var worldD = world.rows * cellM;

    // Warm/cool lighting rig (<= 3 shadow casters)
    var hemi = new THREE.HemisphereLight(0x3b4d7a, 0x1a120c, 0.85);
    scene.add(hemi);

    var moonKey = new THREE.DirectionalLight(0x93c5fd, 0.45);
    moonKey.position.set(worldW * 0.5, 18, worldD * 0.25);
    scene.add(moonKey);

    var spot = new THREE.SpotLight(0xfff1c9, 14, 24, Math.PI * 0.26, 0.45, 1.4);
    spot.castShadow = !isSoft;
    spot.shadow.mapSize.set(512, 512);
    spot.shadow.bias = -0.0005;
    scene.add(spot);
    scene.add(spot.target);

    var faceGlow = new THREE.PointLight(0xffe8c2, 1.35, 6.5, 1.6);
    scene.add(faceGlow);

    // Floor & ceiling
    var floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.06 });
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldD), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(worldW / 2, 0, worldD / 2);
    floor.receiveShadow = true;
    scene.add(floor);

    // Carpet runners (offset Y=0.025 to prevent Z-fighting)
    var rugMat = new THREE.MeshStandardMaterial({ color: 0x5c181d, roughness: 0.9, metalness: 0.02 });
    [3, 7, 11].forEach(function (cr) {
      var rug = new THREE.Mesh(new THREE.BoxGeometry(worldW - cellM * 2, 0.025, cellM * 0.62), rugMat);
      rug.position.set(worldW / 2, 0.015, (cr + 0.5) * cellM);
      rug.receiveShadow = true;
      scene.add(rug);
    });

    // Walls & Shelves & Exit Gate
    var wallMat = new THREE.MeshStandardMaterial({ color: 0x202738, roughness: 0.85, metalness: 0.08 });
    var shelfMat = new THREE.MeshStandardMaterial({ map: shelfTex, roughness: 0.68, metalness: 0.08 });
    var wallGeo = new THREE.BoxGeometry(cellM, 3.6, cellM);
    var shelfGeo = new THREE.BoxGeometry(cellM * 0.9, 3.0, cellM * 0.9);
    var exitMesh = null;
    var exitMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0x450a0a, emissiveIntensity: 0.6, roughness: 0.5 });

    for (var r = 0; r < world.rows; r++) {
      for (var c = 0; c < world.cols; c++) {
        var ch = world.grid[r][c];
        var mx = (c + 0.5) * cellM;
        var mz = (r + 0.5) * cellM;
        if (ch === '#') {
          var wMesh = new THREE.Mesh(wallGeo, wallMat);
          wMesh.position.set(mx, 1.8, mz);
          wMesh.receiveShadow = true;
          scene.add(wMesh);
        } else if (ch === 'B') {
          var sMesh = new THREE.Mesh(shelfGeo, shelfMat);
          sMesh.position.set(mx, 1.5, mz);
          sMesh.castShadow = !isSoft;
          sMesh.receiveShadow = true;
          scene.add(sMesh);
        } else if (ch === 'E') {
          exitMesh = new THREE.Mesh(new THREE.BoxGeometry(cellM * 0.95, 3.2, 0.45), exitMat);
          exitMesh.position.set(mx, 1.6, mz);
          scene.add(exitMesh);
        }
      }
    }

    // Closets
    var closetMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.65, metalness: 0.1 });
    for (var hi = 0; hi < world.hideSpots.length; hi++) {
      var hs = world.hideSpots[hi];
      if (hs.kind === 'closet') {
        var cl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 1.35), closetMat);
        cl.position.set(hs.x * pxToM, 1.3, hs.y * pxToM);
        cl.castShadow = !isSoft;
        cl.receiveShadow = true;
        scene.add(cl);
      }
    }

    // Hurdles
    for (var hri = 0; hri < world.hurdles.length; hri++) {
      var hr = world.hurdles[hri];
      var hMesh = lib3amBuildHurdle3D(THREE, hr);
      hMesh.position.set(hr.x * pxToM, 0, hr.y * pxToM);
      scene.add(hMesh);
    }

    // Collectibles
    var pageMeshes = [];
    var pageMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.55, roughness: 0.45 });
    for (var pi = 0; pi < world.pages.length; pi++) {
      var pg = world.pages[pi];
      var pm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.6, 0.08), pageMat);
      pm.position.set(pg.x * pxToM, 0.85, pg.y * pxToM);
      scene.add(pm);
      pageMeshes.push({ data: pg, mesh: pm });
    }

    var keyMesh = null;
    if (world.keyItem) {
      var kMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.88 });
      keyMesh = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.07, 8, 16), kMat);
      keyMesh.position.set(world.keyItem.x * pxToM, 0.9, world.keyItem.y * pxToM);
      scene.add(keyMesh);
    }

    var batteryMeshes = [];
    var batMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.4 });
    for (var bi = 0; bi < world.batteries.length; bi++) {
      var bt = world.batteries[bi];
      var bm = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.48, 10), batMat);
      bm.position.set(bt.x * pxToM, 0.7, bt.y * pxToM);
      scene.add(bm);
      batteryMeshes.push({ data: bt, mesh: bm });
    }

    // Actors
    var human = lib3amBuildHuman3D(THREE);
    scene.add(human.group);

    var watcher = lib3amBuildWatcher3D(THREE);
    scene.add(watcher.group);

    var ghostMeshes = [];
    for (var gi = 0; gi < world.ghosts.length; gi++) {
      var gm = lib3amBuildGhost3D(THREE);
      scene.add(gm);
      ghostMeshes.push(gm);
    }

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
      watcher: watcher,
      ghostMeshes: ghostMeshes,
      pageMeshes: pageMeshes,
      keyMesh: keyMesh,
      batteryMeshes: batteryMeshes,
      exitMesh: exitMesh,
      exitMat: exitMat,
      textures: textures,
      pmremTarget: pmremTarget,
      pxToM: pxToM
    };
  }

  function lib3amRender3D(t3, world, dt) {
    var p = world.player;
    var wt = world.watcher;
    var pxToM = t3.pxToM;
    var px = p.x * pxToM;
    var pz = p.y * pxToM;

    // Hero human transform & leg/arm articulation
    t3.human.group.position.set(px, p.jumpY || 0, pz);
    // In local human space, face looks along +Z.
    // 2D angle=0 (+X), angle=PI/2 (+Z) -> rotation.y = PI/2 - p.angle
    t3.human.group.rotation.y = Math.PI / 2 - p.angle;
    t3.human.group.visible = !(p.hidden && p.hideSpot && p.hideSpot.kind === 'closet');

    var stride = p.hidden ? 0 : Math.sin(p.walkPhase) * (p.sprinting ? 0.72 : 0.45);
    if (p.jumpY > 0.05) stride = 0.65;
    t3.human.leftLeg.rotation.x = stride;
    t3.human.rightLeg.rotation.x = -stride;
    t3.human.leftArm.rotation.x = -stride * 0.6;
    t3.human.bodyGrp.position.y = 0.82 + Math.sin(world.elapsed * 2.5) * 0.015;

    // Flashlight beam & face fill
    var flashActive = Boolean(p.flashOn && p.battery > 0 && !(p.hidden && p.hideSpot && p.hideSpot.kind === 'closet'));
    t3.spot.intensity = flashActive ? 16 : 0;
    t3.human.bulbMat.emissiveIntensity = flashActive ? 1.8 : 0.1;
    var fdx = Math.cos(p.angle);
    var fdz = Math.sin(p.angle);
    t3.spot.position.set(px + fdx * 0.35, 1.15 + (p.jumpY || 0), pz + fdz * 0.35);
    _v3FlashTarget.set(px + fdx * 10, 0.75 + (p.jumpY || 0), pz + fdz * 10);
    t3.spot.target.position.copy(_v3FlashTarget);
    t3.spot.target.updateMatrixWorld();

    // Soft face illumination so player's face is always crisp and readable in 3D
    t3.faceGlow.position.set(px + fdx * 0.85, 1.75 + (p.jumpY || 0), pz + fdz * 0.85);
    t3.faceGlow.color.setHex(world.nightmareHunt ? 0xfca5a5 : 0xffe8c2);

    // Watcher 3D
    var wx = wt.x * pxToM;
    var wz = wt.y * pxToM;
    t3.watcher.group.position.set(wx, 0, wz);
    t3.watcher.group.rotation.y = Math.PI / 2 - wt.angle;
    var wStride = Math.sin(wt.walkPhase) * 0.55;
    t3.watcher.leftLeg.rotation.x = wStride;
    t3.watcher.rightLeg.rotation.x = -wStride;
    var isAngry = wt.mode === 'CHASE' || world.nightmareHunt;
    t3.watcher.eyeGlowMat.color.setHex(isAngry ? 0xef4444 : 0xfbbf24);
    t3.watcher.eyeGlowMat.emissive.setHex(isAngry ? 0xdc2626 : 0xd97706);

    // Ghosts 3D
    for (var gi = 0; gi < world.ghosts.length; gi++) {
      var gh = world.ghosts[gi];
      var gm = t3.ghostMeshes[gi];
      if (gm) {
        gm.position.set(gh.x * pxToM, 0.35 + Math.sin(gh.phase) * 0.22, gh.y * pxToM);
        gm.rotation.y += 0.8 * dt;
      }
    }

    // Collectibles
    for (var pi = 0; pi < t3.pageMeshes.length; pi++) {
      var pm = t3.pageMeshes[pi];
      pm.mesh.visible = !pm.data.collected;
      if (pm.mesh.visible) {
        pm.mesh.rotation.y += 1.4 * dt;
        pm.mesh.position.y = 0.85 + Math.sin(world.elapsed * 3 + pi) * 0.12;
      }
    }
    if (t3.keyMesh) {
      t3.keyMesh.visible = Boolean(world.keyItem && !world.keyItem.collected);
      if (t3.keyMesh.visible) t3.keyMesh.rotation.y += 1.8 * dt;
    }
    for (var bi = 0; bi < t3.batteryMeshes.length; bi++) {
      var bm = t3.batteryMeshes[bi];
      bm.mesh.visible = !bm.data.collected;
      if (bm.mesh.visible) bm.mesh.rotation.y += 1.2 * dt;
    }

    // Exit door seal color
    if (t3.exitMat) {
      var canExit = !world.exitSealed && p.pagesCollected >= 5 && p.hasKey;
      t3.exitMat.color.setHex(world.exitSealed ? 0x450a0a : (canExit ? 0x15803d : 0x7f1d1d));
      t3.exitMat.emissive.setHex(world.exitSealed ? 0x991b1b : (canExit ? 0x22c55e : 0x450a0a));
    }

    // Camera placement with exponential damping
    var orbitYaw = lib3am.camYawOffset;
    if (lib3am.camMode === 'chase') {
      orbitYaw = -p.angle - Math.PI / 2;
    }
    var dist = lib3am.camMode === 'wide' ? 6.8 : (lib3am.camMode === 'chase' ? 4.4 : 4.0);
    var camH = lib3am.camMode === 'wide' ? 4.4 : (lib3am.camMode === 'chase' ? 2.15 : 1.72 + lib3am.camPitch * 1.1);
    _v3CamTarget.set(px, 1.05 + (p.jumpY || 0) * 0.5, pz);
    _v3CamPos.set(
      px + Math.sin(orbitYaw) * dist,
      camH + (p.jumpY || 0) * 0.45,
      pz + Math.cos(orbitYaw) * dist
    );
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
    var w = lib3am.world;
    if (!canvas || !w) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var p = w.player;
    var wt = w.watcher;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(w.camZoom, w.camZoom);
    ctx.translate(-w.camX, -w.camY);
    if (lib3am.bgCanvas) ctx.drawImage(lib3am.bgCanvas, 0, 0);
    ctx.fillStyle = '#e2b89b';
    ctx.beginPath();
    ctx.arc(p.x, p.y - (p.jumpY || 0) * 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(wt.x, wt.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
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
        '<span class="meta-line">Thử thách Ác Mộng 3D</span>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-lib3am-action="exit">Thoát</button>' +
        '</div>' +
        '<div class="lib3am-level-grid">' +
        LIB3AM_LEVEL_DEFS.map(function (lv) {
          var canPlay = lv.implemented;
          var statusTxt = !lv.implemented ? 'Sắp mở' : 'Sẵn sàng · Độ khó Ác Mộng';
          return (
            '<div class="lib3am-level-card ' + (canPlay ? 'is-unlocked' : 'is-locked') + '">' +
            '<div class="min-w-0">' +
            '<strong>' + esc(lv.title) + '</strong>' +
            '<div class="meta-line">' + esc(lv.desc) + '</div>' +
            '<div class="meta-line" style="margin-top:4px;">' + esc(statusTxt) + '</div>' +
            '</div>' +
            (canPlay
              ? '<button type="button" class="btn btn-primary btn-sm shrink-0" data-lib3am-start="' + lv.level + '">Vào thư viện</button>'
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
        '<h4 class="section-title-lg no-margin">Đã tạm dừng · Cấp ' + w.def.level + '</h4>' +
        '<p class="page-sub no-margin">Âm thanh và đồng hồ đã dừng. Chọn Tiếp tục để chơi tiếp hoặc Thoát để quay về menu.</p>' +
        '<div class="row center">' +
        '<button type="button" class="btn btn-primary btn-sm" data-lib3am-action="resume">Tiếp tục</button>' +
        '<button type="button" class="btn btn-sm" data-lib3am-action="restart">Chơi lại cấp</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-lib3am-action="exit">Thoát</button>' +
        '</div></div>';
    } else if (lib3am.phase === 'GAME_OVER') {
      modalHtml =
        '<div class="lib3am-overlay lib3am-overlay--modal">' +
        '<h4 class="section-title-lg no-margin" style="color:#f87171;">Bạn không thoát được...</h4>' +
        '<p class="page-sub no-margin">' + esc(w.endReason || 'Người Gác Sách và bóng ma đã nuốt chửng bạn.') + '</p>' +
        '<div class="meta-line">Trang sách thu được: ' + w.player.pagesCollected + '/5</div>' +
        '<div class="row center">' +
        '<button type="button" class="btn btn-primary btn-sm" data-lib3am-action="restart">Thử lại</button>' +
        '<button type="button" class="btn btn-sm" data-lib3am-action="exit">Thoát</button>' +
        '</div></div>';
    }

    var camLabel = lib3am.camMode === 'face34' ? 'Góc: Thấy mặt' : (lib3am.camMode === 'chase' ? 'Góc: Sau lưng' : 'Góc: Rộng');

    return (
      '<div class="card game-stage-card lib3am-stage' + landCls + '">' +
      backHead +
      '<div class="lib3am-hud">' +
      '<div class="lib3am-hud-stats">' +
      '<strong>Cấp ' + w.def.level + '</strong>' +
      '<span class="lib3am-hud-sep">·</span><span id="lib3am-hud-pages">Trang: ' + w.player.pagesCollected + '/5</span>' +
      '<span class="lib3am-hud-sep">·</span><span id="lib3am-hud-key">' + (w.exitSealed ? 'Cửa: NIÊM PHONG' : (w.player.hasKey ? 'Chìa khóa: Đã có' : 'Chìa khóa: Chưa')) + '</span>' +
      '<span class="lib3am-hud-sep">·</span><span id="lib3am-hud-battery">Pin: ' + Math.ceil(w.player.battery) + '%</span>' +
      '<span class="lib3am-hud-sep">·</span><span id="lib3am-hud-stamina">Thể lực: ' + Math.round(w.player.stamina) + '%</span>' +
      '<span class="lib3am-hud-sep">·</span><span id="lib3am-hud-time">' + lib3amFormatClock(w) + '</span>' +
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
      '<div id="lib3am-joystick-knob" class="lib3am-joystick-knob"></div>' +
      '</div>' +
      '<div class="lib3am-touch-actions">' +
      '<button type="button" id="lib3am-btn-sprint" class="lib3am-touch-btn" data-lib3am-action="sprint">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' +
      '<span class="lib3am-btn-lbl">Chạy</span></button>' +
      '<button type="button" id="lib3am-btn-vault" class="lib3am-touch-btn lib3am-touch-btn--vault" data-lib3am-action="vault">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17l5-5 4 4 6-7"/><polyline points="15 9 20 9 20 14"/></svg>' +
      '<span class="lib3am-btn-lbl">Vượt rào</span></button>' +
      '<button type="button" id="lib3am-btn-hide" class="lib3am-touch-btn" data-lib3am-action="hide">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' +
      '<span class="lib3am-btn-lbl">Trốn</span></button>' +
      '<button type="button" id="lib3am-btn-flash" class="lib3am-touch-btn" data-lib3am-action="flash">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>' +
      '<span class="lib3am-btn-lbl">Đèn</span></button>' +
      '</div></div>' +
      '<div class="lib3am-key-hint">WASD / Mũi tên di chuyển · Giữ Shift chạy nhanh · Space vượt rào · Kéo chuột xoay góc nhìn · E trốn · F đèn · C đổi góc camera</div>' +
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
