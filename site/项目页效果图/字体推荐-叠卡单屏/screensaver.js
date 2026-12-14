(async () => {
  const section = document.querySelector('#screensaver');
  const screen = section.querySelector('#saver-screen');
  const tabs = [...section.querySelectorAll('.saver-tabs [data-category]')];
  const items = await fetch('screensavers.json').then(response => { if (!response.ok) throw new Error('Screensaver manifest unavailable'); return response.json(); });
  let category = 'IP屏保';
  let index = 0;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;
  let hovering = false;
  let timer;
  const play = document.querySelector('#saver-play');
  const filtered = () => items.filter(item => item.category === category);
  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !hovering && !document.hidden && !document.querySelector('dialog[open]')) timer = setTimeout(() => { advance(1); }, 2000);
  }
  function render(next = 0) {
    const list = filtered();
    index = (next + list.length) % list.length;
    const item = list[index];
    screen.parentElement.hidden = Boolean(item.baseOnly);
    screen.src = item.src;
    screen.alt = item.name;
    screen.parentElement.classList.remove('is-refreshing');
    requestAnimationFrame(() => screen.parentElement.classList.add('is-refreshing'));
    document.querySelector('#saver-count').textContent = `${String(items.indexOf(item) + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    document.querySelector('#saver-name').textContent = item.name;
    tabs.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
    schedule();
  }
  function advance(delta) {
    const current = filtered()[index];
    const next = items[(items.indexOf(current) + delta + items.length) % items.length];
    category = next.category;
    render(filtered().indexOf(next));
  }
  tabs.forEach(button => button.addEventListener('click', () => { category = button.dataset.category; render(); }));
  document.querySelector('#saver-prev').addEventListener('click', () => advance(-1));
  document.querySelector('#saver-next').addEventListener('click', () => advance(1));
  function syncPlay() { play.textContent = playing ? 'Ⅱ' : '▷'; play.setAttribute('aria-pressed', String(playing)); play.setAttribute('aria-label', playing ? '暂停屏保轮换' : '播放屏保轮换'); }
  play.addEventListener('click', () => { playing = !playing; syncPlay(); schedule(); });
  section.querySelector('.reader-photo').addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || hovering) return;
    hovering = true;
    schedule();
  });
  section.querySelector('.reader-photo').addEventListener('mouseleave', () => { hovering = false; schedule(); });
  // Check the local viewport: scaled, nested project frames can give misleading IO ratios.
  function updateVisibility(){
    const rect = section.getBoundingClientRect();
    const next = rect.top < innerHeight * .8 && rect.bottom > innerHeight * .2;
    if (next === visible) return;
    visible = next;
    if (!visible) hovering = false;
    schedule();
  }
  addEventListener('scroll',updateVisibility,{passive:true});
  addEventListener('resize',updateVisibility);
  const visibilityTimer=setInterval(updateVisibility,400);
  addEventListener('pagehide',()=>{clearInterval(visibilityTimer);clearTimeout(timer)},{once:true});
  updateVisibility();
  document.addEventListener('visibilitychange', schedule);
  document.querySelector('.saver-full').addEventListener('click', () => {
    const item = filtered()[index];
    const viewer = document.querySelector('#saver-viewer');
    viewer.querySelector('img').src = item.original;
    viewer.querySelector('img').alt = item.name;
    viewer.querySelector('h2').textContent = item.name;
    viewer.showModal();
    clearTimeout(timer);
  });
  const viewer = document.createElement('dialog');
  viewer.id = 'saver-viewer';
  viewer.setAttribute('aria-labelledby', 'saver-viewer-title');
  viewer.innerHTML = '<div class="viewer-bar"><h2 id="saver-viewer-title">屏保原图</h2><button type="button">关闭 ×</button></div><div class="viewer-scroll"><img alt=""></div>';
  document.body.append(viewer);
  viewer.querySelector('button').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', schedule);
  syncPlay(); render();
})().catch(error => { console.error(error); document.querySelector('#saver-name').textContent = '图片加载失败，请刷新'; });
