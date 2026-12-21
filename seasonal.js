/* Gen QR TH — one-time New Year theme. Dates are Bangkok time (UTC+07:00). */
(() => {
  'use strict';
  const start = Date.parse('2026-12-24T00:00:00+07:00');
  const end = Date.parse('2027-01-06T00:00:00+07:00');
  const root = document.documentElement;
  const preview = new URLSearchParams(location.search).get('preview') === 'new-year';
  let timer;
  function refreshSeason() {
    clearTimeout(timer);
    const now = Date.now();
    // Preview is available before the campaign starts. After expiry, all URLs use the normal theme.
    const active = now < end && (now >= start || preview);
    root.classList.toggle('new-year', active);
    const greeting = document.getElementById('new-year-note');
    if (greeting) greeting.hidden = !active;
    const nextBoundary = now < start ? start : end;
    timer = setTimeout(refreshSeason, Math.max(1, Math.min(60000, nextBoundary > now ? nextBoundary - now : 60000)));
  }
  refreshSeason();
  document.addEventListener('DOMContentLoaded', refreshSeason, {once: true});
  document.addEventListener('visibilitychange', refreshSeason);
  window.addEventListener('pageshow', refreshSeason);
  window.addEventListener('focus', refreshSeason);
})();
