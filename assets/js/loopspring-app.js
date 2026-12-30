/* LoopSpring International — Navigation, Dropdowns, Mobile Drawer,
   Language Selector, Scroll Reveals, Interactive Showcase & Forms */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dismiss subtle symbol loader
  function dismissLoader() {
    var el = document.getElementById('lsLoader');
    if (!el) return;
    el.classList.add('is-done');
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 360);
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    dismissLoader();
  } else {
    document.addEventListener('DOMContentLoaded', dismissLoader, { once: true });
    setTimeout(dismissLoader, 450);
  }

  // 2. Scroll-triggered reveals (progressive & safe — failsafe guarantees full visibility)
  var reveals = document.querySelectorAll('[data-reveal]');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-revealed'); });
  } else {
    var revIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -10px 0px' });
    reveals.forEach(function (el) { revIo.observe(el); });
    setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add('is-revealed'); });
    }, 1200);
  }

  // 3. Inline footer back-to-top link smooth scroll
  document.querySelectorAll('.action-go-top').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });

  // 4. Desktop Dropdown & Nested Submenu Controls (strictly hidden by default)
  function closeAllDesktopDropdowns(except) {
    document.querySelectorAll('.ls-nav-item.is-open, .ls-submenu-item.is-open').forEach(function (item) {
      if (except && (item === except || item.contains(except))) return;
      item.classList.remove('is-open');
      var tgl = item.querySelector(':scope > .ls-nav-row > [data-nav-toggle], :scope > .ls-submenu-row > .ls-sub-toggle');
      if (tgl) tgl.setAttribute('aria-expanded', 'false');
    });
  }

  document.querySelectorAll('[data-nav-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var item = btn.closest('.ls-nav-item');
      var willOpen = !item.classList.contains('is-open');
      closeAllDesktopDropdowns(item);
      item.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  document.querySelectorAll('.ls-sub-toggle').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var subItem = btn.closest('.ls-submenu-item');
      var willOpen = !subItem.classList.contains('is-open');
      Array.prototype.slice.call(subItem.parentElement.children).forEach(function (sib) {
        if (sib !== subItem) {
          sib.classList.remove('is-open');
          var st = sib.querySelector(':scope > .ls-submenu-row > .ls-sub-toggle');
          if (st) st.setAttribute('aria-expanded', 'false');
        }
      });
      subItem.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.ls-desktop-nav')) closeAllDesktopDropdowns();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAllDesktopDropdowns();
      closeMobileDrawer();
    }
  });

  // 5. Mobile Hamburger Drawer (smooth slide, scroll lock, outside click, ESC, nested accordions)
  var drawer = document.getElementById('lsMobileDrawer');
  var backdrop = document.querySelector('[data-mb-backdrop]');
  var openBtns = document.querySelectorAll('[data-mb-open]');
  var closeBtns = document.querySelectorAll('[data-mb-close]');

  var drawerTimer;
  var drawerFocus;
  if (drawer) drawer.addEventListener('keydown', function(e) {
    if (e.key !== 'Tab') return;
    var items = Array.from(drawer.querySelectorAll('a[href],button:not([disabled])'))
      .filter(function(el){ return el.getClientRects().length > 0; });
    var last = items[items.length - 1];
    if (!last) return;
    if (e.shiftKey && document.activeElement === items[0]) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      items[0].focus();
    }
  });
  function openMobileDrawer() {
    if (!drawer || !backdrop) return;
    clearTimeout(drawerTimer);
    drawerFocus = document.activeElement;
    drawer.hidden = false;
    backdrop.hidden = false;
    // Trigger CSS transition on next frame
    requestAnimationFrame(function () {
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
    });
    document.body.classList.add('ls-scroll-locked');
    openBtns.forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    var closeEl = drawer.querySelector('[data-mb-close]');
    if (closeEl) drawerTimer = setTimeout(function () { closeEl.focus(); }, 60);
  }

  function closeMobileDrawer() {
    if (!drawer || !backdrop || drawer.hidden) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    document.body.classList.remove('ls-scroll-locked');
    openBtns.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    clearTimeout(drawerTimer);
    if (drawerFocus) drawerFocus.focus({preventScroll:true});
    drawerTimer = setTimeout(function () {
      drawer.hidden = true;
      backdrop.hidden = true;
    }, 300);
  }

  openBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (drawer && drawer.classList.contains('is-open')) closeMobileDrawer();
      else openMobileDrawer();
    });
  });
  closeBtns.forEach(function (btn) { btn.addEventListener('click', closeMobileDrawer); });
  if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);

  // Close drawer when selecting a destination link
  if (drawer) {
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { closeMobileDrawer(); });
    });
  }

  // Mobile nested submenu accordion toggles
  document.querySelectorAll('[data-mb-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var targetId = btn.getAttribute('data-mb-toggle');
      var panel = document.getElementById(targetId);
      if (!panel) return;
      var willOpen = panel.hidden;
      panel.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // 6. Language Switcher (searchable, accessible, remembers manual preference)
  document.querySelectorAll('[data-lang-switcher]').forEach(function (wrap) {
    var trigger = wrap.querySelector('[data-lang-toggle]');
    var panel = wrap.querySelector('[data-lang-panel]');
    var search = wrap.querySelector('[data-lang-search]');
    var items = Array.prototype.slice.call(wrap.querySelectorAll('[data-lang-item]'));
    if (!trigger || !panel) return;

    function close() {
      panel.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }
    function open() {
      closeAllDesktopDropdowns();
      panel.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      if (search) setTimeout(function () { search.focus(); }, 40);
    }

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      if (panel.classList.contains('is-open')) close();
      else open();
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) close();
    });

    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); trigger.focus(); }
    });

    if (search) {
      search.addEventListener('input', function () {
        var q = search.value.trim().toLowerCase();
        items.forEach(function (el) {
          var hay = (el.getAttribute('data-lang-haystack') || '').toLowerCase();
          el.style.display = !q || hay.indexOf(q) !== -1 ? 'flex' : 'none';
        });
      });
    }

    items.forEach(function (el) {
      if (el.tagName === 'A') {
        el.addEventListener('click', function () {
          var code = el.getAttribute('data-lang-code');
          if (code) {
            try {
              localStorage.setItem('ls_lang', code);
            } catch (_err) {}
          }
        });
      }
    });
  });

  // 7. Interactive Editorial Service Ledger (updates sticky preview image, srcset, link & caption)
  document.querySelectorAll('[data-service-ledger]').forEach(function (root) {
    var img = root.querySelector('[data-ledger-img]');
    var capTitle = root.querySelector('[data-ledger-cap-title]');
    var capText = root.querySelector('[data-ledger-cap-text]');
    var capLink = root.querySelector('[data-ledger-link]');
    var items = root.querySelectorAll('[data-ledger-item]');
    var swapTimer = null;
    var activeSlug = img ? img.getAttribute('data-service-slug') : '';

    function applyServiceVisual(item) {
      var slug = item.getAttribute('data-service-slug') || '';
      var newSrc = item.getAttribute('data-img') || '';
      var newSrcset = item.getAttribute('data-srcset') || '';
      var newHref = item.getAttribute('data-href') || '';
      var newTitle = item.getAttribute('data-title') || '';
      var newText = item.getAttribute('data-desc') || '';

      if (capTitle && newTitle) capTitle.textContent = newTitle;
      if (capText && newText) capText.textContent = newText;
      if (capLink && newHref) capLink.setAttribute('href', newHref);
      if (!img || !newSrc) return;

      if (swapTimer) {
        clearTimeout(swapTimer);
        swapTimer = null;
      }

      if (slug && activeSlug === slug) {
        img.style.opacity = '1';
        return;
      }

      var commitSwap = function () {
        activeSlug = slug;
        img.setAttribute('data-service-slug', slug);
        // Always update srcset and src together so browsers never keep a stale srcset candidate.
        if (newSrcset) {
          img.setAttribute('srcset', newSrcset);
        } else if (newSrc.endsWith('.webp')) {
          img.setAttribute('srcset', newSrc.replace(/\.webp$/, '-sm.webp') + ' 640w, ' + newSrc + ' 1200w');
        } else {
          img.removeAttribute('srcset');
        }
        img.setAttribute('src', newSrc);
        img.setAttribute('alt', newTitle);
        img.style.opacity = '1';
      };

      if (prefersReduced) {
        commitSwap();
      } else {
        img.style.opacity = '0.25';
        swapTimer = setTimeout(function () {
          swapTimer = null;
          commitSwap();
        }, 120);
      }
    }

    items.forEach(function (item) {
      var btn = item.querySelector('[data-ledger-trigger]');
      var panel = item.querySelector('[data-ledger-panel]');
      if (!btn || !panel) return;

      btn.addEventListener('click', function () {
        items.forEach(function (other) {
          var active = other === item;
          other.classList.toggle('is-active', active);
          var ob = other.querySelector('[data-ledger-trigger]');
          var op = other.querySelector('[data-ledger-panel]');
          if (ob) ob.setAttribute('aria-expanded', String(active));
          if (op) op.hidden = !active;
        });

        applyServiceVisual(item);
      });
    });
  });

  // 8. FAQ Hairline Accordion
  document.querySelectorAll('[data-faq-trigger]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      var willOpen = panel.hidden;
      panel.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // 9. Project Portfolio Filters (Industry & Category)
  document.querySelectorAll('[data-project-filter-root]').forEach(function (root) {
    var industryBtns = root.querySelectorAll('[data-filter-industry]');
    var categoryBtns = root.querySelectorAll('[data-filter-category]');
    var rows = root.querySelectorAll('[data-project-row]');
    var countEl = root.querySelector('[data-project-count]');
    var activeInd = 'all';
    var activeCat = 'all';

    function apply() {
      var visible = 0;
      rows.forEach(function (r) {
        var show =
          (activeInd === 'all' || r.getAttribute('data-industry') === activeInd) &&
          (activeCat === 'all' || r.getAttribute('data-category') === activeCat);
        r.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (countEl) countEl.textContent = String(visible);
    }

    industryBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        activeInd = b.getAttribute('data-filter-industry');
        industryBtns.forEach(function (x) { x.classList.toggle('is-active', x === b); });
        apply();
      });
    });
    categoryBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        activeCat = b.getAttribute('data-filter-category');
        categoryBtns.forEach(function (x) { x.classList.toggle('is-active', x === b); });
        apply();
      });
    });
  });

  // 10. Interactive Minimalist Dotted World Map
  document.querySelectorAll('[data-ls-world-map]').forEach(function (mapWrap) {
    var markers = mapWrap.querySelectorAll('[data-map-marker]');
    var tipTitle = mapWrap.querySelector('[data-map-tip-title]');
    var tipBody = mapWrap.querySelector('[data-map-tip-body]');
    var tipMeta = mapWrap.querySelector('[data-map-tip-meta]');

    function select(m) {
      markers.forEach(function (x) { x.classList.remove('is-selected'); });
      m.classList.add('is-selected');
      if (tipTitle) tipTitle.textContent = m.getAttribute('data-label') || '';
      if (tipBody) tipBody.textContent = m.getAttribute('data-detail') || '';
      if (tipMeta) tipMeta.textContent = m.getAttribute('data-meta') || '';
    }

    markers.forEach(function (m) {
      m.addEventListener('mouseenter', function () { select(m); });
      m.addEventListener('focus', function () { select(m); });
      m.addEventListener('click', function () { select(m); });
      m.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select(m);
        }
      });
    });
  });

  // Each country owns its scroll position and autoplay state.
  function initReviewSlider(root) {
    var strip = root.querySelector('.ls-review-strip');
    if (!strip) return;
    var controls = root.querySelector('.ls-review-controls');
    var progress = root.querySelector('.ls-review-progress');
    var prev = controls.querySelector('[data-prev]'), next = controls.querySelector('[data-next]');
    var play = controls.querySelector('[data-play]');
    var rtl = getComputedStyle(strip).direction === 'rtl';
    var paused = prefersReduced, hovering = false, touching = false, visible = false, timer;
    var gap = 20, step, count, index = 0;
    var labels = root.dataset.controls.split('|');
    prev.setAttribute('aria-label', labels[0]); next.setAttribute('aria-label', labels[1]);
    function schedule() {
      clearTimeout(timer);
      play.classList.toggle('is-paused', paused);
      play.setAttribute('aria-label', labels[paused ? 3 : 2]);
      if (!paused && visible && !hovering && !touching && count > 1 && !document.hidden)
        timer = setTimeout(function () { go(index + 1); }, 6500);
    }
    function go(n) {
      index = (n + count) % count;
      strip.scrollTo({ left: (rtl ? -1 : 1) * index * step, behavior: prefersReduced ? 'auto' : 'smooth' });
      schedule();
    }
    function update() {
      index = Math.min(count-1, Math.round(Math.abs(strip.scrollLeft) / step));
      progress.value = index + 1;
    }
    function resize() {
      step = strip.firstElementChild.getBoundingClientRect().width + gap;
      count = Math.max(1, strip.children.length - Math.round((strip.clientWidth + gap) / step) + 1);
      controls.hidden = count < 2;
      progress.hidden = controls.hidden;
      progress.max = count;
      update(); schedule();
    }
    next.onclick = function () { go(index + 1); };
    prev.onclick = function () { go(index - 1); };
    play.onclick = function () { paused = !paused; schedule(); };
    root.addEventListener('focusin', function (e) {
      if (e.target !== play) { paused = true; schedule(); }
    });
    root.addEventListener('mouseenter', function () { hovering = true; schedule(); });
    root.addEventListener('mouseleave', function () { hovering = false; schedule(); });
    strip.addEventListener('touchstart', function () { touching = true; schedule(); }, {passive:true});
    ['touchcancel','touchend'].forEach(function (event) {
      strip.addEventListener(event, function () { touching = false; schedule(); }, {passive:true});
    });
    strip.addEventListener('keydown', function (e) {
      if (!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
      e.preventDefault();
      go(e.key === 'Home' ? 0 : e.key === 'End' ? count-1 : index + ((e.key === 'ArrowRight') !== rtl ? 1 : -1));
    });
    strip.addEventListener('scroll', update, {passive:true});
    document.addEventListener('visibilitychange', schedule);
    resize();
    new ResizeObserver(resize).observe(strip);
    new IntersectionObserver(function (events) {
      visible = events[0].isIntersecting; schedule();
    }).observe(root);
  }
  document.querySelectorAll('[data-review-list]').forEach(initReviewSlider);

  // 14. Homepage 3-Tier Adaptive Eight-Industry Sector Context Showcase
  // Desktop (>= 1081px): single active spotlight panel in right column
  // Tablet (768px–1080px): all 8 panels shown simultaneously via CSS grid
  // Mobile (<= 767px): inline hairline accordion (tap open row to collapse, or tap another to open)
  document.querySelectorAll('[data-ind-showcase]').forEach(function (root) {
    var triggers = Array.prototype.slice.call(root.querySelectorAll('[data-ind-trigger]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-ind-panel]'));
    var mobileMq = window.matchMedia ? window.matchMedia('(max-width: 767px)') : null;

    function setActive(slug, allowCollapse) {
      var targetBtn = triggers.find(function (b) { return b.getAttribute('data-ind-trigger') === slug; });
      var isAlreadyOpen = targetBtn && targetBtn.classList.contains('is-active');
      var collapseOnly = Boolean(allowCollapse && isAlreadyOpen && mobileMq && mobileMq.matches);

      triggers.forEach(function (btn) {
        var active = !collapseOnly && btn.getAttribute('data-ind-trigger') === slug;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-expanded', String(active));
      });
      panels.forEach(function (panel) {
        var active = !collapseOnly && panel.getAttribute('data-ind-panel') === slug;
        panel.classList.toggle('is-active', active);
      });
    }

    // When resizing from mobile (all closed possible) back to desktop, ensure at least sector 01 is active
    if (mobileMq) {
      var onChange = function (ev) {
        if (!ev.matches && !panels.some(function (p) { return p.classList.contains('is-active'); }) && triggers[0]) {
          setActive(triggers[0].getAttribute('data-ind-trigger'), false);
        }
      };
      if (mobileMq.addEventListener) mobileMq.addEventListener('change', onChange);
      else if (mobileMq.addListener) mobileMq.addListener(onChange);
    }

    triggers.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        setActive(btn.getAttribute('data-ind-trigger'), true);
      });
      btn.addEventListener('keydown', function (e) {
        var nextIdx = idx;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') nextIdx = (idx + 1) % triggers.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') nextIdx = (idx - 1 + triggers.length) % triggers.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = triggers.length - 1;
        else return;
        e.preventDefault();
        triggers[nextIdx].focus();
        setActive(triggers[nextIdx].getAttribute('data-ind-trigger'), false);
      });
    });
  });
})();
