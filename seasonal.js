/* Gen QR TH — one-time New Year theme. Dates are Bangkok time (UTC+07:00). */
(() => {
  'use strict';
  const start = Date.parse('2026-12-24T00:00:00+07:00');
  const end = Date.parse('2027-01-06T00:00:00+07:00');
  const root = document.documentElement;
  const preview = new URLSearchParams(location.search).get('preview') === 'new-year';
  const rootURL = new URL('.', document.currentScript.src);
  const originals = new Map();
  let timer;
  function refreshSeason() {
    clearTimeout(timer);
    const now = Date.now();
    // Preview is available before the campaign starts. After expiry, all URLs use the normal theme.
    const active = now < end && (now >= start || preview);
    root.classList.toggle('new-year', active);
    const greeting = document.getElementById('new-year-note');
    if (greeting) greeting.hidden = !active;
    for (const note of document.querySelectorAll('[data-new-year-note]')) note.hidden = !active;
    if (preview && active) {
      for (const link of document.querySelectorAll('a[href]')) {
        const href = originals.get(link) ?? link.getAttribute('href');
        if (!href || href.startsWith('#')) continue;
        const url = new URL(href, location.href);
        if (url.origin !== rootURL.origin || !url.pathname.startsWith(rootURL.pathname)) continue;
        if (!originals.has(link)) originals.set(link, href);
        url.searchParams.set('preview','new-year'); link.setAttribute('href',url.pathname+url.search+url.hash);
      }
    } else { for (const [link, href] of originals) link.setAttribute('href', href); originals.clear(); }
    const nextBoundary = now < start ? start : end;
    if(now < end) timer = setTimeout(refreshSeason, Math.max(1, Math.min(60000, nextBoundary - now)));
  }
  refreshSeason();
  document.addEventListener('DOMContentLoaded', refreshSeason, {once: true});
  document.addEventListener('visibilitychange', refreshSeason);
  window.addEventListener('pageshow', refreshSeason);
  window.addEventListener('focus', refreshSeason);
})();
