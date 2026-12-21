'use strict';

/*
 * The language of the visitor. English lives at /, Italian at /it/. A browser whose first language is Italian is taken
 * to /it/ the first time; a language chosen with the switch (data-lang on its links) is remembered in this browser and
 * always wins. No cookie: localStorage, and when that is blocked the page simply stays where it is.
 */

const LANGUAGE_KEY = 'innerorbit-lang';
const HOME = { en: '/', it: '/it/' };

/** Where to take the visitor, or null to stay. */
function languageTarget({ path, browserLanguages, saved }) {
  const here = path.startsWith('/it/') ? 'it' : 'en';
  let wanted = saved;
  if (wanted !== 'en' && wanted !== 'it') {
    // Without a choice only the English page moves a browser in Italian: who opens /it/ asked for it.
    if (here !== 'en') return null;
    wanted = (browserLanguages[0] ?? '').toLowerCase().startsWith('it') ? 'it' : 'en';
  }
  return wanted === here ? null : HOME[wanted];
}

if (typeof module !== 'undefined') {
  module.exports = { languageTarget };
} else {
  let saved = null;
  try {
    saved = window.localStorage.getItem(LANGUAGE_KEY);
  } catch {
    // Storage blocked: no choice to remember, the switch still works as a plain link.
  }
  const target = languageTarget({ path: window.location.pathname, browserLanguages: navigator.languages ?? [], saved });
  if (target !== null) window.location.replace(target);
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-lang]');
    if (link === null) return;
    try {
      window.localStorage.setItem(LANGUAGE_KEY, link.dataset.lang);
    } catch {
      // Storage blocked: the link takes the visitor there anyway, the choice is just not remembered.
    }
  });
}
