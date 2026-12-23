/* Social Media Manager page: post viewer, story highlights, reel,
   section tabs and the DM composer. Loads after page.js. */
(() => {
  const html = document.documentElement;
  const reduce = html.classList.contains('reduce');
  const qs = (s, c = document) => c.querySelector(s);
  const qsa = (s, c = document) => [...c.querySelectorAll(s)];
  const MAIL = 'chris@moeconsulting.services';

  const closeOnBackdrop = (dialog) => {
    dialog.addEventListener('click', (e) => {
      if (e.target.closest('[data-sm-close]')) { dialog.close(); return; }
      if (e.target === dialog) dialog.close();
    });
  };

  /* Post viewer: each tile opens its proof screenshot with caption and comments */
  const postDialog = qs('#sm-post');
  const postBody = qs('[data-post-body]');
  if (postDialog && postDialog.showModal) {
    closeOnBackdrop(postDialog);
    postDialog.addEventListener('close', () => { postBody.replaceChildren(); });
    qsa('[data-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = document.getElementById(`post-${btn.dataset.post}`);
        if (!tpl) return;
        postBody.replaceChildren(tpl.content.cloneNode(true));
        postDialog.showModal();
      });
    });
  }

  /* Story highlights */
  const STORIES = {
    audience: { label: 'Audience', slides: [
      { k: 'Audience', h: 'One glance. I know who it is for.', p: 'The faces, the tone, the captions, what people save. A quick look at an Instagram page tells me who the product is really for.' },
      { k: 'Audience', h: 'Then I aim it.', p: 'I target the age group you actually want, not whoever happens to scroll by.', stat: ['65.5%', 'of one Rebuilding Lives post\u2019s viewers were 25 to 44'] },
    ] },
    three: { label: '3 sec', slides: [
      { k: 'The first 3 seconds', h: 'Stop the thumb.', p: 'Three seconds decide whether anyone stays. I open on the hook, never the intro, the logo or the throat clearing.' },
    ] },
    ten: { label: '10 sec', slides: [
      { k: 'The first 10 seconds', h: 'Hooked at 3. Clicking by 10.', p: 'Every second between the hook and the link has to earn the next one. That is how a viewer becomes a visitor.', stat: ['79.9%', 'average watched on a 139.5K view Short'] },
    ] },
    comments: { label: 'Comments', slides: [
      { k: 'Community', h: 'I live in the comments.', p: 'Every day I am in other creators\u2019 comments, by hand, starting real conversations. That is where new followers come from.' },
    ] },
    dms: { label: 'DMs', slides: [
      { k: 'Collabs and deals', h: 'I slide into the DMs.', p: 'I message businesses myself to set up collaborations and close deals. No bots and no copy and paste blasts.', stat: ['2,263', 'views on one Rebuilding Lives collab'] },
    ] },
    satire: { label: 'Satire', slides: [
      { k: 'A little edge', h: 'Controversial, with a wink.', p: 'A hint of satire makes a brand feel human and gets people talking. I keep it sharp enough to spark a conversation and careful enough to keep you safe.' },
    ] },
    ai: { label: 'AI safe', slides: [
      { k: 'AI, used safely', h: 'One-man army.', p: 'AI helps me draft, edit and research, so I can jump across Instagram, Facebook, TikTok and YouTube on the fly.' },
      { k: 'AI, used safely', h: 'A human signs off.', p: 'Nothing posts without me checking it. Your voice, your facts, your customers\u2019 privacy stay protected.' },
    ] },
  };
  const ORDER = Object.keys(STORIES);
  const storyDialog = qs('#sm-story');
  if (storyDialog && storyDialog.showModal) {
    const bars = qs('[data-story-bars]', storyDialog);
    const slideEl = qs('[data-story-slide]', storyDialog);
    const labelEl = qs('[data-story-label]', storyDialog);
    const DUR = 6000;
    let key = ORDER[0];
    let idx = 0;
    let t0 = 0;
    let elapsed = 0;
    let paused = false;
    let raf = 0;
    let pressAt = 0;

    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const render = () => {
      const story = STORIES[key];
      const s = story.slides[idx];
      labelEl.textContent = story.label;
      bars.innerHTML = story.slides.map(() => '<i></i>').join('');
      qsa('i', bars).forEach((b, i) => b.style.setProperty('--p', i < idx ? 1 : 0));
      slideEl.classList.remove('is-in');
      slideEl.innerHTML = `<p class="k">${esc(s.k)}</p><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p>${s.stat ? `<p class="stat"><b>${esc(s.stat[0])}</b><span>${esc(s.stat[1])}</span></p>` : ''}`;
      void slideEl.offsetWidth;
      slideEl.classList.add('is-in');
      elapsed = 0;
      t0 = performance.now();
      const hl = qs(`.sm-hl[data-story="${key}"]`);
      if (hl) hl.classList.add('is-seen');
    };
    const go = (dir) => {
      const story = STORIES[key];
      if (idx + dir >= 0 && idx + dir < story.slides.length) { idx += dir; render(); return; }
      const k = ORDER.indexOf(key) + dir;
      if (k < 0) { idx = 0; render(); return; }
      if (k >= ORDER.length) { storyDialog.close(); return; }
      key = ORDER[k];
      idx = dir > 0 ? 0 : STORIES[key].slides.length - 1;
      render();
    };
    const tick = (now) => {
      if (!storyDialog.open) return;
      if (!paused) elapsed += now - t0;
      t0 = now;
      const bar = qsa('i', bars)[idx];
      if (reduce) { if (bar) bar.style.setProperty('--p', 1); }
      else {
        const p = Math.min(1, elapsed / DUR);
        if (bar) bar.style.setProperty('--p', p.toFixed(4));
        if (p >= 1) go(1);
      }
      raf = requestAnimationFrame(tick);
    };
    const open = (k) => {
      key = STORIES[k] ? k : ORDER[0];
      idx = 0;
      storyDialog.showModal();
      render();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    qsa('[data-story]').forEach((b) => b.addEventListener('click', () => open(b.dataset.story)));
    closeOnBackdrop(storyDialog);
    storyDialog.addEventListener('close', () => cancelAnimationFrame(raf));
    const frame = qs('.sm-story__frame', storyDialog);
    frame.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.sm-x')) return;
      pressAt = performance.now();
      paused = true;
    });
    const release = () => { paused = false; };
    frame.addEventListener('pointerup', release);
    frame.addEventListener('pointercancel', release);
    frame.addEventListener('pointerleave', release);
    const nav = (dir) => (e) => {
      // A long press only pauses, it never skips.
      if (e.detail && performance.now() - pressAt > 260) return;
      go(dir);
    };
    qs('[data-story-prev]', storyDialog).addEventListener('click', nav(-1));
    qs('[data-story-next]', storyDialog).addEventListener('click', nav(1));
    storyDialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    });
  }

  /* Reel */
  const reel = qs('[data-reel]');
  if (reel) {
    const v = qs('[data-reel-video]', reel);
    const fill = qs('[data-reel-fill]', reel);
    const soundBtn = qs('[data-reel-sound]', reel);
    const beats = qsa('.sm-timeline li');
    let inView = false;
    const tryPlay = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    const setSound = (on) => {
      v.muted = !on;
      reel.classList.toggle('is-sound', on);
      soundBtn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
      soundBtn.querySelector('svg').innerHTML = on
        ? '<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'
        : '<path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>';
    };
    soundBtn.addEventListener('click', () => {
      setSound(v.muted);
      if (v.paused) tryPlay();
    });
    v.addEventListener('click', () => { if (v.paused) tryPlay(); else v.pause(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          inView = e.isIntersecting;
          if (inView && !reduce) tryPlay();
          else if (!inView) v.pause();
        });
      }, { threshold: 0.4 }).observe(reel);
    }
    let lastBeat = -1;
    const loop = () => {
      if (v.duration) {
        fill.style.transform = `scaleX(${(v.currentTime / v.duration).toFixed(4)})`;
        const b = v.currentTime < 3 ? 0 : v.currentTime < 10 ? 1 : 2;
        if (b !== lastBeat) { beats.forEach((li, i) => li.classList.toggle('is-on', i === b)); lastBeat = b; }
      }
      if (!v.paused) requestAnimationFrame(loop);
    };
    v.addEventListener('play', () => requestAnimationFrame(loop));
    v.addEventListener('seeked', () => requestAnimationFrame(loop));

    const like = qs('[data-like]', reel);
    like.addEventListener('click', () => {
      const on = like.getAttribute('aria-pressed') !== 'true';
      like.setAttribute('aria-pressed', String(on));
      like.classList.remove('pop');
      if (on && !reduce) { void like.offsetWidth; like.classList.add('pop'); }
    });
    const share = qs('[data-share]', reel);
    share.addEventListener('click', async () => {
      const url = location.href.split('#')[0];
      const label = qs('span', share);
      try {
        if (navigator.share) { await navigator.share({ title: 'Christian Mohammed, Social Media Manager', url }); return; }
        await navigator.clipboard.writeText(url);
        label.textContent = 'Copied';
      } catch (err) { return; }
      setTimeout(() => { label.textContent = 'Share'; }, 1600);
    });
  }

  /* Section tabs follow the scroll */
  const tabs = qsa('[data-sm-tabs] a');
  if (tabs.length && 'IntersectionObserver' in window) {
    const byId = new Map(tabs.map((a) => [a.getAttribute('href').slice(1), a]));
    [...byId.keys()].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      // Watch each section through the middle band of the screen.
      new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          tabs.forEach((a) => a.removeAttribute('aria-current'));
          byId.get(id).setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '-40% 0px -55% 0px' }).observe(el);
    });
  }

  /* DM composer opens an email with the message filled in */
  const dm = qs('[data-dm]');
  if (dm) {
    dm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = qs('input', dm).value.trim();
      const body = text ? `&body=${encodeURIComponent(text)}` : '';
      location.href = `mailto:${MAIL}?subject=Social%20Media${body}`;
    });
  }
})();
