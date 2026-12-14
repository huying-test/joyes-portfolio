(async () => {
  const section = document.querySelector('#tips');
  const feed = section.querySelector('.tip-feed');
  const posts = [...section.querySelectorAll('.tip-post')];
  const items = await fetch('tips.json').then(r => { if (!r.ok) throw Error('Tips manifest unavailable'); return r.json(); });
  const play = section.querySelector('#tips-play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let targetIndex = null;
  let active = 0, playing = !reduced, visible = false, hovered = false, focused = false, timer, scrollTimer;
  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !hovered && !focused && !document.hidden && !document.querySelector('dialog[open]')) timer = setTimeout(() => go(active + 1), 3500);
  }
  function update() { section.querySelector('#tips-counter').textContent = `${String(active + 1).padStart(2, '0')} / ${String(posts.length).padStart(2, '0')}`; }
  function go(index) {
    active = (index + posts.length) % posts.length;
    targetIndex = active;
    const top = posts[active].offsetTop - posts[0].offsetTop;
    feed.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
    update(); schedule();
  }
  feed.addEventListener('scrollend', () => { targetIndex = null; schedule(); });
  feed.addEventListener('wheel', () => { targetIndex = null; clearTimeout(timer); }, { passive: true });
  feed.addEventListener('touchstart', () => { targetIndex = null; clearTimeout(timer); }, { passive: true });
  feed.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      let nearest = 0, distance = Infinity;
      posts.forEach((post, i) => { const d = Math.abs(post.offsetTop - posts[0].offsetTop - feed.scrollTop); if (d < distance) { distance = d; nearest = i; } });
      if (targetIndex === null) active = nearest;
      update(); schedule();
    }, 160);
  }, { passive: true });
  section.querySelector('#tips-prev').addEventListener('click', () => go(active - 1));
  section.querySelector('#tips-next').addEventListener('click', () => go(active + 1));
  function sync() { play.textContent = playing ? 'Ⅱ' : '▷'; play.setAttribute('aria-pressed', String(playing)); play.setAttribute('aria-label', playing ? '暂停自动滚动' : '播放自动滚动'); }
  play.addEventListener('click', () => { playing = !playing; sync(); schedule(); });
  const frame = section.querySelector('.social-frame');
  frame.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  frame.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  frame.addEventListener('focusin', () => { focused = true; schedule(); });
  frame.addEventListener('focusout', () => { focused = frame.contains(document.activeElement); setTimeout(() => { focused = frame.contains(document.activeElement); schedule(); }, 0); });
  feed.addEventListener('keydown', event => { if (event.target !== feed) return; if (event.key === 'ArrowRight') { event.preventDefault(); go(active + 1); } if (event.key === 'ArrowLeft') { event.preventDefault(); go(active - 1); } });
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, { threshold: .35 }).observe(section);
  document.addEventListener('visibilitychange', schedule);
  section.querySelectorAll('.tip-save').forEach(button => button.addEventListener('click', () => { const saved = button.getAttribute('aria-pressed') !== 'true'; button.setAttribute('aria-pressed', String(saved)); button.setAttribute('aria-label', (saved ? '取消收藏' : '收藏') + button.closest('.tip-post').getAttribute('aria-label')); }));
  const viewer = document.createElement('dialog');
  viewer.id = 'tips-viewer'; viewer.setAttribute('aria-labelledby', 'tips-viewer-title');
  viewer.innerHTML = '<div class="viewer-bar"><h2 id="tips-viewer-title">玩机小贴士</h2><div><button data-prev aria-label="上一张教程">←</button><button data-next aria-label="下一张教程">→</button><button data-close>关闭 ×</button></div></div><div class="viewer-scroll"><img alt=""></div>';
  document.body.append(viewer);
  let current = 0, opener;
  function show(index) { current = (index + items.length) % items.length; const item = items[current]; viewer.querySelector('img').src = item.original; viewer.querySelector('img').alt = item.name + '完整教程'; viewer.querySelector('h2').textContent = `${item.name} · ${current + 1} / ${items.length}`; viewer.querySelector('.viewer-scroll').scrollTop = 0; }
  section.querySelectorAll('[data-tip]').forEach(button => button.addEventListener('click', () => { opener = button; show(Number(button.dataset.tip)); viewer.showModal(); clearTimeout(timer); }));
  viewer.querySelector('[data-prev]').addEventListener('click', () => show(current - 1));
  viewer.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', event => { if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); } if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); } });
  viewer.addEventListener('close', () => { opener?.focus({ preventScroll: true }); schedule(); });
  sync(); update(); section.dataset.ready = "true";
})().catch(error => console.error(error));
