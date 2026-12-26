/* MKA Store – jambatan: page di GitHub panggil Apps Script sama macam google.script.run
 * Guna: <script src="mka-bridge.js"></script> sebelum script page.
 * ?env=live -> LIVE. Default: STAGING (selamat untuk test). */
(function () {
  var URLS = {
    live: 'https://script.google.com/macros/s/AKfycbxFhdOWmBzxufssJ9pHGkKkNP2pdJ_28yonY36xhjbzyCicwwwiE1t_D9kJ8UYPD6i_/exec',
    stg: 'https://script.google.com/macros/s/AKfycbwrP2j9ZjkwEF8KNMhnG-XZmfdcGlgpZvvl-Z-OV4T9j9E5ZIZ2HxJ0gZwh6yV2Y3fn/exec'
  };
  var env = (window.MKA_ENV || (/[?&]env=live\b/.test(location.search) ? 'live' : 'stg'));
  var API = window.MKA_API || URLS[env];

  function call(fn, args, ok, fail, uo) {
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // tiada preflight CORS
      body: JSON.stringify({ api: 'rpc', fn: fn, args: args }),
      redirect: 'follow'
    }).then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.ok) { if (ok) ok(j.r, uo); }
        else { var e = new Error((j && j.error) || 'Server error'); if (fail) fail(e, uo); else console.error(e); }
      })
      .catch(function (e) {
        var er = new Error('Connection problem – please try again. (' + (e && e.message || e) + ')');
        if (fail) fail(er, uo); else console.error(er);
      });
  }
  function runner(ok, fail, uo) {
    return new Proxy({}, {
      get: function (t, k) {
        if (k === 'withSuccessHandler') return function (f) { return runner(f, fail, uo); };
        if (k === 'withFailureHandler') return function (f) { return runner(ok, f, uo); };
        if (k === 'withUserObject') return function (o) { return runner(ok, fail, o); };
        if (typeof k !== 'string') return undefined;
        return function () { call(k, [].slice.call(arguments), ok, fail, uo); };
      }
    });
  }
  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.run = runner();
  window.google.script.host = window.google.script.host || { close: function () {}, setHeight: function () {}, setWidth: function () {} };
  window.google.script.url = window.google.script.url || { getLocation: function (cb) {   // sama macam Apps Script
    var p = {}, ps = {};
    new URLSearchParams(location.search).forEach(function (v, k) { if (!(k in p)) p[k] = v; (ps[k] = ps[k] || []).push(v); });
    cb({ parameter: p, parameters: ps, hash: location.hash.replace(/^#/, '') });
  } };
  window.MKA_BRIDGE = { env: env, api: API, urls: URLS };
})();
