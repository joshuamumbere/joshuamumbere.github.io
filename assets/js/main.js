(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */

  const themeButton = document.querySelector('[data-theme-toggle]');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

  const readStoredTheme = () => {
    try {
      const value = localStorage.getItem('theme');
      return value === 'dark' || value === 'light' ? value : null;
    } catch (error) {
      return null;
    }
  };

  const applyTheme = (theme, persist) => {
    root.dataset.theme = theme;

    if (persist) {
      try {
        localStorage.setItem('theme', theme);
      } catch (error) {
        /* Storage can be unavailable in private or restricted contexts. */
      }
    }

    if (themeButton) {
      const isDark = theme === 'dark';
      themeButton.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      themeButton.setAttribute('aria-pressed', String(isDark));
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#101310' : '#F3F1EA');
    }
  };

  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);

  if (themeButton) {
    themeButton.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  }

  const handleSystemTheme = (event) => {
    if (!readStoredTheme()) {
      applyTheme(event.matches ? 'dark' : 'light', false);
    }
  };

  if (typeof systemTheme.addEventListener === 'function') {
    systemTheme.addEventListener('change', handleSystemTheme);
  } else if (typeof systemTheme.addListener === 'function') {
    systemTheme.addListener(handleSystemTheme);
  }

  /* ------------------------------------------------------------------------
     Sticky header border when the page has moved past the top sentinel
     ------------------------------------------------------------------------ */

  const header = document.getElementById('site-header');
  const topSentinel = document.getElementById('top-sentinel');

  if (header && topSentinel && 'IntersectionObserver' in window) {
    const headerObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        header.classList.toggle('is-stuck', !entry.isIntersecting);
      });
    }, { threshold: 0 });

    headerObserver.observe(topSentinel);
  }

  /* ------------------------------------------------------------------------
     Navigation scroll spy
     ------------------------------------------------------------------------ */

  const navLinks = Array.from(document.querySelectorAll('.desktop-nav .nav-link'));
  const navById = new Map(
    navLinks
      .map((link) => [link.getAttribute('href').slice(1), link])
      .filter(([id]) => Boolean(id))
  );
  const spySections = Array.from(navById.keys())
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (spySections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = navById.get(entry.target.id);
        if (!link) return;

        if (entry.isIntersecting) {
          navLinks.forEach((item) => item.removeAttribute('aria-current'));
          link.setAttribute('aria-current', 'true');
        } else if (link.getAttribute('aria-current') === 'true') {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    spySections.forEach((section) => spyObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     Mobile menu dialog
     ------------------------------------------------------------------------ */

  const mobileMenu = document.getElementById('mobile-menu');
  const menuOpen = document.getElementById('menu-open');
  const menuClose = document.getElementById('menu-close');
  const desktopQuery = window.matchMedia('(min-width: 941px)');

  const closeMobileMenu = () => {
    if (mobileMenu && mobileMenu.open) {
      mobileMenu.close();
    }
  };

  if (mobileMenu && menuOpen && menuClose) {
    menuOpen.addEventListener('click', () => {
      if (mobileMenu.open) return;
      mobileMenu.showModal();
      root.classList.add('menu-open');
      menuOpen.setAttribute('aria-expanded', 'true');
    });

    menuClose.addEventListener('click', closeMobileMenu);

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    mobileMenu.addEventListener('click', (event) => {
      if (event.target === mobileMenu) {
        closeMobileMenu();
      }
    });

    mobileMenu.addEventListener('close', () => {
      root.classList.remove('menu-open');
      menuOpen.setAttribute('aria-expanded', 'false');
    });

    const handleDesktopChange = (event) => {
      if (event.matches) closeMobileMenu();
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleDesktopChange);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(handleDesktopChange);
    }
  }

  /* ------------------------------------------------------------------------
     Work tabs
     ------------------------------------------------------------------------ */

  const tablist = document.querySelector('.work-tabs');
  const tabs = Array.from(document.querySelectorAll('.work-tab'));

  const getPanel = (tab) => document.getElementById(tab.getAttribute('aria-controls'));

  const activateTab = (index, moveFocus, revealTab) => {
    const nextTab = tabs[index];
    if (!nextTab) return;

    tabs.forEach((tab, tabIndex) => {
      const isSelected = tabIndex === index;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;

      const panel = getPanel(tab);
      if (panel) panel.hidden = !isSelected;
    });

    if (moveFocus) {
      nextTab.focus({ preventScroll: true });
    }

    if (revealTab && tablist && tablist.scrollWidth > tablist.clientWidth + 1) {
      const tabRect = nextTab.getBoundingClientRect();
      const listRect = tablist.getBoundingClientRect();
      const targetLeft = tablist.scrollLeft + (tabRect.left - listRect.left) - 20;

      tablist.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reduceMotion.matches ? 'auto' : 'smooth'
      });
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(index, false, false));

    tab.addEventListener('keydown', (event) => {
      let targetIndex = null;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        targetIndex = (index + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        targetIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        targetIndex = 0;
      } else if (event.key === 'End') {
        targetIndex = tabs.length - 1;
      }

      if (targetIndex === null) return;

      event.preventDefault();
      activateTab(targetIndex, true, true);
    });
  });

  /* ------------------------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------------------------ */

  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));

  if (revealItems.length) {
    if ('IntersectionObserver' in window && !reduceMotion.matches) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });

      revealItems.forEach((item) => revealObserver.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add('is-visible'));
    }
  }

  /* ------------------------------------------------------------------------
     Warm up hidden work previews once the page has settled so switching
     tabs never shows an empty frame.
     ------------------------------------------------------------------------ */

  const preloadWorkImages = () => {
    document.querySelectorAll('.work-panel[hidden] img').forEach((img) => {
      if (!img.getAttribute('src')) return;
      const preload = new Image();
      preload.src = img.getAttribute('src');
    });
  };

  if (document.readyState === 'complete') {
    window.setTimeout(preloadWorkImages, 500);
  } else {
    window.addEventListener('load', () => window.setTimeout(preloadWorkImages, 500), { once: true });
  }

  /* ------------------------------------------------------------------------
     Copy email address
     ------------------------------------------------------------------------ */

  const copyButton = document.getElementById('copy-email');

  if (copyButton) {
    const email = copyButton.dataset.email || '';
    const copyLabel = document.getElementById('copy-label');
    const copyIcon = document.getElementById('copy-icon');
    const copyStatus = document.getElementById('copy-status');
    let resetTimer = null;

    const fallbackCopy = (text) => {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.top = '0';
      field.style.left = '0';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();

      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (error) {
        copied = false;
      }

      field.remove();
      return copied;
    };

    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (error) {
          /* Fall through to the selection-based fallback. */
        }
      }
      return fallbackCopy(text);
    };

    const setCopyState = (state) => {
      if (state === 'copied') {
        if (copyLabel) copyLabel.textContent = 'Copied';
        if (copyIcon) copyIcon.setAttribute('href', 'assets/icons.svg#i-check');
      } else {
        if (copyLabel) copyLabel.textContent = 'Copy address';
        if (copyIcon) copyIcon.setAttribute('href', 'assets/icons.svg#i-copy');
      }
    };

    copyButton.addEventListener('click', async () => {
      if (resetTimer) window.clearTimeout(resetTimer);

      const copied = await copyText(email);

      if (copied) {
        setCopyState('copied');
        if (copyStatus) copyStatus.textContent = 'Email address copied to clipboard.';
        resetTimer = window.setTimeout(() => {
          setCopyState('idle');
          if (copyStatus) copyStatus.textContent = '';
        }, 2600);
      } else {
        setCopyState('idle');
        if (copyStatus) copyStatus.textContent = 'Copy failed. Select the address below instead.';
      }
    });
  }
})();
