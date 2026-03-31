/* i18n: 12 languages. Entire IIFE wrapped in try/catch per project i18n rules. */
try {
  (function () {
    'use strict';

    var SUPPORTED = ['ko', 'en', 'ja', 'zh', 'hi', 'ru', 'es', 'pt', 'id', 'tr', 'de', 'fr'];

    function I18n() {
      this.translations = {};
      this.fallback = {};
      this.supportedLanguages = SUPPORTED;
      this.currentLang = this.detectLanguage();
    }

    I18n.prototype.detectLanguage = function () {
      var saved = localStorage.getItem('appLanguage');
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
      var browser = (navigator.language || '').split('-')[0].toLowerCase();
      if (SUPPORTED.indexOf(browser) !== -1) return browser;
      return 'en';
    };

    I18n.prototype.loadTranslations = function (lang) {
      var self = this;
      if (self.translations[lang]) return Promise.resolve(self.translations[lang]);
      return fetch('js/locales/' + lang + '.json')
        .then(function (res) {
          if (!res.ok) throw new Error('load ' + lang);
          return res.json();
        })
        .then(function (data) {
          self.translations[lang] = data;
          return data;
        })
        .catch(function (err) {
          console.error('i18n load error:', err);
          if (lang !== 'en') return self.loadTranslations('en');
          return {};
        });
    };

    I18n.prototype.t = function (key, defaultValue) {
      var keys = key.split('.');
      function walk(root) {
        var v = root;
        for (var i = 0; i < keys.length; i++) {
          if (v && typeof v === 'object' && keys[i] in v) v = v[keys[i]];
          else return null;
        }
        return typeof v === 'string' ? v : null;
      }
      var cur = walk(this.translations[this.currentLang]);
      if (cur) return cur;
      var fb = walk(this.fallback);
      if (fb) return fb;
      return defaultValue !== undefined ? defaultValue : key;
    };

    I18n.prototype.setLanguage = function (lang) {
      var self = this;
      if (SUPPORTED.indexOf(lang) === -1) return Promise.resolve(false);
      return this.loadTranslations(lang).then(function () {
        self.currentLang = lang;
        localStorage.setItem('appLanguage', lang);
        document.documentElement.lang = lang;
        self.updateUI();
        self.updateLangButtons();
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: lang } }));
        return true;
      });
    };

    I18n.prototype.updateUI = function () {
      var self = this;
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var key = el.getAttribute('data-i18n');
        var text = self.t(key);
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          if (el.placeholder !== undefined) el.placeholder = text;
        } else if (el.tagName === 'META') {
          el.setAttribute('content', text);
        } else {
          el.textContent = text;
        }
      });
      var titleEl = document.querySelector('title[data-i18n]');
      if (titleEl) document.title = self.t(titleEl.getAttribute('data-i18n'));
    };

    I18n.prototype.updateLangButtons = function () {
      var lang = this.currentLang;
      document.querySelectorAll('.lang-option').forEach(function (btn) {
        if (btn.getAttribute('data-lang') === lang) btn.classList.add('active');
        else btn.classList.remove('active');
      });
    };

    I18n.prototype.getCurrentLanguage = function () {
      return this.currentLang;
    };

    I18n.prototype.init = function () {
      var self = this;
      return this.loadTranslations(this.currentLang)
        .then(function () {
          if (self.currentLang !== 'en') {
            return self.loadTranslations('en').then(function (data) {
              self.fallback = data || self.translations.en || {};
            });
          }
          self.fallback = self.translations.en || {};
        })
        .then(function () {
          self.updateUI();
          self.updateLangButtons();
          document.documentElement.lang = self.currentLang;
        });
    };

    window.i18n = new I18n();
  })();
} catch (e) {
  console.error('i18n IIFE error:', e);
}
