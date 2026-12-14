(async () => {
  const section = document.querySelector('#scenes');
  const data = await fetch('scenes.json').then(r => { if (!r.ok) throw Error('Scene manifest unavailable'); return r.json(); });
  const lanes = [...section.querySelectorAll('.scene-lane')];
  const play = section.querySelector('#scene-play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let category = '上班翻包', generation = 0, visible = false, playing = !reduced;
  let frame = 0, last = 0, dragging = false, opener;
  const states = lanes.map((lane, i) => ({ lane, track: lane.querySelector('.scene-track'), offset: 0, width: 0, direction: i === 0 ? -1 : 1, hover: false, focus: false }));
  const filtered = () => data.items.filter(item => item.category === category);
  function updatePlay() { play.setAttribute('aria-pressed', String(playing)); play.setAttribute('aria-label', playing ? '暂停画廊流动' : '播放画廊流动'); play.textContent = playing ? 'Ⅱ 暂停流动' : '▷ 播放流动'; }
  function paint(state) { if (!state.width) return; state.offset = ((state.offset % state.width) + state.width) % state.width; state.track.style.transform = `translate3d(${-state.offset}px,0,0)`; }
  function tick(time) {
    const dt = Math.min((time - last) / 1000 || 0, .05); last = time;
    if (playing && visible && !document.hidden && !document.querySelector('dialog[open]')) states.forEach(state => { if (!state.hover && !state.focus && !state.drag) { state.offset -= state.direction * 19 * dt; paint(state); } });
    frame = requestAnimationFrame(tick);
  }
  function card(item, clone = false) { const b = document.createElement('button'); b.type = 'button'; b.className = 'scene-image' + (category === 'AI 辅助' ? ' ai-image' : ''); b.style.setProperty('--ratio', item.width / item.height); b.dataset.scene = item.id; b.setAttribute('aria-label', `查看${item.name}${category === 'AI 辅助' ? '，AI辅助场景' : ''}原图`); if (clone) b.tabIndex = -1; const image = document.createElement('img'); image.src = item.src; image.alt = item.name; image.draggable = false; image.width = item.width; image.height = item.height; b.append(image); return b; }
  async function build() {
    const version = ++generation;
    lanes.forEach(lane => lane.classList.add('is-changing'));
    await new Promise(resolve => setTimeout(resolve, reduced ? 0 : 160));
    if (version !== generation) return;
    const list = filtered();
    states.forEach((state, laneIndex) => {
      state.track.replaceChildren();
      const cycle = document.createElement('div'); cycle.className = 'scene-cycle';
      const ordered = [...list.slice(laneIndex ? Math.ceil(list.length / 2) : 0), ...list.slice(0, laneIndex ? Math.ceil(list.length / 2) : 0)];
      ordered.forEach(item => cycle.append(card(item)));
      state.track.append(cycle);
      let repeat = 0;
      while (cycle.getBoundingClientRect().width < state.lane.clientWidth + 300 && repeat++ < 8) ordered.forEach(item => cycle.append(card(item, true)));
      state.width = cycle.getBoundingClientRect().width / (document.querySelector('.scenes .wrap').getBoundingClientRect().width / document.querySelector('.scenes .wrap').offsetWidth);
      const duplicate = cycle.cloneNode(true); duplicate.setAttribute('aria-hidden', 'true'); duplicate.querySelectorAll('button').forEach(button => button.tabIndex = -1); state.track.append(duplicate);
      state.offset = laneIndex ? state.width / 3 : 0; paint(state);
      state.lane.classList.remove('is-changing');
    });
    section.dataset.ready = 'true';
  }
  async function choose(name) {
    category = name;
    section.querySelectorAll('[data-scene-category]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sceneCategory === category)));
    section.querySelector('#scene-type').textContent = `${category === 'AI 辅助' ? 'AI 辅助生成' : '实拍场景'} · ${filtered().length} 张精选`;
    await build();
  }
  section.querySelectorAll('[data-scene-category]').forEach(button => {
    button.addEventListener('click', () => choose(button.dataset.sceneCategory));
    button.addEventListener('mouseenter', () => { if (category !== button.dataset.sceneCategory) choose(button.dataset.sceneCategory); });
    button.addEventListener('focus', () => { if (category !== button.dataset.sceneCategory) choose(button.dataset.sceneCategory); });
  });
  play.addEventListener('click', () => { playing = !playing; updatePlay(); });
  const viewer = document.createElement('dialog'); viewer.id = 'scene-viewer'; viewer.setAttribute('aria-labelledby', 'scene-viewer-title'); viewer.innerHTML = '<div class="viewer-bar"><h2 id="scene-viewer-title">场景内容</h2><div><button data-prev aria-label="上一张场景">←</button><button data-next aria-label="下一张场景">→</button><button data-close>关闭 ×</button></div></div><div class="viewer-scroll"><img alt=""></div>'; document.body.append(viewer);
  let current = 0;
  function show(index) { const list = filtered(); current = (index + list.length) % list.length; const item = list[current]; viewer.querySelector('img').src = item.original; viewer.querySelector('img').alt = item.name; viewer.querySelector('h2').textContent = `${category} · ${current + 1} / ${list.length}${category === 'AI 辅助' ? ' · AI 辅助生成' : ''}`; viewer.querySelector('.viewer-scroll').scrollTop = 0; }
  viewer.querySelector('[data-prev]').addEventListener('click', () => show(current - 1)); viewer.querySelector('[data-next]').addEventListener('click', () => show(current + 1)); viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close()); viewer.addEventListener('close', () => opener?.focus({ preventScroll: true })); viewer.addEventListener('keydown', event => { if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); } if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); } });
  states.forEach(state => {
    state.lane.addEventListener('mouseenter', () => state.hover = true); state.lane.addEventListener('mouseleave', () => state.hover = false);
    state.lane.addEventListener('focusin', () => state.focus = true); state.lane.addEventListener('focusout', () => setTimeout(() => state.focus = state.lane.contains(document.activeElement), 0));
    let startX = 0, previousX = 0, moved = false;
    state.lane.addEventListener('pointerdown', event => { if (event.button !== 0) return; state.drag = true; moved = false; startX = previousX = event.clientX; });
    state.lane.addEventListener('pointermove', event => { if (!state.drag) return; const dx = event.clientX - previousX; if (Math.abs(event.clientX - startX) > 6) { moved = true; if (!state.lane.hasPointerCapture(event.pointerId)) state.lane.setPointerCapture(event.pointerId); } const scale = section.querySelector('.wrap').getBoundingClientRect().width / section.querySelector('.wrap').offsetWidth; state.offset -= dx / scale; previousX = event.clientX; paint(state); });
    function release() { state.drag = false; }
    state.lane.addEventListener('pointerup', release); state.lane.addEventListener('pointercancel', release); state.lane.addEventListener('lostpointercapture', release); addEventListener('pointerup', release);
    state.lane.addEventListener('click', event => { if (moved) { moved = false; event.preventDefault(); return; } const button = event.target.closest('[data-scene]'); if (!button) return; opener = button; show(filtered().findIndex(item => item.id === Number(button.dataset.scene))); viewer.showModal(); });
    state.lane.addEventListener('keydown', event => { if (!['ArrowLeft','ArrowRight'].includes(event.key)) return; event.preventDefault(); state.offset += event.key === 'ArrowRight' ? 160 : -160; paint(state); });
  });
  new IntersectionObserver(entries => visible = entries[0].isIntersecting, {threshold:.1}).observe(section);
  let resizeTimer; addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(build, 150); });
  updatePlay(); await choose(category); frame = requestAnimationFrame(tick);
})().catch(error => console.error(error));
