export function installNavigation(nav, contentId) {
  let current = new URL(location.href);
  let pending;
  let entry = 0;
  let nextEntry = 0;
  const positions = new Map();
  history.scrollRestoration = 'manual';
  history.replaceState({ ...history.state, entry }, '');

  const saveScroll = () => positions.set(entry, [window.scrollX, window.scrollY]);
  const pushEntry = (url) => {
    entry = ++nextEntry;
    history.pushState({ entry }, '', url);
  };

  function restoreScroll(url, state) {
    if (url.hash) {
      let id = url.hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Keep the literal fragment if it contains invalid percent encoding.
      }
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(...(positions.get(state?.entry) ?? [0, 0]));
  }

  async function navigate(url, fromHistory, state) {
    pending?.abort();
    const request = new AbortController();
    pending = request;

    try {
      if (url.href !== current.href) {
        const response = await fetch(url, { signal: request.signal });
        if (!response.ok || new URL(response.url).origin !== location.origin) {
          throw new Error('Nie udało się pobrać podstrony.');
        }
        const html = await response.text();
        if (request.signal.aborted) return;

        const page = new DOMParser().parseFromString(html, 'text/html');
        const nextContent = page.getElementById(contentId);
        const oldContent = document.getElementById(contentId);
        if (!nextContent || !oldContent) throw new Error('Brak treści podstrony.');

        if (!fromHistory) {
          if (location.href === current.href) saveScroll();
          pushEntry(url);
        }
        current = url;
        oldContent.replaceWith(document.importNode(nextContent, true));
        document.title = page.title;
        if (!fromHistory) document.getElementById(contentId).focus({ preventScroll: true });
      } else if (!fromHistory && location.href !== current.href) {
        pushEntry(url);
      }

      if (fromHistory) entry = state?.entry;
      nav.setCurrent(url.pathname);
      restoreScroll(url, state);
    } catch {
      if (request.signal.aborted) return;
      if (fromHistory) location.replace(url);
      else location.assign(url);
    } finally {
      if (pending === request) pending = undefined;
    }
  }

  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.hasAttribute('download') || (link.target && link.target !== '_self') ||
        link.origin !== location.origin) return;

    event.preventDefault();
    void navigate(new URL(link.href), false);
  });

  window.addEventListener('scroll', () => {
    if (location.href === current.href) saveScroll();
  }, { passive: true });

  window.addEventListener('popstate', (event) => {
    void navigate(new URL(location.href), true, event.state);
  });

  nav.setCurrent(current.pathname);
}
