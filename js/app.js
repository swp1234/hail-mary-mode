/**
 * Hail Mary Mode Test — 12 questions, 4 axes, 4 result types.
 * Axis order: pressure, containment, risk, bond
 */
(function () {
  'use strict';

  var AXES = ['pressure', 'containment', 'risk', 'bond'];
  var TYPE_ORDER = ['missionBrain', 'signalKeeper', 'chaosPilot', 'lastLightGuardian'];

  var TYPE_WEIGHTS = {
    missionBrain: [2, 0.35, 0.75, 0.65],
    signalKeeper: [0.35, 2, 0.45, 0.7],
    chaosPilot: [0.7, 0.45, 2, 0.65],
    lastLightGuardian: [0.65, 0.7, 0.45, 2]
  };

  var TYPE_META = {
    missionBrain: { emoji: '\u{1F9E0}', color: '#ff8c42' },
    signalKeeper: { emoji: '\u{1F6E1}', color: '#38bdf8' },
    chaosPilot: { emoji: '\u{1F680}', color: '#a78bfa' },
    lastLightGuardian: { emoji: '\u{1F536}', color: '#34d399' }
  };

  var QUESTIONS = [];
  for (var qi = 0; qi < 12; qi++) {
    QUESTIONS.push({
      id: qi,
      icon: ['\u{1F6F0}', '\u{1F50B}', '\u{1F9EC}', '\u{1F9EA}', '\u{1F4D0}', '\u{1F91D}', '\u{1F6E0}', '\u{1F4E1}', '\u{1F9ED}', '\u{2696}', '\u{2728}', '\u{1F30D}'][qi],
      questionKey: 'question.' + qi,
      optionKeys: ['question.' + qi + 'a', 'question.' + qi + 'b', 'question.' + qi + 'c', 'question.' + qi + 'd']
    });
  }

  /* Each key: [pressure, containment, risk, bond] points 0-3 */
  var SCORE_MAP = {
    '0a': [3, 1, 0, 1], '0b': [0, 3, 1, 1], '0c': [1, 0, 3, 1], '0d': [1, 1, 1, 3],
    '1a': [3, 0, 1, 1], '1b': [1, 3, 0, 1], '1c': [0, 1, 3, 2], '1d': [1, 1, 1, 3],
    '2a': [3, 1, 1, 0], '2b': [1, 3, 1, 0], '2c': [1, 0, 3, 2], '2d': [0, 2, 1, 3],
    '3a': [2, 2, 1, 1], '3b': [1, 3, 2, 0], '3c': [1, 1, 3, 2], '3d': [1, 1, 1, 3],
    '4a': [3, 2, 0, 0], '4b': [0, 3, 1, 2], '4c': [1, 1, 3, 1], '4d': [1, 1, 0, 3],
    '5a': [3, 1, 1, 0], '5b': [0, 3, 2, 1], '5c': [2, 0, 3, 0], '5d': [1, 2, 1, 2],
    '6a': [3, 0, 2, 0], '6b': [1, 3, 1, 1], '6c': [0, 1, 3, 2], '6d': [1, 1, 1, 3],
    '7a': [2, 3, 0, 0], '7b': [1, 2, 2, 0], '7c': [1, 0, 3, 2], '7d': [0, 1, 1, 3],
    '8a': [3, 1, 0, 1], '8b': [0, 3, 1, 2], '8c': [1, 1, 3, 1], '8d': [1, 1, 2, 3],
    '9a': [3, 0, 1, 1], '9b': [1, 3, 1, 0], '9c': [0, 1, 3, 2], '9d': [1, 2, 1, 3],
    '10a': [3, 2, 0, 0], '10b': [1, 3, 0, 2], '10c': [1, 0, 3, 2], '10d': [0, 1, 1, 3],
    '11a': [2, 1, 2, 1], '11b': [1, 3, 1, 1], '11c': [1, 1, 3, 2], '11d': [1, 2, 1, 3]
  };

  function getMaxPerAxis() {
    var sums = [0, 0, 0, 0];
    var letters = ['a', 'b', 'c', 'd'];
    for (var q = 0; q < 12; q++) {
      for (var ax = 0; ax < 4; ax++) {
        var best = 0;
        for (var oi = 0; oi < 4; oi++) {
          var v = SCORE_MAP[q + letters[oi]];
          if (v) best = Math.max(best, v[ax]);
        }
        sums[ax] += best;
      }
    }
    return sums;
  }

  var AXIS_MAX = null;

  function t(key) {
    if (window.i18n && typeof window.i18n.t === 'function') return window.i18n.t(key);
    return key;
  }

  function HailMaryApp() {
    this.current = 0;
    this.answers = [];
    this.axisTotals = [0, 0, 0, 0];
    this.resultTypeId = null;
    AXIS_MAX = AXIS_MAX || getMaxPerAxis();
    this.bind();
    this.onReady();
  }

  HailMaryApp.prototype.onReady = function () {
    this.hideLoader();
    this.refreshStaticCopy();
    document.querySelectorAll('.ad-banner .adsbygoogle').forEach(function () {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {}
    });
    if (typeof gtag === 'function') {
      gtag('event', 'page_view', { page_title: 'Hail Mary Mode Test' });
    }
  };

  HailMaryApp.prototype.hideLoader = function () {
    var loader = document.getElementById('app-loader');
    if (!loader) return;
    setTimeout(function () {
      loader.classList.add('hidden');
    }, 280);
  };

  HailMaryApp.prototype.bind = function () {
    var self = this;
    document.getElementById('btn-start').addEventListener('click', function () { self.start(); });
    document.getElementById('btn-retry').addEventListener('click', function () { self.restart(); });
    document.getElementById('theme-btn').addEventListener('click', function () { self.toggleTheme(); });
    document.getElementById('lang-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      document.getElementById('lang-menu').classList.toggle('hidden');
    });
    document.querySelectorAll('.lang-option').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var lang = btn.getAttribute('data-lang');
        if (window.i18n) {
          window.i18n.setLanguage(lang).then(function () {
            document.getElementById('lang-menu').classList.add('hidden');
            if (document.getElementById('screen-quiz').classList.contains('active')) self.renderQuestion();
            if (document.getElementById('screen-result').classList.contains('active')) self.renderResult();
            self.refreshStaticCopy();
          });
        }
      });
    });
    document.addEventListener('click', function () {
      document.getElementById('lang-menu').classList.add('hidden');
    });
    document.getElementById('btn-share-twitter').addEventListener('click', function () { self.shareTwitter(); });
    document.getElementById('btn-copy').addEventListener('click', function () { self.shareCopy(this); });
    document.getElementById('btn-save-card').addEventListener('click', function () { self.saveCard(this); });

    window.addEventListener('languageChanged', function () {
      self.refreshStaticCopy();
    });

    this.initTheme();
  };

  HailMaryApp.prototype.initTheme = function () {
    var saved = localStorage.getItem('hmm-theme');
    var dark = saved ? saved === 'dark' : true;
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.getElementById('theme-btn').textContent = dark ? '\u2600\uFE0F' : '\u{1F319}';
  };

  HailMaryApp.prototype.toggleTheme = function () {
    var dark = document.documentElement.getAttribute('data-theme') !== 'light';
    dark = !dark;
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('hmm-theme', dark ? 'dark' : 'light');
    document.getElementById('theme-btn').textContent = dark ? '\u2600\uFE0F' : '\u{1F319}';
  };

  HailMaryApp.prototype.showScreen = function (id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active'); });
    var el = document.getElementById(id);
    if (el) el.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  HailMaryApp.prototype.start = function () {
    this.current = 0;
    this.answers = [];
    this.axisTotals = [0, 0, 0, 0];
    this.showScreen('screen-quiz');
    this.renderQuestion();
    if (typeof gtag === 'function') gtag('event', 'hail_mary_start');
  };

  HailMaryApp.prototype.restart = function () {
    this.showScreen('screen-start');
    if (typeof gtag === 'function') gtag('event', 'hail_mary_retry');
  };

  HailMaryApp.prototype.renderQuestion = function () {
    var q = QUESTIONS[this.current];
    var total = QUESTIONS.length;
    document.getElementById('progress-label').textContent = (this.current + 1) + ' / ' + total;
    document.getElementById('progress-fill').style.width = ((this.current + 1) / total) * 100 + '%';
    document.getElementById('q-icon').textContent = q.icon;
    document.getElementById('q-text').textContent = t(q.questionKey);
    var list = document.getElementById('options-list');
    list.innerHTML = '';
    var letters = ['A', 'B', 'C', 'D'];
    for (var i = 0; i < 4; i++) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'option-card';
      card.setAttribute('data-idx', String(i));
      card.innerHTML =
        '<span class="option-letter">' + letters[i] + '</span>' +
        '<span class="option-text"></span>';
      card.querySelector('.option-text').textContent = t(q.optionKeys[i]);
      card.addEventListener('click', this.onPick.bind(this, i));
      list.appendChild(card);
    }
  };

  HailMaryApp.prototype.onPick = function (optIdx) {
    var q = QUESTIONS[this.current];
    var key = q.id + ['a', 'b', 'c', 'd'][optIdx];
    var vec = SCORE_MAP[key];
    this.answers[q.id] = key;
    if (vec) {
      for (var i = 0; i < 4; i++) this.axisTotals[i] += vec[i];
    }
    var list = document.querySelectorAll('#options-list .option-card');
    list.forEach(function (c, i) {
      c.disabled = true;
      if (i === optIdx) c.classList.add('selected');
    });
    var self = this;
    setTimeout(function () {
      if (self.current < QUESTIONS.length - 1) {
        self.current++;
        self.renderQuestion();
      } else {
        self.finish();
      }
    }, 420);
  };

  HailMaryApp.prototype.computeType = function () {
    var scores = {};
    var a = this.axisTotals;
    TYPE_ORDER.forEach(function (tid) {
      var w = TYPE_WEIGHTS[tid];
      scores[tid] = a[0] * w[0] + a[1] * w[1] + a[2] * w[2] + a[3] * w[3];
    });
    var best = TYPE_ORDER[0];
    var bestV = scores[best];
    TYPE_ORDER.forEach(function (tid) {
      if (scores[tid] > bestV) {
        bestV = scores[tid];
        best = tid;
      }
    });
    return best;
  };

  HailMaryApp.prototype.finish = function () {
    this.resultTypeId = this.computeType();
    this.showScreen('screen-result');
    this.renderResult();
    this.initResultAd();
    if (typeof gtag === 'function') {
      gtag('event', 'hail_mary_complete', { result_type: this.resultTypeId });
    }
  };

  HailMaryApp.prototype.initResultAd = function () {
    var slot = document.querySelector('#result-inline-ad .adsbygoogle');
    if (!slot || slot.dataset.pushed === '1') return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      slot.dataset.pushed = '1';
    } catch (e) {}
  };

  HailMaryApp.prototype.renderResult = function () {
    var tid = this.resultTypeId;
    var meta = TYPE_META[tid];
    document.getElementById('result-emoji').textContent = meta.emoji;
    document.getElementById('result-type-name').textContent = t('type.' + tid + '.name');
    document.getElementById('result-tagline').textContent = t('type.' + tid + '.tagline');
    document.getElementById('result-desc').textContent = t('type.' + tid + '.desc');
    var traits = document.getElementById('traits-list');
    traits.innerHTML = '';
    for (var ti = 1; ti <= 3; ti++) {
      var li = document.createElement('li');
      li.textContent = t('type.' + tid + '.trait' + ti);
      traits.appendChild(li);
    }
    var bars = document.getElementById('axis-bars');
    bars.innerHTML = '';
    var colors = ['#ff8c42', '#38bdf8', '#a78bfa', '#34d399'];
    for (var ax = 0; ax < 4; ax++) {
      var maxV = AXIS_MAX[ax] || 1;
      var pct = Math.round((this.axisTotals[ax] / maxV) * 100);
      pct = Math.min(100, Math.max(0, pct));
      var row = document.createElement('div');
      row.className = 'axis-row';
      row.innerHTML =
        '<div class="axis-row-head">' +
        '<span class="axis-label">' + t('axis.' + AXES[ax]) + '</span>' +
        '<span class="axis-pct" style="color:' + colors[ax] + '">' + pct + '%</span>' +
        '</div>' +
        '<div class="axis-track"><div class="axis-fill" style="background:' + colors[ax] + ';width:0" data-w="' + pct + '"></div></div>';
      bars.appendChild(row);
    }
    requestAnimationFrame(function () {
      document.querySelectorAll('.axis-fill').forEach(function (el) {
        el.style.width = el.getAttribute('data-w') + '%';
      });
    });
  };

  HailMaryApp.prototype.refreshStaticCopy = function () {
    if (window.i18n && typeof window.i18n.updateUI === 'function') window.i18n.updateUI();
  };

  HailMaryApp.prototype.shareTwitter = function () {
    var tid = this.resultTypeId || 'missionBrain';
    var name = t('type.' + tid + '.name');
    var text = t('share.twitterText').replace('{type}', name);
    var url = 'https://dopabrain.com/hail-mary-mode/';
    window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(text + ' ' + url), '_blank');
    if (typeof gtag === 'function') gtag('event', 'share', { method: 'twitter' });
  };

  HailMaryApp.prototype.shareCopy = function (btn) {
    var url = 'https://dopabrain.com/hail-mary-mode/';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        btn.textContent = t('share.copied');
        setTimeout(function () {
          btn.textContent = t('share.copy');
        }, 2000);
      });
    }
    if (typeof gtag === 'function') gtag('event', 'share', { method: 'url_copy' });
  };

  HailMaryApp.prototype.saveCard = function (btn) {
    if (typeof ResultCard === 'undefined') return;
    var tid = this.resultTypeId;
    var dims = [];
    var colors = ['#ff8c42', '#38bdf8', '#a78bfa', '#34d399'];
    for (var ax = 0; ax < 4; ax++) {
      var maxV = AXIS_MAX[ax] || 1;
      var pct = Math.round((this.axisTotals[ax] / maxV) * 100);
      dims.push({
        label: t('axis.' + AXES[ax]),
        pct: Math.min(100, Math.max(0, pct)),
        color: colors[ax]
      });
    }
    btn.disabled = true;
    var orig = btn.textContent;
    ResultCard.download(
      {
        appName: 'Hail Mary Mode Test',
        typeName: t('type.' + tid + '.name'),
        typeEmoji: TYPE_META[tid].emoji,
        score: '',
        dimensions: dims,
        primaryColor: '#ff8c42',
        tagline: 'dopabrain.com/hail-mary-mode',
        ctaText: t('app.start') + ' \u2192'
      },
      'hail-mary-mode-result.png'
    ).then(function () {
      btn.textContent = t('share.saved');
      setTimeout(function () {
        btn.textContent = orig;
        btn.disabled = false;
      }, 2000);
    }).catch(function () {
      btn.disabled = false;
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    function boot() {
      new HailMaryApp();
    }
    if (window.i18n && typeof window.i18n.init === 'function') {
      window.i18n.init().then(boot).catch(boot);
    } else {
      boot();
    }
  });

  setTimeout(function () {
    if (typeof gtag === 'function') {
      gtag('event', 'page_engage', { event_category: 'hail_mary_mode', engagement_time_msec: 5000 });
    }
  }, 5000);
})();
