/* arcwork.studio inner pages motion & interaction engine.
   Drives: Arc mark injection, page curtain transitions, scroll progress & adaptive top bar,
   word-by-word headline reveals, scroll reveals, tilted marquee, pointer-flood service cards,
   scroll-drawn process arc, 3D tilt cards, FAQ accordion, sunball parallax, giant wordmark,
   and adaptive cursor ring. Respects prefers-reduced-motion. */
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Arc mark injection (uses currentColor so it adapts to blue/white contexts) */
  const FULL = 'M8 96V50A42 42 0 0 1 92 50V96H68V50A18 18 0 0 0 32 50V96Z';
  const orbit = still
    ? ''
    : '<animateTransform attributeName="transform" type="rotate" values="-107 50 50;43 50 50;-107 50 50" keyTimes="0;.5;1" calcMode="spline" keySplines=".65 0 .35 1;.65 0 .35 1" dur="7s" repeatCount="indefinite"/>';
  document.querySelectorAll('[data-mk]').forEach((el, idx) => {
    const id = 'mk' + (idx + 1);
    el.outerHTML = `<svg class="mk" viewBox="0 0 100 100" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><g>${orbit}<circle cx="65.9" cy="24.56" r="14.5" fill="#000"/></g></mask></defs><path fill="currentColor" d="${FULL}" mask="url(#${id})"/><g>${orbit}<circle cx="65.9" cy="24.56" r="12" fill="#ffb36b"/></g></svg>`;
  });

  /* 2. First-load Arc logo portal & page transition curtain */
  const curtain = document.querySelector('.curtain');
  if (curtain) {
    if (still) {
      curtain.classList.add('done');
    } else {
      curtain.innerHTML = `
        <svg class="portal" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <mask id="arc-portal" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <rect width="100" height="100" fill="#fff"/>
              <circle class="hole" cx="50" cy="50" r="1" fill="#000"/>
            </mask>
          </defs>
          <rect width="100" height="100" fill="#2340ff" mask="url(#arc-portal)"/>
          <circle class="hole-ring" cx="50" cy="50" r="1" fill="none" stroke="#ffb36b" stroke-width="0.32"/>
        </svg>
        <div class="stage">
          <svg class="logo-svg" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <mask id="arc-intro-mk" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
                <rect width="100" height="100" fill="#fff"/>
                <g class="sun-orbit"><circle class="sun-dot" cx="65.9" cy="24.56" r="14.5" fill="#000"/></g>
              </mask>
            </defs>
            <path class="arch-body" fill="#fff" d="${FULL}" mask="url(#arc-intro-mk)"/>
            <circle class="sun-ping" cx="65.9" cy="24.56" r="12" fill="none" stroke="#ffb36b" stroke-width="2.4"/>
            <g class="sun-orbit"><circle class="sun-dot" cx="65.9" cy="24.56" r="12" fill="#ffb36b"/></g>
          </svg>
          <span class="brand-tag"><span>arcwork.studio</span></span>
        </div>`;

      // Start portal animation immediately
      requestAnimationFrame(() => curtain.classList.add('play'));
      const finishIntro = setTimeout(() => curtain.classList.add('done'), 1700);

      addEventListener('pageshow', (e) => {
        if (e.persisted) {
          curtain.classList.remove('cover', 'go', 'play');
          curtain.classList.add('done');
        }
      });

      document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const a = e.target.closest('a[href]');
        if (!a) return;
        if (a.target === '_blank' || a.hasAttribute('download')) return;
        const href = a.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
        let url;
        try {
          url = new URL(a.href, location.href);
        } catch {
          return;
        }
        if (url.origin !== location.origin) return;
        if (url.pathname === location.pathname && url.hash) return;
        e.preventDefault();
        clearTimeout(finishIntro);
        curtain.classList.remove('done', 'play');
        curtain.classList.add('cover');
        curtain.offsetHeight; // force reflow
        curtain.classList.add('go');
        setTimeout(() => {
          location.href = url.href;
        }, 500);
      });
    }
  }

  /* 3. Top bar adaptive dark mode + scroll progress */
  const topBar = document.getElementById('top');
  const hero = document.querySelector('.hero');
  const prog = topBar ? topBar.querySelector('.prog') : null;
  const updateChrome = () => {
    const y = scrollY;
    if (topBar && hero) {
      const heroBottom = hero.offsetTop + hero.offsetHeight;
      topBar.classList.toggle('dark', y < heroBottom - 68);
    }
    if (prog) {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const p = Math.min(1, Math.max(0, y / max));
      prog.style.setProperty('--p', p.toFixed(4));
    }
  };
  addEventListener('scroll', updateChrome, { passive: true });
  addEventListener('resize', updateChrome, { passive: true });
  updateChrome();

  /* 4. Back link: use history.back() if same-origin referrer */
  const back = document.getElementById('back');
  if (back) {
    back.addEventListener('click', (e) => {
      let same = false;
      try {
        same = new URL(document.referrer).origin === location.origin;
      } catch {}
      if (same && history.length > 1) {
        e.preventDefault();
        if (curtain && !still) {
          curtain.classList.add('cover');
          curtain.offsetHeight;
          curtain.classList.add('go');
          setTimeout(() => history.back(), 480);
        } else {
          history.back();
        }
      }
    });
  }

  /* 5. Word-by-word split for headlines ([data-split]) */
  const splitWords = (el) => {
    let idx = 0;
    const walk = (node) => {
      if (node.nodeType === 3) {
        const parts = node.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const w = document.createElement('span');
            w.className = 'w';
            const inner = document.createElement('span');
            inner.style.setProperty('--i', idx++);
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          }
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1 && node.tagName !== 'BR') {
        Array.from(node.childNodes).forEach(walk);
      }
    };
    Array.from(el.childNodes).forEach(walk);
  };
  document.querySelectorAll('[data-split]').forEach(splitWords);

  /* 6. Giant footer wordmark letter split */
  document.querySelectorAll('.gw[data-word]').forEach((el) => {
    const word = el.getAttribute('data-word') || 'arcwork';
    el.innerHTML =
      [...word]
        .map((ch, i) => `<span class="ch" style="--i:${i}">${ch}</span>`)
        .join('') + `<span class="dot" aria-hidden="true"></span>`;
  });

  /* 7. Scroll reveal observer */
  const revealTargets = document.querySelectorAll('[data-r], [data-split], .ph, .cidx, .giant');
  if (still || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < innerHeight) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -2% 0px' }
    );
    revealTargets.forEach((el) => {
      if (el.closest('.hero')) {
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
      } else {
        io.observe(el);
      }
    });
  }

  /* 8. Tilted yellow marquee with gentle scroll-velocity boost */
  const tracks = document.querySelectorAll('.mtrack');
  tracks.forEach((track) => {
    const original = track.innerHTML;
    track.innerHTML = original + original;
    if (still) return;

    let x = 0;
    let lastScroll = scrollY;
    let boost = 0;
    const baseSpeed = 0.65;

    const tick = () => {
      const half = track.scrollWidth / 2;
      if (half > 0) {
        const dy = Math.abs(scrollY - lastScroll);
        lastScroll = scrollY;
        boost += (Math.min(dy * 0.22, 6) - boost) * 0.12;
        x -= baseSpeed + boost;
        if (-x >= half) x += half;
        track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  /* 9. Pointer-flood radial clip-path on service cards */
  if (finePointer) {
    document.querySelectorAll('.card').forEach((card) => {
      const setPos = (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--cx', `${(e.clientX - r.left).toFixed(1)}px`);
        card.style.setProperty('--cy', `${(e.clientY - r.top).toFixed(1)}px`);
      };
      card.addEventListener('pointerenter', setPos);
      card.addEventListener('pointermove', setPos);
    });
  }

  /* 10. 3D perspective tilt on engagement plans & work frames */
  if (finePointer && !still) {
    document.querySelectorAll('.plan, .ph').forEach((el) => {
      const maxX = el.classList.contains('ph') ? 4.5 : 5;
      const maxY = el.classList.contains('ph') ? 5.5 : 6;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--rx', `${(-py * maxX * 2).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${(px * maxY * 2).toFixed(2)}deg`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* 11. Scroll-driven process arc (.arcway) */
  const arcway = document.querySelector('.arcway');
  if (arcway) {
    const run = arcway.querySelector('.run');
    const dots = Array.from(arcway.querySelectorAll('.dot'));
    const notch = arcway.querySelector('.notch');
    const steps = Array.from(arcway.querySelectorAll('.step'));
    const stops = [0.12, 0.37, 0.63, 0.88];

    if (run && typeof run.getTotalLength === 'function') {
      const total = run.getTotalLength();
      run.style.strokeDasharray = total;
      run.style.strokeDashoffset = still ? 0 : total;

      // Position dots accurately along the arc
      dots.forEach((dot, i) => {
        const pt = run.getPointAtLength(total * stops[i]);
        dot.setAttribute('cx', pt.x.toFixed(1));
        dot.setAttribute('cy', pt.y.toFixed(1));
      });

      const updateArc = () => {
        if (still) {
          dots.forEach((d) => d.classList.add('lit'));
          steps.forEach((s) => s.classList.add('lit'));
          if (notch) {
            const pt = run.getPointAtLength(total * stops[2]);
            notch.setAttribute('cx', pt.x.toFixed(1));
            notch.setAttribute('cy', pt.y.toFixed(1));
          }
          return;
        }
        const rect = arcway.getBoundingClientRect();
        const start = innerHeight * 0.82;
        const end = innerHeight * 0.24;
        const raw = (start - rect.top) / (start - end + rect.height * 0.35);
        const p = Math.min(1, Math.max(0, raw));

        run.style.strokeDashoffset = (total * (1 - p)).toFixed(2);

        if (notch) {
          const pt = run.getPointAtLength(total * p);
          notch.setAttribute('cx', pt.x.toFixed(1));
          notch.setAttribute('cy', pt.y.toFixed(1));
          notch.style.opacity = p > 0.02 ? '1' : '0';
        }

        stops.forEach((stop, i) => {
          const lit = p >= stop - 0.03;
          if (dots[i]) dots[i].classList.toggle('lit', lit);
          if (steps[i]) steps[i].classList.toggle('lit', lit);
        });
      };

      addEventListener('scroll', updateArc, { passive: true });
      addEventListener('resize', updateArc, { passive: true });
      updateArc();
    }
  }

  /* 12. FAQ accordion (.qa) */
  document.querySelectorAll('.qa').forEach((qa) => {
    const items = Array.from(qa.querySelectorAll('.qi'));
    items.forEach((item) => {
      const btn = item.querySelector('.qb');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        items.forEach((other) => {
          other.classList.remove('open');
          const ob = other.querySelector('.qb');
          if (ob) ob.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  });

  /* 13. Subtle mouse parallax for hero arc (.hart) and contact sunball (.sunball) */
  if (finePointer && !still) {
    const hart = document.querySelector('.hart');
    if (hero && hart) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        hart.style.setProperty('--hx', `${(-nx * 26).toFixed(1)}px`);
        hart.style.setProperty('--hy', `${(-ny * 18).toFixed(1)}px`);
      });
      hero.addEventListener('pointerleave', () => {
        hart.style.setProperty('--hx', '0px');
        hart.style.setProperty('--hy', '0px');
      });
    }

    const cta = document.querySelector('.cta');
    const sunball = document.querySelector('.sunball');
    if (cta && sunball) {
      cta.addEventListener('pointermove', (e) => {
        const r = cta.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        sunball.style.setProperty('--sx', `${(nx * 36).toFixed(1)}px`);
        sunball.style.setProperty('--sy', `${(ny * 28).toFixed(1)}px`);
      });
      cta.addEventListener('pointerleave', () => {
        sunball.style.setProperty('--sx', '0px');
        sunball.style.setProperty('--sy', '0px');
      });
    }
  }

  /* 14. Copy email button */
  const EMAIL = 'hello@arcwork.studio';
  document.querySelectorAll('[data-copy], #copy').forEach((copy) => {
    let t;
    const orig = copy.innerHTML;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
      } catch {
        const x = document.createElement('textarea');
        x.value = EMAIL;
        document.body.append(x);
        x.select();
        document.execCommand('copy');
        x.remove();
      }
      copy.textContent = 'Email copied ✓';
      clearTimeout(t);
      t = setTimeout(() => {
        copy.innerHTML = orig;
      }, 1800);
    });
  });

  /* 15. Custom adaptive cursor ring (mouse only) */
  if (finePointer && !still) {
    const cur = document.createElement('div');
    cur.className = 'cur hide';
    cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<i></i>';
    document.body.appendChild(cur);

    let mx = -100, my = -100, cx = -100, cy = -100;
    let visible = false;

    const interactSel = 'a, button, .card, .plan, .ph, .post, .row, .next, .giant';
    const darkSel = '.hero, .cta, .plan.hot, .stat';

    addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        cx = mx;
        cy = my;
        visible = true;
        cur.classList.remove('hide');
      }
      const target = e.target;
      if (target && target.closest) {
        cur.classList.toggle('big', Boolean(target.closest(interactSel)));
        cur.classList.toggle('dk', Boolean(target.closest(darkSel)));
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      visible = false;
      cur.classList.add('hide');
    });

    const loop = () => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* 16. Mobile floating dock (consistent with homepage toolbar) */
  if (!document.querySelector('.mdock')) {
    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    const active = file === 'work.html' ? 'work'
      : file === 'studio.html' ? 'studio'
      : file.startsWith('journal') ? 'journal'
      : '';
    const dock = document.createElement('div');
    dock.className = 'mdock';
    dock.setAttribute('aria-label', 'Quick navigation');
    dock.innerHTML = `
      <div class="mdock-seg">
        <a class="mdock-ic" href="./" aria-label="Home gallery"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="2" y="2" width="5.4" height="7.4" rx="1.4"/><rect x="8.6" y="2" width="5.4" height="4.4" rx="1.4"/><rect x="2" y="10.6" width="5.4" height="3.4" rx="1.4"/><rect x="8.6" y="7.6" width="5.4" height="6.4" rx="1.4"/></svg></a>
        <a class="mdock-ic" href="./#plane" aria-label="Plane view"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 4.2v7.6L2.4 13.4V2.6l3.8 1.6Z"/><path d="M9.8 4.2v7.6l3.8 1.6V2.6L9.8 4.2Z"/><path d="M8 5v6"/></svg></a>
        <span class="mdock-div" aria-hidden="true"></span>
        <nav class="mdock-nav" aria-label="Site">
          <a href="work.html"${active === 'work' ? ' aria-current="page"' : ''}>Work</a>
          <a href="studio.html"${active === 'studio' ? ' aria-current="page"' : ''}>Studio</a>
          <a href="journal.html"${active === 'journal' ? ' aria-current="page"' : ''}>Journal</a>
        </nav>
      </div>
      <a class="mdock-cta" href="index.html#book">Book a call</a>`;
    document.body.appendChild(dock);
  }
})();
