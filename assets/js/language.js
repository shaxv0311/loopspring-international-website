(() => {
  if (!['/', '/index.html'].includes(location.pathname)) return;
  const supported = new Set(document.currentScript.dataset.languages.split(' '));
  let language;
  try {
    language = localStorage.getItem('ls_lang');
  } catch {
    // Browser privacy settings can disable storage.
  }
  if (!supported.has(language)) {
    const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
    language = preferences.map(tag => {
      const code = (tag || '').toLowerCase().split(/[-_]/)[0];
      if (code === 'tl') return 'fil';
      if (code === 'in') return 'id';
      return code;
    }).find(code => supported.has(code)) || 'en';
  }
  location.replace('/' + language + '/' + location.search + location.hash);
})();
