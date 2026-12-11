/* =====================================================
   CYBER LOCK — script.js  (PHASE 3: Game Engine)
   -----------------------------------------------------
   Included now : storage, state, router, splash loader, HUD,
                  XP + level, mission unlock, rewards (no duplicates),
                  badges, profile, settings, modal, toast, typewriter,
                  unlock sequence, success / final screens.
   PHASE 4      : BigInt math engine, 20-question bank, quiz flow
                  (hints, validation, feedback, step-by-step solutions)
   PHASE 5      : NEXUS rule-based mentor chat + 4-lesson Learning Center
   PHASE 6      : Web Audio synthesized SFX + music, optional sound files
   Coming later :
                  PHASE 6 real audio
   Everything is exposed for testing through window.CyberLock (see bottom).
   ===================================================== */
   (function () {
    'use strict';
  
    /* ---------- 1. CONSTANTS ---------- */
    var STORAGE_KEY = 'cyberlock.save.v1';
    var XP_PER_LEVEL = 200;
    var NAME_MAX = 16;
    var REWARDS = { firstTry: 100, withHint: 70, missionBonus: 50, finalBonus: 200 };
    var TITLES = ['ROOKIE HACKER', 'CODE BREAKER', 'PATTERN SEEKER', 'SYSTEM INFILTRATOR', 'CYBER LOCK MASTER'];
  
    var MISSIONS = [
      {
        id: 1, level: 'LEVEL 01 · BEGINNER', title: 'THE FIRST ACCESS',
        brief: {
          th: 'ยินดีต้อนรับสู่ CYBER LOCK ประตูบานแรกถูกปิดผนึกด้วยรหัสแฟกทอเรียล เรียนรู้หลักการนับและ n! เพื่อเข้าถึงระบบ',
          en: 'Welcome to CYBER LOCK. The first door is sealed with a factorial code. Learn the counting principle and n! to gain access.'
        },
        topics: {
          th: ['หลักการนับเบื้องต้น', 'แฟกทอเรียล', 'การคำนวณ n!'],
          en: ['Basic counting principle', 'Factorial', 'Computing n!']
        },
        success: {
          th: 'ยอดเยี่ยม! คุณผ่านประตูบานแรกแล้ว แฟกทอเรียลคือรากฐานของทุกอย่างต่อจากนี้',
          en: 'Excellent! You are through the first door. Factorials are the foundation for everything ahead.'
        }
      },
      {
        id: 2, level: 'LEVEL 02 · INTERMEDIATE', title: 'PERMUTATION PROTOCOL',
        brief: {
          th: 'ระบบชั้นที่สองตรวจสอบ "ลำดับ" ของรหัส เลือกและจัดเรียงด้วย P(n,r) เพื่อเจาะโปรโตคอลนี้',
          en: 'The second layer checks the ORDER of the code. Choose and arrange with P(n,r) to breach this protocol.'
        },
        topics: {
          th: ['การเรียงสับเปลี่ยน', 'ความสำคัญของลำดับ', 'สูตร P(n,r)'],
          en: ['Permutations', 'Why order matters', 'The formula P(n,r)']
        },
        success: {
          th: 'โปรโตคอลถูกเจาะแล้ว! คุณเข้าใจแล้วว่าลำดับเปลี่ยนจำนวนวิธีได้มากเพียงใด',
          en: 'Protocol breached! You now see how much order changes the number of arrangements.'
        }
      },
      {
        id: 3, level: 'LEVEL 03 · ADVANCED', title: 'HIDDEN PATTERN',
        brief: {
          th: 'รูปแบบที่ซ่อนอยู่ในเงื่อนไขของโจทย์ แยกเงื่อนไข วิเคราะห์ แล้วแบ่งเป็นหลายขั้นตอนเพื่อหารหัสที่แท้จริง',
          en: 'The pattern hides inside the problem conditions. Separate them, analyze, and solve step by step to find the real code.'
        },
        topics: {
          th: ['การวิเคราะห์โจทย์', 'การแยกเงื่อนไข', 'การประยุกต์ใช้สูตร', 'โจทย์หลายขั้นตอน'],
          en: ['Problem analysis', 'Splitting conditions', 'Applying formulas', 'Multi-step problems']
        },
        success: {
          th: 'คุณมองเห็นรูปแบบที่ซ่อนอยู่แล้ว การแยกเงื่อนไขคือทักษะสำคัญของนักวิเคราะห์',
          en: 'You found the hidden pattern. Splitting conditions is a key skill of any analyst.'
        }
      },
      {
        id: 4, level: 'LEVEL 04 · MASTER', title: 'FINAL SYSTEM',
        brief: {
          th: 'ระบบสุดท้ายรวมทุกสิ่งที่คุณเรียนมา แฟกทอเรียล P(n,r) และการวิเคราะห์ขั้นสูง ผ่านด่านนี้เพื่อปลดล็อก CYBER LOCK ทั้งหมด',
          en: 'The final system combines everything: factorials, P(n,r) and advanced analysis. Pass it to unlock CYBER LOCK entirely.'
        },
        topics: {
          th: ['แฟกทอเรียล', 'การเรียงสับเปลี่ยน P(n,r)', 'โจทย์ประยุกต์', 'การวิเคราะห์โจทย์ขั้นสูง'],
          en: ['Factorial', 'Permutation P(n,r)', 'Applied problems', 'Advanced analysis']
        },
        success: {
          th: 'ระบบสุดท้ายถูกปลดล็อกแล้ว ฉันภูมิใจในตัวคุณ',
          en: 'The final system is unlocked. I am proud of you.'
        }
      }
    ];
  
    var BADGES = [
      { id: 'first-access',      name: 'FIRST ACCESS',      test: function () { return isDone(1); } },
      { id: 'factorial-expert',  name: 'FACTORIAL EXPERT',  test: function () { return isDone(1) && isPerfect(1); } },
      { id: 'permutation-pro',   name: 'PERMUTATION PRO',   test: function () { return isDone(2); } },
      { id: 'master-analyst',    name: 'MASTER ANALYST',    test: function () { return isDone(3); } },
      { id: 'cyber-lock-master', name: 'CYBER LOCK MASTER', test: function () { return allDone(); } }
    ];
  
    var UNLOCK_LINES = ['> BYPASSING FIREWALL...', '> DECRYPTING KEY...', '> VERIFYING CODE...', '> ACCESS GRANTED'];
    var SPLASH_LINES = ['INITIALIZING SYSTEM...', 'LOADING MATH ENGINE...', 'CONNECTING TO NEXUS...', 'SYSTEM READY'];
  
    /* ---------- 2. SMALL HELPERS ---------- */
    function $(id) { return document.getElementById(id); }
    function setText(id, value) { var el = $(id); if (el) { el.textContent = String(value); } }
    function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
    function toInt(v, fallback) { var n = Math.floor(Number(v)); return isFinite(n) ? n : fallback; }
    function reducedMotion() {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    function getMission(id) {
      for (var i = 0; i < MISSIONS.length; i++) { if (MISSIONS[i].id === id) { return MISSIONS[i]; } }
      return null;
    }
  
    /* ---------- 3. STORAGE (never throws) ---------- */
    var memorySave = null;
    var Store = {
      read: function () {
        try {
          var raw = window.localStorage.getItem(STORAGE_KEY);
          return raw ? JSON.parse(raw) : memorySave;
        } catch (e) { return memorySave; }
      },
      write: function (obj) {
        memorySave = obj;
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); return true; }
        catch (e) { return false; }
      },
      clear: function () {
        memorySave = null;
        try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
      }
    };
  
    /* ---------- 4. STATE ---------- */
    function defaultState() {
      var missions = {};
      MISSIONS.forEach(function (m) { missions[m.id] = { done: false, total: 0, answered: {} }; });
      return {
        version: 1,
        name: 'AGENT',
        xp: 0,
        badges: [],
        missions: missions,
        settings: { music: true, sfx: true, volume: 60, lang: 'th' }
      };
    }
  
    function cleanName(raw) {
      var s = String(raw == null ? '' : raw).replace(/[\u0000-\u001F\u007F<>]/g, '').replace(/\s+/g, ' ').trim();
      return s.slice(0, NAME_MAX);
    }
  
    /* Merge saved data into defaults, rejecting bad types. */
    function normalizeState(raw) {
      var s = defaultState();
      if (!raw || typeof raw !== 'object') { return s; }
      var name = cleanName(raw.name);
      if (name) { s.name = name; }
      s.xp = clamp(toInt(raw.xp, 0), 0, 1000000);
      if (Array.isArray(raw.badges)) {
        s.badges = raw.badges.filter(function (b) { return BADGES.some(function (d) { return d.id === b; }); })
          .filter(function (b, i, a) { return a.indexOf(b) === i; });
      }
      if (raw.missions && typeof raw.missions === 'object') {
        MISSIONS.forEach(function (m) {
          var r = raw.missions[m.id];
          if (!r || typeof r !== 'object') { return; }
          var t = s.missions[m.id];
          t.done = r.done === true;
          t.total = clamp(toInt(r.total, 0), 0, 100);
          if (r.answered && typeof r.answered === 'object') {
            Object.keys(r.answered).forEach(function (qid) {
              var a = r.answered[qid];
              if (a && typeof a === 'object') {
                t.answered[qid] = { xp: clamp(toInt(a.xp, 0), 0, 1000), hint: a.hint === true };
              }
            });
          }
        });
      }
      if (raw.settings && typeof raw.settings === 'object') {
        var st = raw.settings;
        s.settings.music = st.music !== false;
        s.settings.sfx = st.sfx !== false;
        s.settings.volume = clamp(toInt(st.volume, 60), 0, 100);
        s.settings.lang = st.lang === 'en' ? 'en' : 'th';
      }
      return s;
    }
  
    var state = normalizeState(Store.read());
    function save() { return Store.write(state); }
    function tr(th, en) { return state.settings.lang === 'en' ? en : th; }
  
    /* ---------- 5. PROGRESS QUERIES ---------- */
    function isDone(id) { var m = state.missions[id]; return !!(m && m.done); }
    function allDone() { return MISSIONS.every(function (m) { return isDone(m.id); }); }
    function doneCount() { return MISSIONS.filter(function (m) { return isDone(m.id); }).length; }
    function isUnlocked(id) { return id === 1 || isDone(id - 1); }
    function cleanCount(id) {
      var m = state.missions[id];
      if (!m) { return 0; }
      return Object.keys(m.answered).filter(function (q) { return !m.answered[q].hint; }).length;
    }
    function isPerfect(id) {
      var m = state.missions[id];
      return !!(m && m.total > 0 && cleanCount(id) >= m.total);
    }
    function levelFromXP(xp) { return Math.floor(xp / XP_PER_LEVEL) + 1; }
    function titleNow() { return TITLES[Math.min(doneCount(), TITLES.length - 1)]; }
  
    /* ---------- 6. UI HELPERS ---------- */
    var toastTimer = null;
    function toast(message) {
      var el = $('toast');
      if (!el) { return; }
      el.textContent = message;
      el.classList.remove('is-hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.classList.add('is-hidden'); }, 2600);
    }
  
    var typeToken = 0;
    function typeText(el, text, speed) {
      if (!el) { return; }
      var token = ++typeToken;
      if (reducedMotion()) { el.textContent = text; return; }
      el.textContent = '';
      var i = 0;
      (function step() {
        if (token !== typeToken) { return; }
        el.textContent = text.slice(0, ++i);
        if (i % 3 === 0) { Sound.play('type'); }
        if (i < text.length) { setTimeout(step, speed || 16); }
      })();
    }
    function cancelTyping() { typeToken++; }
  
    var modalHandler = null;
    function closeModal() {
      var modal = $('modal');
      if (modal) { modal.classList.add('is-hidden'); }
      modalHandler = null;
    }
    function openModal(opts) {
      var modal = $('modal');
      if (!modal) { return; }
      setText('modal-title', opts.title || 'CONFIRM');
      setText('modal-message', opts.message || '');
      setText('modal-ok', opts.okText || tr('ยืนยัน', 'Confirm'));
      setText('modal-cancel', tr('ยกเลิก', 'Cancel'));
      modalHandler = typeof opts.onOk === 'function' ? opts.onOk : null;
      modal.classList.remove('is-hidden');
      var cancel = $('modal-cancel');
      if (cancel) { cancel.focus(); }
    }
  
    /* ---------- 7. SOUND ---------- */
    /* Optional sound files. The game synthesizes every sound with the Web Audio API,
       so it works with NO files at all. To use your own recordings, put them in
       assets/sounds/ and un-comment / add the matching line below.
       Names: click, type, correct, wrong, unlock, complete (effects) and music (loop).
       A name that is not listed is never requested, so there are no 404 errors. */
    var SOUND_FILES = {
      // click:    'assets/sounds/click.mp3',
      // type:     'assets/sounds/type.mp3',
      // correct:  'assets/sounds/correct.mp3',
      // wrong:    'assets/sounds/wrong.mp3',
      // unlock:   'assets/sounds/unlock.mp3',
      // complete: 'assets/sounds/complete.mp3',
      // music:    'assets/sounds/music.mp3'
    };
  
    var Sound = (function () {
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      var supported = !!AudioCtor;
      var ctx = null, master = null, sfxBus = null, musicBus = null;
      var unlocked = false;
      var musicPlaying = false, musicTimer = null, musicStep = 0;
      var files = {};              // name -> { audio, ready }
      var lastType = 0;
  
      var MUSIC_STEP_MS = 230;
      var ROOTS = [110, 130.81, 98, 87.31];             // A2 C3 G2 F2
      var ARP = [1, 1.2, 1.5, 2, 1.5, 1.2, 1, 1.2];     // minor arpeggio ratios
  
      function volume() { return clamp(toInt(state.settings.volume, 60), 0, 100) / 100; }
  
      function ensureContext() {
        if (!supported) { return null; }
        if (ctx) { return ctx; }
        try {
          ctx = new AudioCtor();
          master = ctx.createGain();
          sfxBus = ctx.createGain();
          musicBus = ctx.createGain();
          sfxBus.connect(master);
          musicBus.connect(master);
          master.connect(ctx.destination);
          applyVolume();
        } catch (e) { ctx = null; supported = false; }
        return ctx;
      }
  
      function applyVolume() {
        if (!ctx) { return; }
        var v = volume();
        master.gain.setTargetAtTime(v * 0.9, ctx.currentTime, 0.02);
        musicBus.gain.setValueAtTime(0.45, ctx.currentTime);
        sfxBus.gain.setValueAtTime(1, ctx.currentTime);
      }
  
      /* ----- synthesis helpers ----- */
      function tone(freq, t0, dur, type, peak, bus) {
        var osc = ctx.createOscillator(), amp = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        amp.gain.setValueAtTime(0.0001, t0);
        amp.gain.exponentialRampToValueAtTime(peak, t0 + 0.01);
        amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(amp); amp.connect(bus);
        osc.start(t0); osc.stop(t0 + dur + 0.03);
      }
      function sweep(f0, f1, t0, dur, type, peak, bus) {
        var osc = ctx.createOscillator(), amp = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f0, t0);
        osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
        amp.gain.setValueAtTime(0.0001, t0);
        amp.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
        amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(amp); amp.connect(bus);
        osc.start(t0); osc.stop(t0 + dur + 0.03);
      }
  
      var SYNTH = {
        click: function (t) { tone(880, t, 0.05, 'square', 0.10, sfxBus); },
        type: function (t) { tone(1800, t, 0.02, 'square', 0.04, sfxBus); },
        correct: function (t) {
          [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, t + i * 0.08, 0.2, 'triangle', 0.22, sfxBus); });
        },
        wrong: function (t) {
          sweep(220, 110, t, 0.35, 'sawtooth', 0.18, sfxBus);
          sweep(207, 104, t, 0.35, 'square', 0.08, sfxBus);
        },
        unlock: function (t) {
          sweep(200, 1200, t, 0.5, 'sawtooth', 0.10, sfxBus);
          [523.25, 659.25, 783.99].forEach(function (f) { tone(f, t + 0.55, 0.7, 'triangle', 0.18, sfxBus); });
        },
        complete: function (t) {
          [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5].forEach(function (f, i) {
            tone(f, t + i * 0.12, 0.28, 'square', 0.10, sfxBus);
            tone(f / 2, t + i * 0.12, 0.28, 'triangle', 0.12, sfxBus);
          });
        }
      };
  
      /* ----- optional files ----- */
      function registerFile(name, url, isMusic) {
        try {
          var audio = new Audio();
          audio.preload = 'auto';
          if (isMusic) { audio.loop = true; }
          var entry = { audio: audio, ready: false };
          audio.addEventListener('canplaythrough', function () {
            entry.ready = true;
            if (isMusic) { refresh(); }
          });
          audio.addEventListener('error', function () { entry.ready = false; });
          audio.src = url;
          files[name] = entry;
        } catch (e) { /* ignore: synth fallback */ }
      }
  
      /* ----- music ----- */
      function musicTick() {
        if (!musicPlaying || !ctx) { return; }
        var t = ctx.currentTime + 0.05;
        var bar = Math.floor(musicStep / 8) % ROOTS.length;
        var root = ROOTS[bar], i = musicStep % 8;
        if (i % 2 === 0) { tone(root, t, 0.42, 'sine', 0.30, musicBus); }
        tone(root * 4 * ARP[i], t, 0.2, 'triangle', 0.10, musicBus);
        if (i === 0) { tone(root * 2, t, 1.6, 'sine', 0.08, musicBus); }
        musicStep++;
        musicTimer = setTimeout(musicTick, MUSIC_STEP_MS);
      }
  
      function startMusic() {
        if (musicPlaying) { return; }
        var f = files.music;
        if (f && f.ready) {
          try {
            f.audio.volume = clamp(volume() * 0.5, 0, 1);
            var p = f.audio.play();
            if (p && p.catch) { p.catch(function () { /* blocked: stays silent */ }); }
            musicPlaying = true;
          } catch (e) { /* fall through to synth */ }
          if (musicPlaying) { return; }
        }
        var c = ensureContext();
        if (!c) { return; }
        musicPlaying = true;
        musicStep = 0;
        musicTick();
      }
  
      function stopMusic() {
        musicPlaying = false;
        clearTimeout(musicTimer);
        musicTimer = null;
        var f = files.music;
        if (f) { try { f.audio.pause(); } catch (e) { /* ignore */ } }
      }
  
      /* ----- public ----- */
      function play(name) {
        try {
          if (!state.settings.sfx || !unlocked) { return; }
          if (name === 'type') {
            var now = Date.now();
            if (now - lastType < 45) { return; }
            lastType = now;
          }
          var f = files[name];
          if (f && f.ready) {
            var a = f.audio.cloneNode();
            a.volume = volume();
            var pr = a.play();
            if (pr && pr.catch) { pr.catch(function () { /* ignore */ }); }
            return;
          }
          var c = ensureContext();
          if (!c || !SYNTH[name]) { return; }
          if (c.state === 'suspended') { c.resume(); }
          SYNTH[name](c.currentTime + 0.01);
        } catch (e) { /* sound must never break the game */ }
      }
  
      function refresh() {
        try {
          applyVolume();
          var f = files.music;
          if (f && musicPlaying && f.ready) { f.audio.volume = clamp(volume() * 0.5, 0, 1); }
          var hidden = typeof document !== 'undefined' && document.hidden;
          if (unlocked && state.settings.music && !hidden) {
            if (ctx && ctx.state === 'suspended') { ctx.resume(); }
            startMusic();
          } else { stopMusic(); }
        } catch (e) { /* ignore */ }
      }
  
      /* Must be called from a user gesture (browsers block audio before one). */
      function unlock() {
        if (unlocked) { return; }
        unlocked = true;
        try {
          var c = ensureContext();
          if (c && c.state === 'suspended') { c.resume(); }
        } catch (e) { /* ignore */ }
        refresh();
      }
  
      function init() {
        Object.keys(SOUND_FILES).forEach(function (name) {
          if (typeof SOUND_FILES[name] === 'string' && SOUND_FILES[name]) { registerFile(name, SOUND_FILES[name], name === 'music'); }
        });
        document.addEventListener('visibilitychange', refresh);
      }
  
      function debug() {
        var ready = {};
        Object.keys(files).forEach(function (k) { ready[k] = files[k].ready; });
        return { supported: supported, unlocked: unlocked, ctxState: ctx ? ctx.state : 'none', musicPlaying: musicPlaying, files: ready };
      }
  
      return {
        play: play, refresh: refresh, unlock: unlock, init: init, debug: debug,
        useFile: function (name, url) { registerFile(String(name), String(url), name === 'music'); }
      };
    })();
  
    /* ---------- 8. HUD / RENDERERS ---------- */
    function renderHud() {
      var xp = state.xp;
      setText('hud-level', levelFromXP(xp));
      setText('hud-xp', xp);
      var fill = $('hud-xp-fill');
      if (fill) { fill.style.width = ((xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100) + '%'; }
      var btn = $('btn-sound');
      if (btn) {
        var on = state.settings.music || state.settings.sfx;
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.textContent = '♪';
      }
    }
  
    function renderMenu() {
      setText('menu-player-name', state.name);
    }
  
    function renderProfile() {
      var input = $('input-player-name');
      if (input) { input.value = state.name; }
      setText('profile-title', titleNow());
      setText('profile-level', levelFromXP(state.xp));
      setText('profile-xp', state.xp);
      setText('profile-missions', doneCount() + ' / ' + MISSIONS.length);
      setText('profile-badges', state.badges.length + ' / ' + BADGES.length);
      setText('profile-name-msg', '');
    }
  
    function renderMissionSelect() {
      MISSIONS.forEach(function (m) {
        var card = document.querySelector('.mission-card[data-mission="' + m.id + '"]');
        if (!card) { return; }
        var locked = !isUnlocked(m.id);
        var done = isDone(m.id);
        card.classList.toggle('is-locked', locked);
        card.classList.toggle('is-complete', done);
        var status = card.querySelector('.mission-status');
        if (status) { status.textContent = locked ? 'LOCKED' : (done ? 'COMPLETE' : 'UNLOCKED'); }
        var btn = card.querySelector('[data-start-mission]');
        if (btn) {
          btn.setAttribute('aria-disabled', locked ? 'true' : 'false');
          btn.textContent = done ? tr('เล่นอีกครั้ง', 'Replay') : tr('เข้าสู่ภารกิจ', 'Enter mission');
        }
      });
    }
  
    function renderAchievements() {
      BADGES.forEach(function (b) {
        var el = document.querySelector('.badge[data-badge="' + b.id + '"]');
        if (el) { el.classList.toggle('is-locked', state.badges.indexOf(b.id) === -1); }
      });
    }
  
    function renderSettings() {
      var s = state.settings;
      var music = $('toggle-music'), sfx = $('toggle-sfx'), vol = $('volume-range'), lang = $('select-lang');
      if (music) { music.checked = s.music; }
      if (sfx) { sfx.checked = s.sfx; }
      if (vol) { vol.value = s.volume; }
      if (lang) { lang.value = s.lang; }
    }
  
    function renderBriefing() {
      var m = getMission(game.missionId);
      if (!m) { showScreen('mission-select'); return; }
      setText('briefing-level', m.level);
      setText('briefing-title', m.title);
      var list = $('briefing-topics');
      if (list) {
        list.textContent = '';
        (state.settings.lang === 'en' ? m.topics.en : m.topics.th).forEach(function (t) {
          var li = document.createElement('li');
          li.textContent = t;
          list.appendChild(li);
        });
      }
      typeText($('briefing-text'), 'NEXUS: ' + (state.settings.lang === 'en' ? m.brief.en : m.brief.th), 14);
    }
  
    function renderTerminal() {
      var m = getMission(game.missionId);
      if (!m) { showScreen('mission-select'); return; }
      setText('term-mission', 'LV' + m.id + ' · ' + m.title);
      Quiz.render();
    }
  
    function renderSuccess() {
      var r = game.lastResult;
      if (!r) { showScreen('mission-select'); return; }
      Sound.play('complete');
      var m = getMission(r.missionId);
      setText('success-mission', m ? m.title : '');
      setText('success-xp', r.xp);
      setText('success-clean', r.clean + ' / ' + r.total);
      setText('success-badge', r.newBadges.length ? r.newBadges.join(', ') : '-');
      var nextBtn = $('btn-success-next');
      if (nextBtn) {
        nextBtn.textContent = r.missionId === MISSIONS.length ? tr('ผลลัพธ์สุดท้าย →', 'Final result →') : tr('ภารกิจถัดไป →', 'Next mission →');
      }
      if (m) { typeText($('success-nexus'), 'NEXUS: ' + (state.settings.lang === 'en' ? m.success.en : m.success.th), 14); }
    }
  
    function renderFinal() {
      Sound.play('complete');
      setText('final-name', state.name);
      setText('final-xp', state.xp);
      setText('final-level', levelFromXP(state.xp));
      setText('final-badges', state.badges.length + ' / ' + BADGES.length);
      typeText($('final-nexus'), 'NEXUS: ' + tr(
        'คุณทำสำเร็จแล้ว ทุกระบบถูกปลดล็อก ยินดีต้อนรับ CYBER LOCK MASTER',
        'You did it. Every system is unlocked. Welcome, CYBER LOCK MASTER.'), 14);
    }
  
    var RENDERERS = {
      'main-menu': renderMenu,
      'learning-center': function () { Nexus.renderLessons(); },
      'ai-mentor': function () { Nexus.renderChat(); },
      'player-profile': renderProfile,
      'mission-select': renderMissionSelect,
      'achievements': renderAchievements,
      'settings': renderSettings,
      'mission-briefing': renderBriefing,
      'mission-terminal': renderTerminal,
      'mission-success': renderSuccess,
      'final-result': renderFinal
    };
  
    /* ---------- 9. ROUTER ---------- */
    var currentScreen = 'splash';
    var unlockTimers = [];
    function clearUnlockTimers() { unlockTimers.forEach(clearTimeout); unlockTimers = []; }
  
    function showScreen(id) {
      var target = $(id);
      if (!target || !target.classList.contains('screen')) { return false; }
      if (id === 'final-result' && !allDone()) {
        toast(tr('ต้องผ่านครบทั้ง 4 ภารกิจก่อน', 'Complete all 4 missions first'));
        id = 'mission-select';
        target = $(id);
      }
      cancelTyping();
      clearUnlockTimers();
      document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('is-active'); });
      target.classList.add('is-active');
      currentScreen = id;
      var hud = $('hud');
      if (hud) { hud.classList.toggle('is-hidden', id === 'splash'); }
      window.scrollTo(0, 0);
      var render = RENDERERS[id];
      if (render) { render(); }
      return true;
    }
  
    /* ---------- 10. GAME LOGIC ---------- */
    var game = { missionId: null, session: null, lastResult: null };
  
    /* XP earned during the current run of a mission. An unfinished mission keeps
       what was already earned (so resuming does not lose it); a replay starts at 0. */
    function newSession(missionId) {
      var m = state.missions[missionId], xp = 0;
      if (m && !m.done) {
        Object.keys(m.answered).forEach(function (q) { xp += m.answered[q].xp; });
      }
      return { missionId: missionId, xp: xp };
    }
  
    function selectMission(id) {
      var m = getMission(id);
      if (!m) { return; }
      if (!isUnlocked(id)) {
        var prev = getMission(id - 1);
        toast(tr('ล็อกอยู่ — ผ่านภารกิจ "' + (prev ? prev.title : '') + '" ก่อน',
                 'Locked — complete "' + (prev ? prev.title : '') + '" first'));
        Sound.play('wrong');
        return;
      }
      game.missionId = id;
      game.session = newSession(id);
      Sound.play('click');
      showScreen('mission-briefing');
    }
  
    function beginMission() {
      if (!game.missionId) { showScreen('mission-select'); return; }
      var quiz = window.CyberLock && window.CyberLock.Quiz;
      if (quiz && typeof quiz.start === 'function') {
        quiz.start(game.missionId);
      } else {
        toast(tr('คลังโจทย์จะเปิดใช้ใน PHASE 4', 'Question bank arrives in PHASE 4'));
      }
    }
  
    function evaluateBadges() {
      var gained = [];
      BADGES.forEach(function (b) {
        if (state.badges.indexOf(b.id) === -1 && b.test()) {
          state.badges.push(b.id);
          gained.push(b.name);
        }
      });
      return gained;
    }
  
    /* Award XP for one question — each question pays out only once, ever. */
    function awardQuestion(missionId, questionId, usedHint) {
      var m = state.missions[missionId];
      var qid = String(questionId);
      if (!m || !qid || m.answered[qid]) { return 0; }
      var xp = usedHint ? REWARDS.withHint : REWARDS.firstTry;
      m.answered[qid] = { xp: xp, hint: !!usedHint };
      state.xp += xp;
      if (game.session && game.session.missionId === missionId) { game.session.xp += xp; }
      save();
      renderHud();
      return xp;
    }
  
    /* Complete a mission — the bonus is paid only the first time. */
    function completeMission(missionId, totalQuestions) {
      var m = state.missions[missionId];
      var total = toInt(totalQuestions, 0);
      if (!m || total < 1) { return { ok: false, reason: 'invalid' }; }
      if (Object.keys(m.answered).length < total) { return { ok: false, reason: 'unanswered' }; }
      var first = !m.done;
      var bonus = 0;
      if (first) {
        m.done = true;
        m.total = total;
        bonus = missionId === MISSIONS.length ? REWARDS.finalBonus : REWARDS.missionBonus;
        state.xp += bonus;
      }
      var newBadges = evaluateBadges();
      save();
      renderHud();
      var sessionXp = (game.session && game.session.missionId === missionId) ? game.session.xp : 0;
      game.lastResult = {
        missionId: missionId, first: first, bonus: bonus, xp: sessionXp + bonus,
        clean: cleanCount(missionId), total: m.total || total, newBadges: newBadges
      };
      return { ok: true, result: game.lastResult };
    }
  
    /* Unlock animation, then the success screen. */
    function runUnlockSequence(onDone) {
      showScreen('unlock-animation');
      var screen = $('unlock-animation');
      var btn = $('btn-unlock-continue');
      var text = $('unlock-text');
      if (screen) { screen.classList.remove('is-open'); }
      if (btn) { btn.classList.add('is-hidden'); }
      Sound.play('unlock');
      var delay = reducedMotion() ? 50 : 650;
      UNLOCK_LINES.forEach(function (line, i) {
        unlockTimers.push(setTimeout(function () {
          if (text) { text.textContent = line; }
          if (i === UNLOCK_LINES.length - 1) {
            if (screen) { screen.classList.add('is-open'); }
            if (btn) { btn.classList.remove('is-hidden'); btn.focus(); }
          }
        }, delay * (i + 1)));
      });
      game.afterUnlock = onDone;
    }
  
    function finishMission(missionId, totalQuestions) {
      var res = completeMission(missionId, totalQuestions);
      if (!res.ok) { return res; }
      runUnlockSequence(function () { showScreen('mission-success'); });
      return res;
    }
  
    function goNextAfterSuccess() {
      var r = game.lastResult;
      if (!r) { showScreen('mission-select'); return; }
      if (r.missionId >= MISSIONS.length) { showScreen('final-result'); return; }
      selectMission(r.missionId + 1);
    }
  
    /* =====================================================
       PHASE 4 — MATH ENGINE
       All answers are computed with BigInt; nothing is hard-coded.
       ===================================================== */
    var MathEngine = (function () {
      var MAX_N = 25;
  
      function assertInt(v, name) {
        if (typeof v !== 'number' || !isFinite(v) || Math.floor(v) !== v) {
          throw new TypeError(name + ' must be an integer');
        }
      }
  
      /* n! with 0! = 1. Throws on negative / non-integer / too large n. */
      function factorial(n) {
        assertInt(n, 'n');
        if (n < 0) { throw new RangeError('n must be >= 0'); }
        if (n > MAX_N) { throw new RangeError('n must be <= ' + MAX_N); }
        var result = 1n;
        for (var i = 2; i <= n; i++) { result *= BigInt(i); }
        return result;
      }
  
      /* P(n,r) = n! / (n-r)!  — requires 0 <= r <= n. */
      function permutation(n, r) {
        assertInt(n, 'n'); assertInt(r, 'r');
        if (n < 0 || r < 0) { throw new RangeError('n and r must be >= 0'); }
        if (r > n) { throw new RangeError('r must not exceed n'); }
        return factorial(n) / factorial(n - r);
      }
  
      function descending(from, count) {
        var out = [];
        for (var i = 0; i < count; i++) { out.push(from - i); }
        return out;
      }
      function abbreviate(terms, limitFull) {
        if (terms.length <= limitFull) { return terms.join(' × '); }
        return terms[0] + ' × ' + terms[1] + ' × ' + terms[2] + ' × … × ' + terms[terms.length - 1];
      }
      /* "5 × 4 × 3 × 2 × 1" */
      function expandFactorial(n) {
        assertInt(n, 'n');
        if (n <= 1) { return '1'; }
        return abbreviate(descending(n, n), 8);
      }
      /* r terms counting down from n, e.g. P(7,3) -> "7 × 6 × 5" */
      function expandPermutation(n, r) {
        assertInt(n, 'n'); assertInt(r, 'r');
        if (r <= 0) { return '1'; }
        return abbreviate(descending(n, r), 8);
      }
  
      /* Student input -> BigInt, or null when it is not a plain non-negative integer. */
      function parseAnswer(text) {
        var s = String(text == null ? '' : text).replace(/[,\s]/g, '');
        if (!/^\d{1,25}$/.test(s)) { return null; }
        return BigInt(s);
      }
      function checkAnswer(input, expected) {
        var p = parseAnswer(input);
        return p !== null && p === expected;
      }
      function format(big) { return big.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  
      return {
        MAX_N: MAX_N, factorial: factorial, permutation: permutation,
        expandFactorial: expandFactorial, expandPermutation: expandPermutation,
        parseAnswer: parseAnswer, checkAnswer: checkAnswer, format: format
      };
    })();
  
    /* =====================================================
       PHASE 4 — QUESTION BANK
       Each question = {type, params}. The builder derives the answer,
       hints, 7-step solution and common-mistake diagnoses from the params.
       ===================================================== */
    var Bank = (function () {
      var F = MathEngine.factorial, P = MathEngine.permutation, fmt = MathEngine.format;
      var expF = MathEngine.expandFactorial, expP = MathEngine.expandPermutation;
  
      function L(th, en) { return { th: th, en: en }; }
      function pick(o) { return o[state.settings.lang === 'en' ? 'en' : 'th']; }
      function same(s) { return L(s, s); }
      function letters(count) {
        var out = [];
        for (var i = 0; i < count; i++) { out.push(String.fromCharCode(65 + i)); }
        return out;
      }
      function product(list) { return list.reduce(function (a, b) { return a * b; }, 1n); }
      function factList(list) { return list.map(function (n) { return n + '!'; }); }
  
      function mkSteps(o) {
        return [
          { name: L('อ่านโจทย์', 'Read the problem'), body: L('', '') },
          { name: L('วิเคราะห์ข้อมูล', 'Analyze the data'), body: o.analyze },
          { name: L('ระบุสิ่งที่โจทย์ต้องการ', 'Identify the goal'), body: o.goal },
          { name: L('เลือกสูตร', 'Choose the formula'), body: o.formula },
          { name: L('แทนค่า', 'Substitute values'), body: o.sub },
          { name: L('คำนวณ', 'Calculate'), body: o.calc },
          { name: L('สรุปคำตอบ', 'Conclude'), body: o.concl }
        ];
      }
      function addTrap(list, value, answer, th, en) {
        if (value >= 0n && value !== answer) { list.push({ value: value, th: th, en: en }); }
      }
  
      var BUILDERS = {
  
        /* ----- counting principle ----- */
        multiply: function (p) {
          var f = p.factors, ans = product(f.map(BigInt));
          var run = [], acc = 1n, steps = [];
          f.forEach(function (x, i) {
            acc *= BigInt(x);
            if (i > 0) { steps.push(run[run.length - 1] + ' × ' + x + ' = ' + fmt(acc)); }
            run.push(fmt(acc));
          });
          var sum = f.reduce(function (a, b) { return a + b; }, 0);
          var traps = [];
          addTrap(traps, BigInt(sum), ans,
            'คุณน่าจะ "บวก" จำนวนตัวเลือก (' + f.join(' + ') + ' = ' + sum + ') แต่การเลือกต่อเนื่องกันต้อง "คูณ"',
            'It looks like you ADDED the options (' + f.join(' + ') + ' = ' + sum + '). Consecutive choices are MULTIPLIED.');
          return {
            answer: ans, traps: traps, visual: f.join(' × ') + ' = ?',
            hints: [
              L('หลักการคูณ: ถ้าทำงานแรกได้ a วิธี และงานที่สองได้ b วิธี ทำต่อเนื่องกันได้ a × b วิธี',
                'Multiplication principle: if task 1 has a ways and task 2 has b ways, doing both gives a × b ways.'),
              L('นับจำนวนตัวเลือกของแต่ละขั้นตอน แล้วนำมาคูณกัน', 'Count the options at each step, then multiply them.'),
              L('ลองคำนวณ ' + f.join(' × '), 'Try computing ' + f.join(' × '))
            ],
            steps: mkSteps({
              analyze: L('มี ' + f.length + ' ขั้นตอนที่เลือกต่อเนื่องกัน ตัวเลือกของแต่ละขั้นตอนคือ ' + f.join(', '),
                         'There are ' + f.length + ' consecutive choices with ' + f.join(', ') + ' options.'),
              goal: L('หาจำนวนวิธีเลือกทั้งหมด', 'Find the total number of ways.'),
              formula: L('หลักการคูณ: วิธีทั้งหมด = n₁ × n₂ × … × nₖ', 'Multiplication principle: total = n₁ × n₂ × … × nₖ'),
              sub: same('วิธีทั้งหมด / total = ' + f.join(' × ')),
              calc: same(steps.join(',  ')),
              concl: L('ตอบ ' + fmt(ans) + ' วิธี', 'Answer: ' + fmt(ans) + ' ways')
            })
          };
        },
  
        /* ----- n! ----- */
        factorial: function (p) {
          var n = p.n, ans = F(n), traps = [];
          addTrap(traps, BigInt(n * (n + 1) / 2), ans,
            'คุณน่าจะ "บวก" 1 + 2 + … + ' + n + ' แต่แฟกทอเรียลคือการ "คูณ"',
            'You seem to have ADDED 1 + 2 + … + ' + n + '. A factorial is a PRODUCT.');
          return {
            answer: ans, traps: traps, visual: n + '! = ?',
            hints: [
              L('n! คือผลคูณของจำนวนเต็มบวกทุกตัวตั้งแต่ n ลงมาถึง 1', 'n! is the product of every positive integer from n down to 1.'),
              same('n! = n × (n−1) × … × 2 × 1'),
              L('ลองคูณ ' + expF(n), 'Try multiplying ' + expF(n))
            ],
            steps: mkSteps({
              analyze: L('โจทย์ให้ n = ' + n, 'Given n = ' + n),
              goal: L('หาค่าของ ' + n + '!', 'Find the value of ' + n + '!'),
              formula: L('n! = n × (n−1) × … × 1 โดยกำหนด 0! = 1', 'n! = n × (n−1) × … × 1, and 0! = 1 by definition'),
              sub: same(n + '! = ' + expF(n)),
              calc: same(n + '! = ' + expF(n) + ' = ' + fmt(ans)),
              concl: L('ตอบ ' + n + '! = ' + fmt(ans), 'Answer: ' + n + '! = ' + fmt(ans))
            })
          };
        },
  
        /* ----- 0! + 4! ... ----- */
        factorialSum: function (p) {
          var t = p.terms, vals = t.map(F), ans = vals.reduce(function (a, b) { return a + b; }, 0n);
          var traps = [];
          if (t.indexOf(0) !== -1) {
            var wrong = t.reduce(function (a, n) { return a + (n === 0 ? 0n : F(n)); }, 0n);
            addTrap(traps, wrong, ans, 'คุณน่าจะคิดว่า 0! = 0 แต่ตามนิยาม 0! = 1',
                    'You may have treated 0! as 0, but by definition 0! = 1.');
          }
          var expr = factList(t).join(' + ');
          return {
            answer: ans, traps: traps, visual: expr + ' = ?',
            hints: [
              L('หาค่าแฟกทอเรียลของแต่ละพจน์ก่อน แล้วค่อยบวกกัน', 'Evaluate each factorial first, then add them.'),
              L('จำไว้ว่า 0! = 1 (นิยาม)', 'Remember 0! = 1 (by definition).'),
              L(t.map(function (n) { return n + '! = ' + expF(n); }).join('   ,   '), t.map(function (n) { return n + '! = ' + expF(n); }).join('   ,   '))
            ],
            steps: mkSteps({
              analyze: L('มี ' + t.length + ' พจน์: ' + factList(t).join(', '), 'There are ' + t.length + ' terms: ' + factList(t).join(', ')),
              goal: L('หาค่าของ ' + expr, 'Find the value of ' + expr),
              formula: L('n! = n × (n−1) × … × 1 และ 0! = 1', 'n! = n × (n−1) × … × 1 and 0! = 1'),
              sub: same(t.map(function (n) { return n + '! = ' + fmt(F(n)); }).join(',  ')),
              calc: same(vals.map(fmt).join(' + ') + ' = ' + fmt(ans)),
              concl: L('ตอบ ' + fmt(ans), 'Answer: ' + fmt(ans))
            })
          };
        },
  
        /* ----- (a! × …) ÷ (b! × …) ----- */
        factorialRatio: function (p) {
          var num = product(p.num.map(F)), den = product(p.den.map(F));
          if (num % den !== 0n) { throw new Error('factorialRatio must divide exactly'); }
          var ans = num / den, traps = [];
          var single = p.num.length === 1 && p.den.length === 1;
          if (single) {
            addTrap(traps, BigInt(p.num[0] - p.den[0]), ans, 'การหารแฟกทอเรียลไม่ใช่การลบตัวเลขกัน (' + p.num[0] + ' − ' + p.den[0] + ')',
                    'Dividing factorials is not subtracting the numbers (' + p.num[0] + ' − ' + p.den[0] + ').');
          } else {
            var partial = product(p.num.map(F)) / product(p.den.slice(0, -1).map(F));
            addTrap(traps, partial, ans, 'คุณน่าจะลืมหารด้วย ' + p.den[p.den.length - 1] + '! ตัวสุดท้าย',
                    'You probably forgot to divide by the last ' + p.den[p.den.length - 1] + '!.');
          }
          var top = factList(p.num).join(' × '), bottom = factList(p.den).join(' × ');
          var expr = top + ' ÷ ' + (p.den.length > 1 ? '(' + bottom + ')' : bottom);
          var calc;
          if (single && p.num[0] > p.den[0]) {
            var a = p.num[0], b = p.den[0];
            calc = same(a + '! ÷ ' + b + '! = ' + MathEngine.expandPermutation(a, a - b) + ' = ' + fmt(ans) + '   (ตัด/cancel ' + b + '!)');
          } else {
            calc = same(fmt(num) + ' ÷ ' + fmt(den) + ' = ' + fmt(ans));
          }
          return {
            answer: ans, traps: traps, visual: expr + ' = ?',
            hints: [
              L('ตัดตัวคูณที่ซ้ำกันของเศษและส่วนก่อนคูณ จะคำนวณง่ายกว่า', 'Cancel common factors between numerator and denominator before multiplying.'),
              L('a! ÷ b! = a × (a−1) × … × (b+1) เมื่อ a > b', 'a! ÷ b! = a × (a−1) × … × (b+1) when a > b.'),
              L('หาค่าแฟกทอเรียลแต่ละตัว: ' + p.num.concat(p.den).map(function (n) { return n + '! = ' + fmt(F(n)); }).join(', '),
                'Evaluate each factorial: ' + p.num.concat(p.den).map(function (n) { return n + '! = ' + fmt(F(n)); }).join(', '))
            ],
            steps: mkSteps({
              analyze: L('เศษคือ ' + top + ' ส่วนคือ ' + bottom, 'Numerator: ' + top + ', denominator: ' + bottom),
              goal: L('หาค่าของ ' + expr, 'Find the value of ' + expr),
              formula: L('ใช้นิยาม n! และตัดตัวร่วม: a! ÷ b! = a × (a−1) × … × (b+1)', 'Use the definition of n! and cancel: a! ÷ b! = a × (a−1) × … × (b+1)'),
              sub: same(p.num.concat(p.den).map(function (n) { return n + '! = ' + fmt(F(n)); }).join(',  ')),
              calc: calc,
              concl: L('ตอบ ' + fmt(ans), 'Answer: ' + fmt(ans))
            })
          };
        },
  
        /* ----- arrange n different things in a row ----- */
        arrangeAll: function (p) {
          var n = p.n, ans = F(n), traps = [];
          addTrap(traps, BigInt(n) ** BigInt(n), ans,
            'ของแต่ละชิ้นใช้ได้เพียงครั้งเดียว จึงเลือกซ้ำไม่ได้ (ไม่ใช่ ' + n + '^' + n + ')',
            'Each item can be used only once, so choices cannot repeat (not ' + n + '^' + n + ').');
          var slots = [];
          for (var i = 0; i < n; i++) { slots.push(n - i); }
          return {
            answer: ans, traps: traps, visual: letters(n).join(' ') + '  →  ?',
            hints: [
              L('คิดทีละตำแหน่ง: ตำแหน่งแรกเลือกได้กี่แบบ ตำแหน่งต่อไปเหลือกี่แบบ', 'Fill one position at a time: how many choices for the first, then the next?'),
              L('จัดเรียง n สิ่งที่แตกต่างกันทั้งหมด = n!', 'Arranging n different things in a row = n!'),
              L('จำนวนตัวเลือกแต่ละตำแหน่ง: ' + slots.join(' × '), 'Choices per position: ' + slots.join(' × '))
            ],
            steps: mkSteps({
              analyze: L('มีของต่างกัน ' + n + ' ชิ้น ต้องจัดลงทั้ง ' + n + ' ตำแหน่ง ใช้แต่ละชิ้นครั้งเดียว',
                         'There are ' + n + ' different items to place in all ' + n + ' positions, each used once.'),
              goal: L('หาจำนวนวิธีจัดเรียงทั้งหมด', 'Find the number of arrangements.'),
              formula: L('จัดเรียง n สิ่งต่างกัน = n × (n−1) × … × 1 = n!', 'Arranging n different items = n × (n−1) × … × 1 = n!'),
              sub: same(n + '! = ' + slots.join(' × ')),
              calc: same(n + '! = ' + fmt(ans)),
              concl: L('ตอบ ' + fmt(ans) + ' วิธี', 'Answer: ' + fmt(ans) + ' ways')
            })
          };
        },
  
        /* ----- P(n,r) ----- */
        perm: function (p) {
          var n = p.n, r = p.r, ans = P(n, r), traps = [];
          addTrap(traps, ans / F(r), ans, 'คุณน่าจะไม่ได้คิดเรื่อง "ลำดับ" (ได้คำตอบที่น้อยเกินไป) โจทย์นี้ลำดับสำคัญ จึงต้องใช้ P(n,r)',
                  'You seem to have ignored ORDER (answer too small). Order matters here, so use P(n,r).');
          addTrap(traps, BigInt(n) ** BigInt(r), ans, 'คุณน่าจะนับแบบเลือกซ้ำได้ (' + n + '^' + r + ') แต่โจทย์นี้ใช้ซ้ำไม่ได้',
                  'You counted with repetition (' + n + '^' + r + ') but items cannot repeat here.');
          return {
            answer: ans, traps: traps, visual: 'P(' + n + ',' + r + ') = ?',
            hints: [
              L('การเรียงสับเปลี่ยน คือเลือก r ชิ้นจาก n ชิ้นโดย "ลำดับมีความสำคัญ"', 'A permutation picks r items out of n where ORDER matters.'),
              same('P(n,r) = n! ÷ (n−r)!'),
              L('ที่นี่ n = ' + n + ', r = ' + r + ' จึงได้ ' + n + '! ÷ ' + (n - r) + '! = ' + expP(n, r),
                'Here n = ' + n + ', r = ' + r + ', so ' + n + '! ÷ ' + (n - r) + '! = ' + expP(n, r))
            ],
            steps: mkSteps({
              analyze: L('n = ' + n + ' (จำนวนทั้งหมด), r = ' + r + ' (จำนวนที่เลือกมาเรียง), ไม่ซ้ำ และลำดับสำคัญ',
                         'n = ' + n + ' (total), r = ' + r + ' (chosen and arranged), no repeats, order matters.'),
              goal: L('หาจำนวนวิธีเรียงสับเปลี่ยน P(' + n + ',' + r + ')', 'Find the number of permutations P(' + n + ',' + r + ').'),
              formula: L('P(n,r) = n! ÷ (n−r)!  เมื่อ 0 ≤ r ≤ n', 'P(n,r) = n! ÷ (n−r)!  for 0 ≤ r ≤ n'),
              sub: same('P(' + n + ',' + r + ') = ' + n + '! ÷ (' + n + '−' + r + ')! = ' + n + '! ÷ ' + (n - r) + '!'),
              calc: L('ตัด ' + (n - r) + '! ที่ซ้ำกันของเศษและส่วน เหลือ ' + expP(n, r) + ' = ' + fmt(ans),
                      'Cancel the common ' + (n - r) + '! to leave ' + expP(n, r) + ' = ' + fmt(ans)),
              concl: L('ตอบ ' + fmt(ans) + ' วิธี', 'Answer: ' + fmt(ans) + ' ways')
            })
          };
        },
  
        /* ----- find n such that P(n,r) = target ----- */
        solveN: function (p) {
          var r = p.r, target = BigInt(p.target), found = [], tries = [];
          for (var n = r; n <= MathEngine.MAX_N; n++) {
            var v = P(n, r);
            tries.push('n = ' + n + ' → ' + fmt(v));
            if (v === target) { found.push(n); }
            if (v >= target) { break; }
          }
          if (found.length !== 1) { throw new Error('solveN needs exactly one solution'); }
          var ans = BigInt(found[0]);
          var sym = [];
          for (var i = 0; i < r; i++) { sym.push(i === 0 ? 'n' : '(n−' + i + ')'); }
          var symText = sym.join(' × ');
          return {
            answer: ans, traps: [], visual: 'P(n,' + r + ') = ' + fmt(target),
            hints: [
              L('เขียน P(n,' + r + ') ในรูปผลคูณ: ' + symText, 'Write P(n,' + r + ') as a product: ' + symText),
              L('หาจำนวนเต็มที่ทำให้ผลคูณเท่ากับ ' + fmt(target) + ' (ลองค่า n ใกล้ ' + Math.round(Math.pow(Number(target), 1 / r)) + ')',
                'Find the integer making the product equal ' + fmt(target) + ' (try n near ' + Math.round(Math.pow(Number(target), 1 / r)) + ')'),
              L('ลองแทน n ไล่จาก ' + r + ' ขึ้นไปทีละ 1 จนผลเท่ากับ ' + fmt(target), 'Substitute n from ' + r + ' upward until the product is ' + fmt(target))
            ],
            steps: mkSteps({
              analyze: L('ไม่ทราบค่า n แต่ทราบว่า r = ' + r + ' และ P(n,' + r + ') = ' + fmt(target),
                         'n is unknown; we know r = ' + r + ' and P(n,' + r + ') = ' + fmt(target)),
              goal: L('หาค่า n', 'Find n.'),
              formula: L('P(n,r) = n! ÷ (n−r)! = ' + symText, 'P(n,r) = n! ÷ (n−r)! = ' + symText),
              sub: same(symText + ' = ' + fmt(target)),
              calc: same(tries.slice(-4).join(';   ') + '   ✓'),
              concl: L('ตอบ n = ' + found[0], 'Answer: n = ' + found[0])
            })
          };
        },
  
        /* ----- k specific people must be together ----- */
        together: function (p) {
          var n = p.n, k = p.k;
          if (k < 2 || k > n) { throw new RangeError('together needs 2 <= k <= n'); }
          var units = n - k + 1, ans = F(units) * F(k), traps = [];
          addTrap(traps, F(units), ans, 'คุณลืมสลับที่ ' + k + ' คนภายในกลุ่ม (ต้องคูณ ' + k + '! อีกด้วย)',
                  'You forgot the ' + k + ' people can swap inside their group (multiply by ' + k + '!).');
          addTrap(traps, F(n), ans, 'คุณนับทุกการเรียงโดยไม่ใส่เงื่อนไข "ต้องติดกัน"', 'You counted all arrangements and ignored the "together" condition.');
          var ls = letters(n), vis = '[ ' + ls.slice(0, k).join(' ') + ' ] ' + ls.slice(k).join(' ');
          return {
            answer: ans, traps: traps, visual: vis,
            hints: [
              L('มัดคนที่ต้องอยู่ติดกันเป็น "กลุ่มเดียว" ก่อน', 'Bundle the people who must be together into ONE group first.'),
              L('เรียงกลุ่มกับคนที่เหลือ แล้วคูณด้วยจำนวนวิธีสลับที่ภายในกลุ่ม', 'Arrange the group with the others, then multiply by the ways to order people inside the group.'),
              L('กลุ่ม + คนที่เหลือ = ' + units + ' หน่วย, ภายในกลุ่มมี ' + k + ' คน', 'Group + others = ' + units + ' units; the group has ' + k + ' people.')
            ],
            steps: mkSteps({
              analyze: L('มี ' + n + ' คน โดย ' + k + ' คนต้องติดกัน มัดเป็น 1 กลุ่ม จึงเหลือ ' + n + ' − ' + k + ' + 1 = ' + units + ' หน่วยให้เรียง',
                         n + ' people; ' + k + ' must be adjacent. Bundle them: ' + n + ' − ' + k + ' + 1 = ' + units + ' units to arrange.'),
              goal: L('หาจำนวนวิธียืนเรียงแถวโดย ' + k + ' คนนั้นติดกัน', 'Count the line-ups where those ' + k + ' people stand together.'),
              formula: L('วิธีทั้งหมด = (n − k + 1)! × k!   (เรียงหน่วย × สลับในกลุ่ม)', 'Total = (n − k + 1)! × k!   (arrange units × order inside group)'),
              sub: same('(' + n + ' − ' + k + ' + 1)! × ' + k + '! = ' + units + '! × ' + k + '!'),
              calc: same(fmt(F(units)) + ' × ' + fmt(F(k)) + ' = ' + fmt(ans)),
              concl: L('ตอบ ' + fmt(ans) + ' วิธี', 'Answer: ' + fmt(ans) + ' ways')
            })
          };
        },
  
        /* ----- some people fixed at the start (and end) ----- */
        fixedPosition: function (p) {
          var n = p.n, fixed = p.fixed;
          if (fixed !== 1 && fixed !== 2) { throw new RangeError('fixed must be 1 or 2'); }
          var rest = n - fixed, ans = F(rest), traps = [];
          addTrap(traps, F(n), ans, 'คุณนับทุกการเรียงโดยไม่ใส่เงื่อนไขตำแหน่งที่กำหนดไว้', 'You counted all arrangements and ignored the fixed positions.');
          if (fixed === 2) {
            addTrap(traps, ans * 2n, ans, 'A และ B ถูกกำหนดตำแหน่งชัดเจนแล้ว จึงไม่ต้องสลับกัน',
                    'A and B have fixed, specific positions, so they must not be swapped.');
          }
          var ls = letters(n), blanks = [];
          for (var i = 0; i < rest; i++) { blanks.push('_'); }
          var vis = fixed === 1 ? 'A ' + blanks.join(' ') : 'A ' + blanks.join(' ') + ' B';
          return {
            answer: ans, traps: traps, visual: vis,
            hints: [
              L('คนที่ถูกกำหนดตำแหน่งแล้ว ไม่ต้องนำมาจัดเรียงอีก', 'People with a fixed position are not arranged any more.'),
              L('จัดเฉพาะคนที่เหลือลงในตำแหน่งที่ว่าง', 'Arrange only the remaining people in the open positions.'),
              L('เหลือ ' + n + ' − ' + fixed + ' = ' + rest + ' คน ลง ' + rest + ' ตำแหน่ง', rest + ' people remain for ' + rest + ' positions (' + n + ' − ' + fixed + ').')
            ],
            steps: mkSteps({
              analyze: L('มี ' + n + ' คน ตำแหน่งที่กำหนดไว้ ' + fixed + ' คน จึงเหลือ ' + rest + ' คนที่ต้องจัด',
                         n + ' people, ' + fixed + ' fixed, so ' + rest + ' people remain to arrange.'),
              goal: L('หาจำนวนวิธียืนเรียงแถวตามเงื่อนไข', 'Count the line-ups that satisfy the condition.'),
              formula: L('จัดเรียงคนที่เหลือ = (n − จำนวนที่ถูกกำหนด)!', 'Arrange the rest = (n − number fixed)!'),
              sub: same('(' + n + ' − ' + fixed + ')! = ' + rest + '!'),
              calc: same(rest + '! = ' + expF(rest) + ' = ' + fmt(ans)),
              concl: L('ตอบ ' + fmt(ans) + ' วิธี', 'Answer: ' + fmt(ans) + ' ways')
            })
          };
        },
  
        /* ----- groups that must stay together (subjects) ----- */
        groups: function (p) {
          var sizes = p.sizes, g = sizes.length, ans = F(g), traps = [];
          sizes.forEach(function (s) { ans *= F(s); });
          var inner = product(sizes.map(F)), total = sizes.reduce(function (a, b) { return a + b; }, 0);
          addTrap(traps, inner, ans, 'คุณลืมสลับลำดับของกลุ่ม (ต้องคูณ ' + g + '! ด้วย)', 'You forgot to order the groups themselves (multiply by ' + g + '!).');
          addTrap(traps, F(total), ans, 'คุณนับทุกการเรียงโดยไม่ใส่เงื่อนไข "วิชาเดียวกันต้องติดกัน"', 'You ignored the "same subject together" condition.');
          var ls = letters(g), vis = sizes.map(function (s, i) {
            var a = []; for (var j = 0; j < s; j++) { a.push(ls[i]); } return '[' + a.join(' ') + ']';
          }).join('  ');
          return {
            answer: ans, traps: traps, visual: vis,
            hints: [
              L('มัดของแต่ละกลุ่มเป็น 1 หน่วยก่อน', 'Treat each group as ONE unit first.'),
              L('เรียงกลุ่ม (g!) แล้วเรียงของภายในแต่ละกลุ่ม', 'Arrange the groups (g!), then the items inside each group.'),
              L('กลุ่ม = ' + g + ' กลุ่ม, ขนาดกลุ่ม: ' + sizes.join(', '), g + ' groups; group sizes: ' + sizes.join(', '))
            ],
            steps: mkSteps({
              analyze: L('มี ' + g + ' กลุ่ม ขนาด ' + sizes.join(', ') + ' ชิ้น (รวม ' + total + ') ชิ้นในกลุ่มเดียวกันต้องติดกัน',
                         g + ' groups of sizes ' + sizes.join(', ') + ' (' + total + ' items); items of one group stay together.'),
              goal: L('หาจำนวนวิธีจัดเรียงตามเงื่อนไข', 'Count the valid arrangements.'),
              formula: L('วิธีทั้งหมด = (จำนวนกลุ่ม)! × (ขนาดกลุ่ม₁)! × (ขนาดกลุ่ม₂)! × …', 'Total = (number of groups)! × (size₁)! × (size₂)! × …'),
              sub: same(g + '! × ' + sizes.map(function (s) { return s + '!'; }).join(' × ')),
              calc: same([fmt(F(g))].concat(sizes.map(function (s) { return fmt(F(s)); })).join(' × ') + ' = ' + fmt(ans)),
              concl: L('ตอบ ' + fmt(ans) + ' วิธี', 'Answer: ' + fmt(ans) + ' ways')
            })
          };
        },
  
        /* ----- odd numbers from distinct non-zero digits ----- */
        digitsOdd: function (p) {
          var d = p.digits, len = p.len, n = d.length;
          if (d.indexOf(0) !== -1) { throw new Error('digitsOdd: digits must not include 0'); }
          var odd = d.filter(function (x) { return x % 2 === 1; }).length;
          var rest = P(n - 1, len - 1), ans = BigInt(odd) * rest, traps = [];
          addTrap(traps, P(n, len), ans, 'คุณไม่ได้ใส่เงื่อนไข "เป็นจำนวนคี่" (หลักหน่วยต้องเป็นเลขคี่)', 'You ignored the "odd number" condition (the units digit must be odd).');
          addTrap(traps, BigInt(odd) * P(n, len - 1), ans, 'หลังเลือกหลักหน่วยแล้ว เหลือเลขให้ใช้ ' + (n - 1) + ' ตัว (ใช้ซ้ำไม่ได้)',
                  'After picking the units digit only ' + (n - 1) + ' digits remain (no repeats).');
          var blanks = []; for (var i = 0; i < len - 1; i++) { blanks.push('_'); }
          return {
            answer: ans, traps: traps, visual: blanks.join(' ') + ' [คี่/odd]',
            hints: [
              L('เริ่มจากตำแหน่งที่มีเงื่อนไขก่อน คือหลักหน่วยต้องเป็นเลขคี่', 'Start with the restricted position: the units digit must be odd.'),
              L('เลือกหลักหน่วยก่อน แล้วเรียงเลขที่เหลือในตำแหน่งอื่นด้วย P(n,r)', 'Pick the units digit first, then arrange the remaining digits with P(n,r).'),
              L('เลขคี่มี ' + odd + ' ตัว แล้วเหลือ ' + (n - 1) + ' ตัวเรียงใน ' + (len - 1) + ' ตำแหน่ง', 'There are ' + odd + ' odd digits, then ' + (n - 1) + ' digits fill ' + (len - 1) + ' positions.')
            ],
            steps: mkSteps({
              analyze: L('ใช้เลข ' + d.join(', ') + ' (' + n + ' ตัว) สร้างจำนวน ' + len + ' หลัก ไม่ซ้ำ เป็นเลขคี่ → เลขคี่มี ' + odd + ' ตัว',
                         'Digits ' + d.join(', ') + ' (' + n + '), build ' + len + '-digit numbers, no repeats, odd → ' + odd + ' odd digits.'),
              goal: L('หาจำนวนของจำนวนคี่ ' + len + ' หลักที่สร้างได้', 'Count the odd ' + len + '-digit numbers.'),
              formula: L('(ทางเลือกของหลักหน่วย) × P(n−1, ' + (len - 1) + ')', '(choices for units digit) × P(n−1, ' + (len - 1) + ')'),
              sub: same(odd + ' × P(' + (n - 1) + ',' + (len - 1) + ')'),
              calc: same(odd + ' × ' + expP(n - 1, len - 1) + ' = ' + odd + ' × ' + fmt(rest) + ' = ' + fmt(ans)),
              concl: L('ตอบ ' + fmt(ans) + ' จำนวน', 'Answer: ' + fmt(ans) + ' numbers')
            })
          };
        },
  
        /* ----- digits including 0: first digit cannot be 0 ----- */
        noLeadingZero: function (p) {
          var d = p.digits, len = p.len, n = d.length;
          if (d.indexOf(0) === -1) { throw new Error('noLeadingZero: digits must include 0'); }
          var first = d.filter(function (x) { return x !== 0; }).length;
          var rest = P(n - 1, len - 1), ans = BigInt(first) * rest, traps = [];
          addTrap(traps, P(n, len), ans, 'คุณลืมว่าหลักแรกห้ามเป็น 0 (ไม่เช่นนั้นจะไม่ใช่จำนวน ' + len + ' หลัก)', 'You forgot the first digit cannot be 0 (otherwise it is not a ' + len + '-digit number).');
          var blanks = []; for (var i = 0; i < len - 1; i++) { blanks.push('_'); }
          return {
            answer: ans, traps: traps, visual: '[≠0] ' + blanks.join(' '),
            hints: [
              L('เริ่มจากตำแหน่งที่มีเงื่อนไข คือหลักแรกห้ามเป็น 0', 'Start with the restricted position: the first digit cannot be 0.'),
              L('เลือกหลักแรกก่อน แล้วเรียงเลขที่เหลือ (รวม 0) ด้วย P(n,r)', 'Pick the first digit, then arrange the rest (0 allowed) with P(n,r).'),
              L('หลักแรกเลือกได้ ' + first + ' แบบ แล้วเหลือ ' + (n - 1) + ' ตัวเรียงใน ' + (len - 1) + ' ตำแหน่ง', first + ' choices for the first digit, then ' + (n - 1) + ' digits fill ' + (len - 1) + ' positions.')
            ],
            steps: mkSteps({
              analyze: L('ใช้เลข ' + d.join(', ') + ' (' + n + ' ตัว) สร้างจำนวน ' + len + ' หลัก ไม่ซ้ำ หลักแรกห้ามเป็น 0 → หลักแรกเลือกได้ ' + first + ' ตัว',
                         'Digits ' + d.join(', ') + ' (' + n + '), ' + len + '-digit numbers, no repeats, first digit not 0 → ' + first + ' choices.'),
              goal: L('หาจำนวนของจำนวน ' + len + ' หลักที่สร้างได้', 'Count the ' + len + '-digit numbers.'),
              formula: L('(ทางเลือกหลักแรก) × P(n−1, ' + (len - 1) + ')', '(choices for first digit) × P(n−1, ' + (len - 1) + ')'),
              sub: same(first + ' × P(' + (n - 1) + ',' + (len - 1) + ')'),
              calc: same(first + ' × ' + expP(n - 1, len - 1) + ' = ' + first + ' × ' + fmt(rest) + ' = ' + fmt(ans)),
              concl: L('ตอบ ' + fmt(ans) + ' จำนวน', 'Answer: ' + fmt(ans) + ' numbers')
            })
          };
        },
  
        /* ----- complement: total − together ----- */
        notTogether: function (p) {
          var n = p.n, k = p.k;
          if (k < 2 || k > n) { throw new RangeError('notTogether needs 2 <= k <= n'); }
          var units = n - k + 1, together = F(units) * F(k), total = F(n), ans = total - together, traps = [];
          addTrap(traps, together, ans, 'นั่นคือจำนวนวิธีที่ "ติดกัน" แต่โจทย์ถามกรณีที่ "ไม่ติดกัน"', 'That is the number of ways they ARE together; the question asks for NOT together.');
          addTrap(traps, total, ans, 'คุณยังไม่ได้หักกรณีที่ติดกันออก', 'You have not subtracted the cases where they are together.');
          return {
            answer: ans, traps: traps, visual: 'A  ✕  B   (not adjacent)',
            hints: [
              L('ใช้วิธีส่วนเติมเต็ม: ทั้งหมด − กรณีที่ไม่ต้องการ', 'Use the complement: total − unwanted cases.'),
              L('กรณีที่ติดกันคำนวณได้เหมือนข้อที่ต้องนั่งติดกัน: (n−k+1)! × k!', 'The "together" case works like the previous type: (n−k+1)! × k!.'),
              L('ทั้งหมด = ' + n + '! = ' + fmt(total) + ' และติดกัน = ' + units + '! × ' + k + '! = ' + fmt(together),
                'Total = ' + n + '! = ' + fmt(total) + ' and together = ' + units + '! × ' + k + '! = ' + fmt(together))
            ],
            steps: mkSteps({
              analyze: L('มี ' + n + ' คน ต้องการกรณีที่ ' + k + ' คนนั้น "ไม่" ติดกัน ซึ่งนับตรง ๆ ยาก จึงนับส่วนเติมเต็ม',
                         n + ' people; we want those ' + k + ' NOT adjacent. Direct counting is hard, so use the complement.'),
              goal: L('หาจำนวนวิธีที่ไม่ติดกัน', 'Count the arrangements where they are not adjacent.'),
              formula: L('ไม่ติดกัน = n! − (n−k+1)! × k!', 'Not together = n! − (n−k+1)! × k!'),
              sub: same(n + '! − ' + units + '! × ' + k + '!'),
              calc: same(fmt(total) + ' − ' + fmt(together) + ' = ' + fmt(ans)),
              concl: L('ตอบ ' + fmt(ans) + ' วิธี', 'Answer: ' + fmt(ans) + ' ways')
            })
          };
        }
      };
  
      /* ---- helper text pieces ---- */
      function ratioExpr(p) {
        var top = factList(p.num).join(' × '), bottom = factList(p.den).join(' × ');
        return top + ' ÷ ' + (p.den.length > 1 ? '(' + bottom + ')' : bottom);
      }
  
      /* ---- the 20 missions questions ---- */
      var DEFS = {
        1: [
          { id: 'm1q1', type: 'multiply', params: { factors: [4, 3, 2] },
            text: function (p) { return L('มีเสื้อ ' + p.factors[0] + ' ตัว กางเกง ' + p.factors[1] + ' ตัว และรองเท้า ' + p.factors[2] + ' คู่ ถ้าเลือกอย่างละ 1 ชิ้น จะแต่งตัวได้กี่แบบ',
                'There are ' + p.factors[0] + ' shirts, ' + p.factors[1] + ' pairs of pants and ' + p.factors[2] + ' pairs of shoes. Choosing one of each, how many outfits are possible?'); } },
          { id: 'm1q2', type: 'factorial', params: { n: 5 },
            text: function (p) { return L('จงหาค่าของ ' + p.n + '!', 'Find the value of ' + p.n + '!'); } },
          { id: 'm1q3', type: 'factorialSum', params: { terms: [0, 4] },
            text: function (p) { return L('จงหาค่าของ ' + factList(p.terms).join(' + '), 'Find the value of ' + factList(p.terms).join(' + ')); } },
          { id: 'm1q4', type: 'factorialRatio', params: { num: [8], den: [6] },
            text: function (p) { return L('จงหาค่าของ ' + ratioExpr(p), 'Find the value of ' + ratioExpr(p)); } },
          { id: 'm1q5', type: 'arrangeAll', params: { n: 6 },
            text: function (p) { return L('จัดหนังสือที่แตกต่างกัน ' + p.n + ' เล่มเรียงบนชั้นเป็นแถวเดียว จะจัดได้กี่วิธี',
                'In how many ways can ' + p.n + ' different books be arranged in a row on a shelf?'); } }
        ],
        2: [
          { id: 'm2q1', type: 'perm', params: { n: 5, r: 2 },
            text: function (p) { return L('มีนักเรียน ' + p.n + ' คน เลือก ' + p.r + ' คนมาเป็นหัวหน้าห้องและรองหัวหน้าห้อง (ตำแหน่งต่างกัน) ได้กี่วิธี',
                'From ' + p.n + ' students, choose ' + p.r + ' to be class president and vice president (different roles). How many ways?'); } },
          { id: 'm2q2', type: 'perm', params: { n: 7, r: 3 },
            text: function (p) { return L('เลือกประธาน รองประธาน และเลขานุการ จากผู้สมัคร ' + p.n + ' คน (คนละตำแหน่ง) ได้กี่วิธี',
                'Choose a chair, vice chair and secretary from ' + p.n + ' candidates (one role each). How many ways?'); } },
          { id: 'm2q3', type: 'perm', params: { n: 6, r: 6 },
            text: function (p) { return L('นักวิ่ง ' + p.n + ' คนเข้าเส้นชัยไม่พร้อมกัน จะมีผลการแข่งขันอันดับ 1 ถึง ' + p.r + ' ได้กี่แบบ',
                p.n + ' runners finish at different times. How many different results (places 1 to ' + p.r + ') are possible?'); } },
          { id: 'm2q4', type: 'perm', params: { n: 10, r: 4 },
            text: function (p) { return L('สร้างรหัสผ่าน ' + p.r + ' หลักจากเลข 0–9 โดยห้ามใช้เลขซ้ำ ได้กี่รหัส',
                'How many ' + p.r + '-digit codes can be made from digits 0–9 if no digit repeats?'); } },
          { id: 'm2q5', type: 'solveN', params: { r: 2, target: 42 },
            text: function (p) { return L('ถ้า P(n, ' + p.r + ') = ' + p.target + ' จงหาค่า n', 'If P(n, ' + p.r + ') = ' + p.target + ', find n.'); } }
        ],
        3: [
          { id: 'm3q1', type: 'together', params: { n: 5, k: 2 },
            text: function (p) { return L('คน ' + p.n + ' คนยืนเรียงแถว โดย A และ B ต้องยืนติดกัน มีกี่วิธี',
                p.n + ' people stand in a row and A and B must stand next to each other. How many ways?'); } },
          { id: 'm3q2', type: 'fixedPosition', params: { n: 6, fixed: 1 },
            text: function (p) { return L('คน ' + p.n + ' คนยืนเรียงแถว โดย A ต้องยืนหัวแถวเสมอ มีกี่วิธี',
                p.n + ' people stand in a row and A must always be at the front. How many ways?'); } },
          { id: 'm3q3', type: 'groups', params: { sizes: [3, 4] },
            text: function (p) { return L('หนังสือคณิตศาสตร์ ' + p.sizes[0] + ' เล่ม และหนังสือวิทยาศาสตร์ ' + p.sizes[1] + ' เล่ม (ต่างกันทุกเล่ม) จัดเรียงบนชั้น โดยวิชาเดียวกันต้องอยู่ติดกัน มีกี่วิธี',
                p.sizes[0] + ' different math books and ' + p.sizes[1] + ' different science books are arranged on a shelf with books of the same subject together. How many ways?'); } },
          { id: 'm3q4', type: 'digitsOdd', params: { digits: [1, 2, 3, 4, 5, 6], len: 4 },
            text: function (p) { return L('สร้างจำนวน ' + p.len + ' หลักจากเลข ' + p.digits.join(', ') + ' โดยไม่ใช้เลขซ้ำ และเป็นจำนวนคี่ ได้กี่จำนวน',
                'How many ' + p.len + '-digit odd numbers can be made from the digits ' + p.digits.join(', ') + ' without repeating a digit?'); } },
          { id: 'm3q5', type: 'notTogether', params: { n: 5, k: 2 },
            text: function (p) { return L('คน ' + p.n + ' คนยืนเรียงแถว โดย A และ B ต้อง "ไม่" ยืนติดกัน มีกี่วิธี',
                p.n + ' people stand in a row and A and B must NOT stand next to each other. How many ways?'); } }
        ],
        4: [
          { id: 'm4q1', type: 'factorialRatio', params: { num: [10], den: [7, 3] },
            text: function (p) { return L('จงหาค่าของ ' + ratioExpr(p), 'Find the value of ' + ratioExpr(p)); } },
          { id: 'm4q2', type: 'perm', params: { n: 9, r: 4 },
            text: function (p) { return L('ผู้สมัคร ' + p.n + ' คน แข่งกันเข้าดำรงตำแหน่ง ผู้อำนวยการ รองผู้อำนวยการ ผู้จัดการ และเหรัญญิก (' + p.r + ' ตำแหน่งต่างกัน) ได้กี่วิธี',
                p.n + ' candidates compete for director, deputy, manager and treasurer (' + p.r + ' different roles). How many ways?'); } },
          { id: 'm4q3', type: 'together', params: { n: 7, k: 3 },
            text: function (p) { return L('คน ' + p.n + ' คนยืนเรียงแถว โดย A, B และ C ต้องยืนติดกัน มีกี่วิธี',
                p.n + ' people stand in a row and A, B and C must stand together. How many ways?'); } },
          { id: 'm4q4', type: 'fixedPosition', params: { n: 8, fixed: 2 },
            text: function (p) { return L('คน ' + p.n + ' คนยืนเรียงแถว โดย A ต้องยืนหัวแถวและ B ต้องยืนท้ายแถว มีกี่วิธี',
                p.n + ' people stand in a row with A at the front and B at the back. How many ways?'); } },
          { id: 'm4q5', type: 'noLeadingZero', params: { digits: [0, 1, 2, 3, 4, 5], len: 4 },
            text: function (p) { return L('สร้างจำนวน ' + p.len + ' หลักจากเลข ' + p.digits.join(', ') + ' โดยไม่ใช้เลขซ้ำ ได้กี่จำนวน',
                'How many ' + p.len + '-digit numbers can be made from the digits ' + p.digits.join(', ') + ' without repeating a digit?'); } }
        ]
      };
  
      function build(def, missionId, index) {
        var builder = BUILDERS[def.type];
        if (!builder) { throw new Error('Unknown question type: ' + def.type); }
        var b = builder(def.params);
        if (!b.hints || b.hints.length !== 3 || !b.steps || b.steps.length !== 7) { throw new Error('Incomplete question: ' + def.id); }
        var text = def.text(def.params);
        b.steps[0].body = L('โจทย์: ' + text.th, 'Problem: ' + text.en);
        return { id: def.id, mission: missionId, index: index, type: def.type, text: text,
                 visual: b.visual, answer: b.answer, hints: b.hints, steps: b.steps, traps: b.traps || [] };
      }
  
      function buildMission(missionId) {
        var defs = DEFS[missionId];
        if (!defs) { throw new Error('Unknown mission: ' + missionId); }
        return defs.map(function (d, i) { return build(d, missionId, i); });
      }
  
      return { buildMission: buildMission, pick: pick, count: function (id) { return DEFS[id] ? DEFS[id].length : 0; } };
    })();
  
    /* =====================================================
       PHASE 4 — QUIZ (question flow, hints, validation, feedback)
       ===================================================== */
    var Quiz = (function () {
      var run = null;   // { missionId, list, index, hints, wrong }
  
      function pick(o) { return Bank.pick(o); }
      function current() { return run ? run.list[run.index] : null; }
      function isLast() { return run && run.index === run.list.length - 1; }
  
      function start(missionId) {
        var list;
        try { list = Bank.buildMission(missionId); }
        catch (e) { toast(tr('โหลดโจทย์ไม่สำเร็จ', 'Could not load the questions')); return; }
        var m = state.missions[missionId];
        var idx = 0;
        if (!m.done) {
          idx = list.length - 1;
          for (var i = 0; i < list.length; i++) {
            if (!m.answered[list[i].id]) { idx = i; break; }
          }
        }
        game.missionId = missionId;
        game.session = newSession(missionId);
        run = { missionId: missionId, list: list, index: idx, hints: 0, wrong: 0 };
        showScreen('mission-terminal');
      }
  
      function reset() { run = null; }
      function active() { return !!run; }
  
      function renderHints() {
        var box = $('hint-box'), cur = current();
        if (!box || !cur) { return; }
        box.textContent = '';
        if (run.hints === 0) { box.classList.add('is-hidden'); return; }
        for (var i = 0; i < run.hints; i++) {
          var p = document.createElement('p');
          p.textContent = '💡 ' + (i + 1) + '/3 — ' + pick(cur.hints[i]);
          box.appendChild(p);
        }
        box.classList.remove('is-hidden');
      }
  
      function render() {
        var cur = current();
        if (!cur) { showScreen('mission-select'); return; }
        setText('term-progress', 'QUESTION ' + (run.index + 1) + ' / ' + run.list.length);
        setText('question-text', pick(cur.text));
        setText('question-visual', cur.visual);
        setText('hint-count', run.hints);
        var input = $('answer-input');
        if (input) { input.value = ''; input.focus(); }
        renderHints();
      }
  
      function showHint() {
        var cur = current();
        if (!cur) { return; }
        if (run.hints >= cur.hints.length) { toast(tr('ใช้คำใบ้ครบแล้ว', 'All hints used')); return; }
        run.hints++;
        setText('hint-count', run.hints);
        renderHints();
        Sound.play('click');
      }
  
      /* Used by NEXUS chat: reveals the next hint (counts as a hint used). */
      function giveHint() {
        var cur = current();
        if (!cur) { return null; }
        if (run.hints >= cur.hints.length) { return { exhausted: true }; }
        run.hints++;
        setText('hint-count', run.hints);
        renderHints();
        return { n: run.hints, text: pick(cur.hints[run.hints - 1]) };
      }
  
      function shake() {
        var panel = document.querySelector('#mission-terminal .panel');
        if (!panel) { return; }
        panel.classList.remove('shake');
        void panel.offsetWidth;
        panel.classList.add('shake');
        setTimeout(function () { panel.classList.remove('shake'); }, 450);
      }
  
      function setFeedbackButtons(opts) {
        $('btn-show-explain').classList.toggle('is-hidden', !opts.explain);
        $('btn-next-question').classList.toggle('is-hidden', !opts.next);
        $('btn-retry-question').classList.toggle('is-hidden', !opts.retry);
        if (opts.next) {
          setText('btn-next-question', isLast() ? tr('ผ่านภารกิจ 🔓', 'Complete mission 🔓') : tr('ข้อต่อไป →', 'Next →'));
        }
      }
  
      function onCorrect(cur) {
        var usedHelp = run.hints > 0 || run.wrong > 0;
        var m = state.missions[run.missionId];
        var already = !!m.answered[cur.id];
        var xp = awardQuestion(run.missionId, cur.id, usedHelp);
        var screen = $('answer-feedback');
        screen.classList.remove('is-wrong');
        setText('feedback-icon', '✔');
        setText('feedback-title', 'ACCESS GRANTED');
        setText('feedback-message', tr('ถูกต้อง! รหัสคือ ', 'Correct! The code is ') + MathEngine.format(cur.answer));
        setText('feedback-xp', already
          ? tr('เคยรับ XP ข้อนี้แล้ว (+0 XP)', 'XP for this question was already claimed (+0 XP)')
          : '+' + xp + ' XP' + (usedHelp ? tr('  (ใช้คำใบ้/ตอบพลาด)', '  (hint/retry used)') : ''));
        setFeedbackButtons({ explain: true, next: true, retry: false });
        Sound.play('correct');
        showScreen('answer-feedback');
      }
  
      function onWrong(cur, parsed) {
        run.wrong++;
        var msg = null;
        cur.traps.forEach(function (t) { if (msg === null && t.value === parsed) { msg = pick(t); } });
        if (msg === null) {
          msg = parsed < cur.answer
            ? tr('ค่านี้น้อยเกินไป ลองตรวจสอบว่านับครบทุกกรณีหรือยัง', 'That value is too small. Check that you counted every case.')
            : tr('ค่านี้มากเกินไป ลองตรวจสอบว่านับซ้ำหรือไม่ได้ใส่เงื่อนไขหรือเปล่า', 'That value is too large. Check for double counting or a missed condition.');
        }
        var screen = $('answer-feedback');
        screen.classList.add('is-wrong');
        setText('feedback-icon', '✖');
        setText('feedback-title', 'ACCESS DENIED');
        setText('feedback-message', 'NEXUS: ' + msg);
        setText('feedback-xp', tr('ลองใหม่ได้ไม่จำกัด หรือกดขอคำใบ้ที่เทอร์มินัล', 'Retry as often as you like, or ask for a hint at the terminal.'));
        setFeedbackButtons({ explain: run.wrong >= 2, next: false, retry: true });
        Sound.play('wrong');
        showScreen('answer-feedback');
      }
  
      function submit() {
        var cur = current();
        if (!cur) { return; }
        var parsed = MathEngine.parseAnswer($('answer-input').value);
        if (parsed === null) {
          toast(tr('กรุณาใส่ตัวเลขจำนวนเต็มเท่านั้น', 'Please enter a whole number only'));
          shake();
          return;
        }
        if (parsed === cur.answer) { onCorrect(cur); } else { shake(); onWrong(cur, parsed); }
      }
  
      function next() {
        if (!run) { showScreen('mission-select'); return; }
        if (!isLast()) {
          run.index++; run.hints = 0; run.wrong = 0;
          showScreen('mission-terminal');
          return;
        }
        var missionId = run.missionId, total = run.list.length;
        var res = finishMission(missionId, total);
        if (res.ok) { run = null; } else { toast(tr('ยังตอบไม่ครบทุกข้อ', 'Not every question is answered yet')); }
      }
  
      function showExplanation() {
        var cur = current();
        if (!cur) { return; }
        setText('explain-question', pick(cur.text));
        var list = $('explain-steps');
        list.textContent = '';
        cur.steps.forEach(function (s, i) {
          var li = document.createElement('li');
          li.style.animationDelay = (i * 0.08) + 's';
          var name = document.createElement('span');
          name.className = 'step-name';
          name.textContent = 'STEP ' + (i + 1) + ' · ' + pick(s.name);
          var body = document.createElement('span');
          body.className = 'step-body';
          body.textContent = pick(s.body);
          li.appendChild(name);
          li.appendChild(body);
          list.appendChild(li);
        });
        showScreen('explanation');
      }
  
      function bind() {
        var form = $('answer-form');
        if (form) { form.addEventListener('submit', function (e) { e.preventDefault(); submit(); }); }
        var hint = $('btn-hint');
        if (hint) { hint.addEventListener('click', showHint); }
        var nextBtn = $('btn-next-question');
        if (nextBtn) { nextBtn.addEventListener('click', next); }
        var retry = $('btn-retry-question');
        if (retry) { retry.addEventListener('click', function () { showScreen('mission-terminal'); }); }
        var explain = $('btn-show-explain');
        if (explain) { explain.addEventListener('click', showExplanation); }
        var back = $('btn-explain-back');
        if (back) { back.addEventListener('click', function () { showScreen('answer-feedback'); }); }
      }
  
      return { start: start, render: render, reset: reset, active: active, bind: bind, current: current, giveHint: giveHint };
    })();
  
    /* =====================================================
       PHASE 5 — NEXUS (rule-based AI mentor) + LEARNING CENTER
       No external API. Every number NEXUS says is computed by MathEngine.
       ===================================================== */
    var Nexus = (function () {
      var F = MathEngine.factorial, P = MathEngine.permutation, fmt = MathEngine.format;
      var expF = MathEngine.expandFactorial, expP = MathEngine.expandPermutation;
      var lessonIdx = 1;
      var log = [];                 // chat history: { who: 'nexus' | 'user', text }
      var MAX_LOG = 60;
      var replyTimer = null;
  
      function isEn() { return state.settings.lang === 'en'; }
      function t(th, en) { return isEn() ? en : th; }
      function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) { e.className = cls; }
        if (text != null) { e.textContent = text; }
        return e;
      }
  
      /* ---------- computed explanations (shared by lessons, calculators and chat) ---------- */
      function factText(n) {
        if (n === 0) { return t('0! = 1  (ตามนิยาม)', '0! = 1  (by definition)'); }
        if (n === 1) { return '1! = 1'; }
        return n + '! = ' + expF(n) + ' = ' + fmt(F(n));
      }
      function permText(n, r) {
        var ans = P(n, r);
        if (r === 0) { return 'P(' + n + ',0) = ' + n + '! ÷ ' + n + '! = 1'; }
        var line = 'P(' + n + ',' + r + ') = ' + n + '! ÷ ' + (n - r) + '! = ';
        return line + (r === n ? expF(n) : expP(n, r)) + ' = ' + fmt(ans);
      }
      /* Validated wrappers: return { ok: true, text } or { ok: false, text } */
      function safeFactorial(raw) {
        var n = parseSmallInt(raw);
        if (n === null) { return { ok: false, text: t('กรุณาใส่จำนวนเต็มไม่ติดลบ', 'Please enter a non-negative whole number') }; }
        if (n > MathEngine.MAX_N) { return { ok: false, text: t('ค่านี้ใหญ่เกินไป (สูงสุด n = ' + MathEngine.MAX_N + ')', 'Too large (maximum n = ' + MathEngine.MAX_N + ')') }; }
        return { ok: true, text: factText(n) };
      }
      function safePermutation(rawN, rawR) {
        var n = parseSmallInt(rawN), r = parseSmallInt(rawR);
        if (n === null || r === null) { return { ok: false, text: t('กรุณาใส่ n และ r เป็นจำนวนเต็มไม่ติดลบ', 'Please enter n and r as non-negative whole numbers') }; }
        if (r > n) { return { ok: false, text: t('r ต้องไม่มากกว่า n (เลือก ' + r + ' ชิ้นจาก ' + n + ' ชิ้นไม่ได้)', 'r must not exceed n (cannot pick ' + r + ' items from ' + n + ')') }; }
        if (n > MathEngine.MAX_N) { return { ok: false, text: t('ค่านี้ใหญ่เกินไป (สูงสุด n = ' + MathEngine.MAX_N + ')', 'Too large (maximum n = ' + MathEngine.MAX_N + ')') }; }
        return { ok: true, text: permText(n, r) };
      }
      function parseSmallInt(raw) {
        var s = String(raw == null ? '' : raw).trim();
        if (!/^\d{1,3}$/.test(s)) { return null; }
        return Number(s);
      }
  
      /* ---------- LEARNING CENTER ---------- */
      function para(box, text) { box.appendChild(el('p', null, text)); return box; }
      function head(box, text) { box.appendChild(el('h3', null, text)); }
      function formula(box, text) { box.appendChild(el('code', 'formula', text)); }
      function example(box, title, lines) {
        var wrap = el('div', 'example');
        wrap.appendChild(el('strong', 'example-title', title));
        lines.forEach(function (ln) { wrap.appendChild(el('p', null, ln)); });
        box.appendChild(wrap);
      }
      function bullets(box, items) {
        var ul = el('ul', 'lesson-list');
        items.forEach(function (it) { ul.appendChild(el('li', null, it)); });
        box.appendChild(ul);
      }
  
      function calculator(kind) {
        var wrap = el('form', 'calc-box');
        wrap.setAttribute('autocomplete', 'off');
        wrap.noValidate = true;   // show NEXUS's own error text instead of the browser tooltip
        wrap.appendChild(el('strong', 'example-title', kind === 'fact' ? t('เครื่องคิดเลข n!', 'n! calculator') : t('เครื่องคิดเลข P(n,r)', 'P(n,r) calculator')));
        var row = el('div', 'calc-row');
        function field(id, label) {
          var l = el('label', 'sr-only', label); l.setAttribute('for', id);
          var i = el('input', 'input'); i.id = id; i.type = 'number'; i.min = '0'; i.max = '99'; i.step = '1'; i.placeholder = label;
          row.appendChild(l); row.appendChild(i); return i;
        }
        var a = field('calc-n-' + kind, 'n');
        var b = kind === 'perm' ? field('calc-r-' + kind, 'r') : null;
        var go = el('button', 'btn btn-small btn-primary', t('คำนวณ', 'Calculate'));
        go.type = 'submit';
        row.appendChild(go);
        var out = el('p', 'calc-out'); out.setAttribute('role', 'status');
        wrap.appendChild(row); wrap.appendChild(out);
        wrap.addEventListener('submit', function (e) {
          e.preventDefault();
          var res = kind === 'fact' ? safeFactorial(a.value) : safePermutation(a.value, b.value);
          out.textContent = res.text;
          out.classList.toggle('is-error', !res.ok);
        });
        return wrap;
      }
  
      var LESSONS = {
        1: function (box) {
          head(box, t('หลักการนับเบื้องต้น', 'Basic counting principle'));
          para(box, t('ถ้างานแรกทำได้ a วิธี และงานที่สองทำได้ b วิธี การทำสองงานต่อเนื่องกันจะทำได้ a × b วิธี',
                      'If task 1 can be done in a ways and task 2 in b ways, doing both in a row can be done in a × b ways.'));
          formula(box, 'n₁ × n₂ × … × nₖ');
          var shirts = 4, pants = 3;
          example(box, t('ตัวอย่าง', 'Example'), [
            t('เสื้อ ' + shirts + ' ตัว กางเกง ' + pants + ' ตัว แต่งตัวได้ ' + shirts + ' × ' + pants + ' = ' + (shirts * pants) + ' แบบ',
              shirts + ' shirts and ' + pants + ' pants give ' + shirts + ' × ' + pants + ' = ' + (shirts * pants) + ' outfits.')
          ]);
          head(box, t('แฟกทอเรียล (Factorial)', 'Factorial'));
          para(box, t('n! คือผลคูณของจำนวนเต็มบวกทุกตัวตั้งแต่ n ลงมาถึง 1 และกำหนดให้ 0! = 1',
                      'n! is the product of every positive integer from n down to 1, and 0! = 1 by definition.'));
          formula(box, 'n! = n × (n−1) × … × 2 × 1');
          var table = el('table', 'fact-table');
          var tr0 = el('tr'); tr0.appendChild(el('th', null, 'n')); tr0.appendChild(el('th', null, 'n!'));
          table.appendChild(tr0);
          for (var n = 0; n <= 8; n++) {
            var tr = el('tr'); tr.appendChild(el('td', null, String(n))); tr.appendChild(el('td', null, fmt(F(n))));
            table.appendChild(tr);
          }
          box.appendChild(table);
          head(box, t('ทำไม 0! = 1', 'Why is 0! = 1?'));
          para(box, t('เพราะ n! = n × (n−1)! ถ้า n = 1 จะได้ 1! = 1 × 0! และ 1! = 1 ดังนั้น 0! ต้องเท่ากับ 1 จึงจะสอดคล้องกัน',
                      'Because n! = n × (n−1)!. With n = 1 we get 1! = 1 × 0!, and since 1! = 1, 0! must equal 1 to stay consistent.'));
          box.appendChild(calculator('fact'));
        },
  
        2: function (box) {
          head(box, t('การเรียงสับเปลี่ยน (Permutation)', 'Permutation'));
          para(box, t('การเลือกของ r ชิ้นจาก n ชิ้นมาเรียงเป็นลำดับ โดยลำดับมีความสำคัญ (AB ต่างจาก BA) และใช้แต่ละชิ้นได้ครั้งเดียว',
                      'Choosing r items out of n and arranging them where ORDER matters (AB differs from BA) and each item is used once.'));
          formula(box, 'P(n,r) = n! ÷ (n−r)!   (0 ≤ r ≤ n)');
          example(box, t('ตัวอย่าง', 'Example'), [
            t('เลือกประธาน รองประธาน เลขานุการ จาก 7 คน', 'Choose a chair, vice chair and secretary from 7 people'),
            permText(7, 3)
          ]);
          head(box, t('กรณีพิเศษ', 'Special cases'));
          bullets(box, [
            t('P(n,n) = n!  เช่น ', 'P(n,n) = n!  e.g. ') + permText(5, 5),
            t('P(n,0) = 1  เช่น ', 'P(n,0) = 1  e.g. ') + permText(5, 0),
            t('P(n,1) = n  เช่น ', 'P(n,1) = n  e.g. ') + permText(6, 1)
          ]);
          head(box, t('ลำดับสำคัญแค่ไหน', 'How much does order matter?'));
          para(box, t('เลือก 2 คนจาก 5 คน: ถ้าไม่สนลำดับ มีคู่ที่ต่างกัน ' + (Number(P(5, 2)) / 2) + ' คู่ แต่ถ้าสนลำดับ (หัวหน้า/รอง) มี ' + P(5, 2) + ' วิธี',
                      'Choosing 2 from 5: ignoring order there are ' + (Number(P(5, 2)) / 2) + ' pairs, but with order (leader/deputy) there are ' + P(5, 2) + ' ways.'));
          box.appendChild(calculator('perm'));
        },
  
        3: function (box) {
          head(box, t('วิเคราะห์โจทย์ที่มีเงื่อนไข', 'Analyzing problems with conditions'));
          para(box, t('ก่อนคำนวณ ให้แยกเงื่อนไขออกมาก่อน แล้วเลือกเทคนิคที่เหมาะสม', 'Before calculating, split out the conditions and pick the right technique.'));
  
          head(box, t('เทคนิค 1: มัดกลุ่มที่ต้องอยู่ติดกัน', 'Technique 1: bundle people who must be together'));
          formula(box, '(n − k + 1)! × k!');
          var n1 = 5, k1 = 2;
          example(box, t('A, B ต้องติดกัน จากทั้งหมด ' + n1 + ' คน', 'A and B adjacent among ' + n1 + ' people'), [
            '(' + n1 + '−' + k1 + '+1)! × ' + k1 + '! = ' + (n1 - k1 + 1) + '! × ' + k1 + '! = ' + fmt(F(n1 - k1 + 1)) + ' × ' + fmt(F(k1)) + ' = ' + fmt(F(n1 - k1 + 1) * F(k1))
          ]);
  
          head(box, t('เทคนิค 2: คนที่ถูกกำหนดตำแหน่งแล้วไม่ต้องจัดอีก', 'Technique 2: fixed people are not arranged again'));
          var n2 = 6;
          example(box, t('A ต้องอยู่หัวแถว จาก ' + n2 + ' คน', 'A must be first among ' + n2 + ' people'), [
            '(' + n2 + '−1)! = ' + (n2 - 1) + '! = ' + fmt(F(n2 - 1))
          ]);
  
          head(box, t('เทคนิค 3: เลือกตำแหน่งที่มีเงื่อนไขก่อน', 'Technique 3: fill the restricted position first'));
          var odd = 3, rest = P(5, 3);
          example(box, t('จำนวนคี่ 4 หลักจากเลข 1–6 ไม่ซ้ำ', '4-digit odd numbers from digits 1–6, no repeats'), [
            t('หลักหน่วยเลือกได้ ' + odd + ' แบบ (1, 3, 5) แล้วเรียงที่เหลือ P(5,3)', 'Units digit: ' + odd + ' choices (1, 3, 5), then arrange the rest with P(5,3)'),
            odd + ' × ' + fmt(rest) + ' = ' + fmt(BigInt(odd) * rest)
          ]);
  
          head(box, t('เทคนิค 4: ส่วนเติมเต็ม (ทั้งหมด − กรณีที่ไม่ต้องการ)', 'Technique 4: complement (total − unwanted)'));
          formula(box, 'n! − (n − k + 1)! × k!');
          example(box, t('A, B ต้องไม่ติดกัน จาก 5 คน', 'A and B NOT adjacent among 5 people'), [
            '5! − 4! × 2! = ' + fmt(F(5)) + ' − ' + fmt(F(4) * F(2)) + ' = ' + fmt(F(5) - F(4) * F(2))
          ]);
        },
  
        4: function (box) {
          head(box, t('ขั้นตอนแก้โจทย์ 7 ขั้น', 'The 7-step method'));
          var steps = isEn()
            ? ['Read the problem', 'Analyze the data', 'Identify what is asked', 'Choose a formula', 'Substitute values', 'Calculate', 'Conclude the answer']
            : ['อ่านโจทย์', 'วิเคราะห์ข้อมูล', 'ระบุสิ่งที่โจทย์ต้องการ', 'เลือกสูตร', 'แทนค่า', 'คำนวณ', 'สรุปคำตอบ'];
          var ol = el('ol', 'lesson-list');
          steps.forEach(function (s, i) { ol.appendChild(el('li', null, 'STEP ' + (i + 1) + ' — ' + s)); });
          box.appendChild(ol);
  
          head(box, t('เช็กลิสต์ก่อนเลือกสูตร', 'Checklist before choosing a formula'));
          bullets(box, [
            t('ลำดับสำคัญหรือไม่? สำคัญ → เรียงสับเปลี่ยน', 'Does order matter? Yes → permutation'),
            t('ใช้ของซ้ำได้หรือไม่? ไม่ได้ → ใช้สูตรตัดตัวร่วม n!/(n−r)!', 'Can items repeat? No → use n!/(n−r)!'),
            t('มีเงื่อนไขพิเศษหรือไม่? จัดการเงื่อนไขก่อน', 'Any special condition? Handle it first'),
            t('นับตรง ๆ ยากไหม? ลองนับส่วนเติมเต็ม', 'Hard to count directly? Try the complement')
          ]);
  
          head(box, t('ตัวอย่างรวมความรู้', 'Combined examples'));
          example(box, t('คน 7 คน ให้ 3 คนติดกัน', '7 people, 3 must be together'), [
            '(7−3+1)! × 3! = 5! × 3! = ' + fmt(F(5)) + ' × ' + fmt(F(3)) + ' = ' + fmt(F(5) * F(3))
          ]);
          example(box, t('ผู้สมัคร 9 คน 4 ตำแหน่งต่างกัน', '9 candidates, 4 different roles'), [permText(9, 4)]);
          example(box, t('แฟกทอเรียลหารกัน', 'A ratio of factorials'), [
            '10! ÷ (7! × 3!) = ' + fmt(F(10)) + ' ÷ (' + fmt(F(7)) + ' × ' + fmt(F(3)) + ') = ' + fmt(F(10) / (F(7) * F(3)))
          ]);
        }
      };
  
      function renderLessons() {
        var box = $('lesson-content');
        if (!box) { return; }
        box.textContent = '';
        var build = LESSONS[lessonIdx];
        if (!build) { lessonIdx = 1; build = LESSONS[1]; }
        build(box);
        var m = getMission(lessonIdx);
        var go = el('button', 'btn btn-primary btn-small lesson-go', t('ไปที่ภารกิจ: ', 'Go to mission: ') + (m ? m.title : ''));
        go.type = 'button';
        go.addEventListener('click', function () { selectMission(lessonIdx); });
        box.appendChild(go);
        document.querySelectorAll('#learning-center .tab').forEach(function (tab) {
          var on = toInt(tab.getAttribute('data-lesson'), 0) === lessonIdx;
          tab.classList.toggle('is-active', on);
          tab.setAttribute('aria-selected', on ? 'true' : 'false');
        });
      }
      function setLesson(id) {
        id = toInt(id, 1);
        lessonIdx = LESSONS[id] ? id : 1;
      }
  
      /* ---------- CHAT ---------- */
      var TOPIC_BY_TYPE = {
        multiply:       { lesson: 1, th: 'หลักการคูณ (นับขั้นตอนต่อเนื่อง)', en: 'the multiplication principle' },
        factorial:      { lesson: 1, th: 'แฟกทอเรียล n!', en: 'factorials (n!)' },
        factorialSum:   { lesson: 1, th: 'แฟกทอเรียลและผลบวก (ระวัง 0! = 1)', en: 'factorials and sums (careful: 0! = 1)' },
        factorialRatio: { lesson: 1, th: 'การหารแฟกทอเรียลโดยตัดตัวร่วม', en: 'dividing factorials by cancelling' },
        arrangeAll:     { lesson: 1, th: 'การจัดเรียงทั้งหมด = n!', en: 'arranging everything = n!' },
        perm:           { lesson: 2, th: 'การเรียงสับเปลี่ยน P(n,r)', en: 'permutations P(n,r)' },
        solveN:         { lesson: 2, th: 'หา n จาก P(n,r) ที่กำหนด', en: 'finding n from a given P(n,r)' },
        together:       { lesson: 3, th: 'มัดกลุ่มที่ต้องติดกัน', en: 'bundling items that must be together' },
        fixedPosition:  { lesson: 3, th: 'ตำแหน่งที่ถูกกำหนดไว้แล้ว', en: 'fixed positions' },
        groups:         { lesson: 3, th: 'หลายกลุ่มที่ต้องติดกัน', en: 'several groups that stay together' },
        digitsOdd:      { lesson: 3, th: 'จำนวนคี่ (จัดหลักหน่วยก่อน)', en: 'odd numbers (fill the units digit first)' },
        noLeadingZero:  { lesson: 4, th: 'หลักแรกห้ามเป็น 0', en: 'the first digit cannot be 0' },
        notTogether:    { lesson: 3, th: 'ส่วนเติมเต็ม (ทั้งหมด − ติดกัน)', en: 'the complement (total − together)' }
      };
  
      function has(text, words) {
        for (var i = 0; i < words.length; i++) { if (text.indexOf(words[i]) !== -1) { return true; } }
        return false;
      }
  
      function helpText() {
        return t('ฉันช่วยได้เรื่อง:\n• คำนวณ เช่น "5!" หรือ "P(7,3)"\n• อธิบายแฟกทอเรียล / การเรียงสับเปลี่ยน / หลักการนับ\n• "ทำไม 0! = 1"\n• ขอ "คำใบ้" ระหว่างทำภารกิจ\n• "ข้อนี้เกี่ยวกับอะไร" เพื่อดูหัวข้อของโจทย์',
                 'I can help with:\n• Calculations like "5!" or "P(7,3)"\n• Explaining factorials, permutations, counting\n• "Why is 0! = 1"\n• A "hint" during a mission\n• "What is this question about" to see the topic');
      }
  
      /* Returns the reply text for one user message. */
      function reply(raw) {
        var text = String(raw || '').toLowerCase().trim();
        if (!text) { return helpText(); }
  
        /* P(n,r)  or  nPr */
        var pm = text.match(/p\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)/) || text.match(/\b(\d{1,3})\s*p\s*(\d{1,3})\b/);
        if (pm) {
          var pr = safePermutation(pm[1], pm[2]);
          return pr.ok ? 'NEXUS: ' + pr.text + '\n' + t('ลำดับสำคัญ จึงใช้ P(n,r) = n! ÷ (n−r)!', 'Order matters, so P(n,r) = n! ÷ (n−r)!') : pr.text;
        }
  
        /* why 0! = 1 */
        if (/0\s*!/.test(text) && has(text, ['ทำไม', 'why', '= 1', '=1', 'เท่ากับ'])) {
          return t('เพราะ n! = n × (n−1)! ถ้า n = 1 จะได้ 1! = 1 × 0! และ 1! = 1 จึงต้องได้ 0! = 1 ✓\nอีกมุมหนึ่ง: มีวิธีเรียงของ 0 ชิ้นอยู่ 1 วิธี คือไม่เรียงอะไรเลย',
                   'Because n! = n × (n−1)!. For n = 1 this gives 1! = 1 × 0!, and since 1! = 1 we need 0! = 1 ✓\nAnother view: there is exactly 1 way to arrange 0 items — do nothing.');
        }
  
        /* n!  or "factorial of n" */
        var fm = text.match(/(\d{1,3})\s*!/) || text.match(/(?:factorial|แฟกทอเรียล)\s*(?:of|ของ)?\s*(\d{1,3})/);
        if (fm) {
          var fr = safeFactorial(fm[1]);
          return fr.ok ? 'NEXUS: ' + fr.text : fr.text;
        }
  
        /* hint */
        if (has(text, ['hint', 'คำใบ้', 'ใบ้', 'stuck', 'ช่วยหน่อย', 'ไม่เข้าใจ'])) {
          if (!Quiz.active()) {
            return t('ตอนนี้ยังไม่ได้อยู่ในภารกิจ เริ่มภารกิจก่อน แล้วถามฉันอีกครั้งเพื่อขอคำใบ้ของโจทย์ข้อนั้น',
                     'You are not in a mission right now. Start one, then ask me again for a hint on that question.');
          }
          var h = Quiz.giveHint();
          if (!h) { return t('ไม่มีคำใบ้ให้แล้ว', 'No more hints available.'); }
          if (h.exhausted) {
            return t('คำใบ้ครบ 3 ข้อแล้ว ลองตอบดูก่อน หลังตอบแล้วดูเฉลยทีละขั้นได้', 'All 3 hints are used. Try an answer — afterwards you can open the step-by-step solution.');
          }
          return t('คำใบ้ ' + h.n + '/3: ', 'Hint ' + h.n + '/3: ') + h.text + '\n' + t('(นับเป็นการใช้คำใบ้ ได้ XP 70)', '(counts as a hint used: 70 XP)');
        }
  
        /* asking for the answer */
        if (has(text, ['เฉลย', 'บอกคำตอบ', 'คำตอบคือ', 'answer is', 'give me the answer', 'tell me the answer', 'what is the answer'])) {
          return t('ฉันไม่บอกคำตอบตรง ๆ เพราะจะทำให้ไม่ได้ฝึกคิด แต่ขอ "คำใบ้" ได้เลย และหลังตอบแล้วจะดูวิธีทำทีละขั้นได้',
                   'I will not give the answer directly — you would miss the practice. Ask for a "hint", and after you answer you can see the step-by-step solution.');
        }
  
        /* about the current question */
        if (has(text, ['ข้อนี้', 'โจทย์นี้', 'this question', 'this problem', 'current'])) {
          var cur = Quiz.active() ? Quiz.current() : null;
          if (!cur) { return t('ยังไม่มีโจทย์ที่กำลังทำอยู่ เริ่มภารกิจจากเมนู Mission Selection', 'No question in progress. Start a mission from Mission Selection.'); }
          var topic = TOPIC_BY_TYPE[cur.type];
          if (!topic) { return t('ลองอ่านเงื่อนไขของโจทย์ให้ครบ แล้วขอคำใบ้ได้', 'Read every condition carefully, then ask for a hint.'); }
          return t('ข้อนี้เกี่ยวกับ ' + topic.th + ' ดูบทเรียนที่ ' + topic.lesson + ' ใน Learning Center ได้',
                   'This question is about ' + topic.en + '. See lesson ' + topic.lesson + ' in the Learning Center.');
        }
  
        if (has(text, ['เรียงสับเปลี่ยน', 'สับเปลี่ยน', 'permutation', 'p(n'])) {
          return t('การเรียงสับเปลี่ยนคือการเลือกของ r ชิ้นจาก n ชิ้นมาเรียงโดย "ลำดับสำคัญ"\nสูตร: P(n,r) = n! ÷ (n−r)!\nตัวอย่าง: ' + permText(7, 3),
                   'A permutation picks r of n items and arranges them with ORDER mattering.\nFormula: P(n,r) = n! ÷ (n−r)!\nExample: ' + permText(7, 3));
        }
        if (has(text, ['แฟกทอเรียล', 'factorial'])) {
          return t('n! คือผลคูณจำนวนเต็มบวกตั้งแต่ n ลงมาถึง 1 และ 0! = 1\nตัวอย่าง: ' + factText(5),
                   'n! is the product of all positive integers from n down to 1, and 0! = 1.\nExample: ' + factText(5));
        }
        if (has(text, ['หลักการนับ', 'หลักการคูณ', 'counting', 'multiplication principle', 'คูณ'])) {
          return t('หลักการคูณ: งานแรก a วิธี งานสอง b วิธี ทำต่อเนื่องกันได้ a × b วิธี\nตัวอย่าง: เสื้อ 4 ตัว กางเกง 3 ตัว → 4 × 3 = 12 แบบ',
                   'Multiplication principle: task 1 in a ways, task 2 in b ways → a × b ways.\nExample: 4 shirts and 3 pants → 4 × 3 = 12 outfits.');
        }
        if (has(text, ['สูตร', 'formula'])) {
          return 'n! = n × (n−1) × … × 1,  0! = 1\nP(n,r) = n! ÷ (n−r)!\n' + t('ถ้า r = n จะได้ P(n,n) = n!', 'If r = n then P(n,n) = n!');
        }
        if (has(text, ['ติดกัน', 'together', 'adjacent'])) {
          return t('มัดคนที่ต้องติดกันเป็น 1 กลุ่ม เรียงกลุ่มกับคนที่เหลือ แล้วคูณวิธีสลับในกลุ่ม: (n−k+1)! × k!\nตัวอย่าง n=5, k=2: ' + fmt(F(4) * F(2)),
                   'Bundle the people who must be together, arrange the units, then multiply by the orders inside: (n−k+1)! × k!\nExample n=5, k=2: ' + fmt(F(4) * F(2)));
        }
        if (has(text, ['ภารกิจ', 'ด่าน', 'mission', 'progress', 'ความคืบหน้า'])) {
          return t('ผ่านแล้ว ' + doneCount() + '/' + MISSIONS.length + ' ภารกิจ มี ' + state.xp + ' XP และเหรียญ ' + state.badges.length + '/' + BADGES.length,
                   'You have completed ' + doneCount() + '/' + MISSIONS.length + ' missions, ' + state.xp + ' XP and ' + state.badges.length + '/' + BADGES.length + ' badges.');
        }
        if (has(text, ['สวัสดี', 'หวัดดี', 'hello', 'hi ', 'hey']) || text === 'hi') {
          return t('สวัสดี ' + state.name + '! พร้อมเจาะระบบหรือยัง ถามฉันเรื่องแฟกทอเรียลหรือการเรียงสับเปลี่ยนได้เลย',
                   'Hello ' + state.name + '! Ready to hack? Ask me about factorials or permutations.');
        }
        if (has(text, ['ขอบคุณ', 'thank'])) { return t('ยินดีเสมอ ไปเจาะระบบต่อกันเลย', 'Anytime. Back to the hack!'); }
        if (has(text, ['ช่วย', 'help', 'ทำอะไรได้'])) { return helpText(); }
  
        return t('ฉันยังไม่เข้าใจข้อความนี้ ลองพิมพ์ "5!" หรือ "P(7,3)" หรือ "อธิบายการเรียงสับเปลี่ยน"\n\n' + helpText(),
                 'I did not understand that. Try "5!", "P(7,3)" or "explain permutations".\n\n' + helpText());
      }
  
      function push(who, text) {
        log.push({ who: who, text: String(text) });
        if (log.length > MAX_LOG) { log.shift(); }
      }
      function appendBubble(who, text) {
        var box = $('chat-log');
        if (!box) { return; }
        var div = el('div', 'chat-msg ' + who);
        div.textContent = String(text).replace(/^NEXUS:\s*/, '');
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
      }
  
      function renderQuick() {
        var box = $('chat-quick');
        if (!box) { return; }
        box.textContent = '';
        var items = isEn()
          ? ['5!', 'P(7,3)', 'Why is 0! = 1', 'Explain permutations', 'Hint', 'This question']
          : ['5!', 'P(7,3)', 'ทำไม 0! = 1', 'อธิบายการเรียงสับเปลี่ยน', 'ขอคำใบ้', 'ข้อนี้เกี่ยวกับอะไร'];
        items.forEach(function (label) {
          var b = el('button', 'btn btn-small chip', label);
          b.type = 'button';
          b.addEventListener('click', function () { send(label); });
          box.appendChild(b);
        });
      }
  
      function renderChat() {
        var box = $('chat-log');
        if (!box) { return; }
        if (!log.length) {
          push('nexus', t('สวัสดี ' + state.name + '! ฉันคือ NEXUS ผู้ช่วย AI ของคุณ ถามฉันได้เลย เช่น "5!" หรือ "P(7,3)"',
                          'Hello ' + state.name + '! I am NEXUS, your AI mentor. Ask me anything, e.g. "5!" or "P(7,3)".'));
        }
        box.textContent = '';
        log.forEach(function (m) { appendBubble(m.who, m.text); });
        renderQuick();
        var back = $('btn-mentor-return');
        if (back) { back.classList.toggle('is-hidden', !Quiz.active()); }
      }
  
      function send(raw) {
        var text = String(raw == null ? '' : raw).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 120);
        if (!text) { return; }
        push('user', text);
        appendBubble('user', text);
        Sound.play('click');
        var answer = reply(text);
        clearTimeout(replyTimer);
        replyTimer = setTimeout(function () {
          push('nexus', answer);
          if (currentScreen === 'ai-mentor') { appendBubble('nexus', answer); }
          Sound.play('type');
        }, reducedMotion() ? 0 : 250);
      }
  
      function bind() {
        var form = $('chat-form'), input = $('chat-input');
        if (form && input) {
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            send(input.value);
            input.value = '';
          });
        }
        document.querySelectorAll('#learning-center .tab').forEach(function (tab) {
          tab.addEventListener('click', function () { setLesson(tab.getAttribute('data-lesson')); renderLessons(); });
        });
        var learn = $('btn-briefing-learn');
        if (learn) { learn.addEventListener('click', function () { setLesson(game.missionId); }); }
        var back = $('btn-mentor-return');
        if (back) { back.addEventListener('click', function () { showScreen(Quiz.active() ? 'mission-terminal' : 'mission-select'); }); }
      }
  
      function resetChat() { log = []; clearTimeout(replyTimer); }
  
      return {
        renderLessons: renderLessons, renderChat: renderChat, setLesson: setLesson, bind: bind, resetChat: resetChat,
        reply: reply, safeFactorial: safeFactorial, safePermutation: safePermutation
      };
    })();
  
    /* ---------- 11. PROFILE / SETTINGS ACTIONS ---------- */
    function saveName() {
      var input = $('input-player-name');
      var msg = $('profile-name-msg');
      if (!input || !msg) { return; }
      var name = cleanName(input.value);
      msg.classList.remove('is-error');
      if (!name) {
        msg.classList.add('is-error');
        msg.textContent = tr('กรุณาใส่ชื่ออย่างน้อย 1 ตัวอักษร', 'Please enter at least 1 character');
        return;
      }
      state.name = name;
      save();
      input.value = name;
      msg.textContent = tr('บันทึกชื่อแล้ว ✓', 'Name saved ✓');
    }
  
    function bindSettings() {
      var music = $('toggle-music'), sfx = $('toggle-sfx'), vol = $('volume-range'), lang = $('select-lang');
      if (music) { music.addEventListener('change', function () { state.settings.music = music.checked; save(); renderHud(); Sound.refresh(); }); }
      if (sfx)   { sfx.addEventListener('change', function () { state.settings.sfx = sfx.checked; save(); renderHud(); Sound.refresh(); }); }
      if (vol)   {
        vol.addEventListener('input', function () { state.settings.volume = clamp(toInt(vol.value, 60), 0, 100); save(); Sound.refresh(); });
        vol.addEventListener('change', function () { Sound.play('click'); });
      }
      if (lang)  { lang.addEventListener('change', function () { state.settings.lang = lang.value === 'en' ? 'en' : 'th'; save(); toast(tr('เปลี่ยนภาษา NEXUS เป็นไทย', 'NEXUS language set to English')); }); }
  
      var soundBtn = $('btn-sound');
      if (soundBtn) {
        soundBtn.addEventListener('click', function () {
          var turnOn = !(state.settings.music || state.settings.sfx);
          state.settings.music = turnOn;
          state.settings.sfx = turnOn;
          save();
          renderHud();
          renderSettings();
          Sound.refresh();
          toast(turnOn ? tr('เปิดเสียงแล้ว', 'Sound on') : tr('ปิดเสียงแล้ว', 'Sound off'));
        });
      }
  
      var reset = $('btn-reset');
      if (reset) {
        reset.addEventListener('click', function () {
          openModal({
            title: 'RESET DATA',
            message: tr('ลบความคืบหน้า XP และเหรียญทั้งหมด? การกระทำนี้ย้อนกลับไม่ได้',
                        'Delete all progress, XP and badges? This cannot be undone.'),
            okText: tr('ลบข้อมูล', 'Delete'),
            onOk: function () {
              Store.clear();
              state = normalizeState(null);
              game.missionId = null; game.session = null; game.lastResult = null;
              Quiz.reset();
              Nexus.resetChat();
              save();
              renderHud();
              showScreen('main-menu');
              toast(tr('รีเซ็ตข้อมูลเรียบร้อย', 'Data reset'));
            }
          });
        });
      }
    }
  
    /* ---------- 12. EVENTS ---------- */
    function bindEvents() {
      /* Browsers only allow audio after a user gesture. */
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
        document.addEventListener(ev, function () { Sound.unlock(); }, { passive: true });
      });
      document.addEventListener('click', function (e) {
        var nav = e.target.closest('[data-nav]');
        if (nav) { Sound.play('click'); showScreen(nav.getAttribute('data-nav')); return; }
        var start = e.target.closest('[data-start-mission]');
        if (start) { selectMission(toInt(start.getAttribute('data-start-mission'), 0)); }
      });
  
      var begin = $('btn-begin-mission');
      if (begin) { begin.addEventListener('click', beginMission); }
  
      var saveBtn = $('btn-save-name');
      if (saveBtn) { saveBtn.addEventListener('click', saveName); }
      var nameInput = $('input-player-name');
      if (nameInput) { nameInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { saveName(); } }); }
  
      var unlockBtn = $('btn-unlock-continue');
      if (unlockBtn) {
        unlockBtn.addEventListener('click', function () {
          var cb = game.afterUnlock; game.afterUnlock = null;
          if (typeof cb === 'function') { cb(); } else { showScreen('mission-select'); }
        });
      }
      var nextBtn = $('btn-success-next');
      if (nextBtn) { nextBtn.addEventListener('click', goNextAfterSuccess); }
  
      var modalOk = $('modal-ok'), modalCancel = $('modal-cancel'), modal = $('modal');
      if (modalOk) { modalOk.addEventListener('click', function () { var fn = modalHandler; closeModal(); if (fn) { fn(); } }); }
      if (modalCancel) { modalCancel.addEventListener('click', closeModal); }
      if (modal) { modal.addEventListener('click', function (e) { if (e.target === modal) { closeModal(); } }); }
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal && !modal.classList.contains('is-hidden')) { closeModal(); }
      });
  
      Quiz.bind();
      Nexus.bind();
      bindSettings();
    }
  
    /* ---------- 13. SPLASH ---------- */
    function runSplash() {
      var fill = $('loader-fill');
      var bar = document.querySelector('.loader');
      var startBtn = $('btn-start');
      var text = $('loader-text');
      if (startBtn) { startBtn.classList.add('is-hidden'); }
      var steps = SPLASH_LINES.length;
      var interval = reducedMotion() ? 40 : 450;
      var i = 0;
      (function tick() {
        i++;
        var pct = Math.round(i / steps * 100);
        if (fill) { fill.style.width = pct + '%'; }
        if (bar) { bar.setAttribute('aria-valuenow', String(pct)); }
        if (text) { text.textContent = SPLASH_LINES[i - 1]; }
        if (i < steps) { setTimeout(tick, interval); }
        else if (startBtn) { startBtn.classList.remove('is-hidden'); startBtn.focus(); }
      })();
    }
  
    /* ---------- 14. INIT ---------- */
    function init() {
      state = normalizeState(state);
      evaluateBadges();
      save();
      renderHud();
      Sound.init();
      bindEvents();
      runSplash();
    }
  
    /* Public surface for later phases and for manual testing. */
    window.CyberLock = {
      MISSIONS: MISSIONS,
      REWARDS: REWARDS,
      getState: function () { return JSON.parse(JSON.stringify(state)); },
      Game: {
        selectMission: selectMission,
        awardQuestion: awardQuestion,
        completeMission: completeMission,
        finishMission: finishMission,
        isUnlocked: isUnlocked,
        hasAnswered: function (missionId, questionId) {
          var m = state.missions[missionId];
          return !!(m && m.answered[String(questionId)]);
        }
      },
      Math: MathEngine,
      Bank: Bank,
      Quiz: { start: Quiz.start, active: Quiz.active, current: Quiz.current },
      Nexus: Nexus,
      UI: { showScreen: showScreen, toast: toast, typeText: typeText, openModal: openModal, renderHud: renderHud },
      Sound: Sound
      /*        PHASE 6 will replace Sound with real audio */
    };
  
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); }
    else { init(); }
  })();