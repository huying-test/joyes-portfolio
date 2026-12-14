(() => {
  const q = s => document.querySelector(s);
  const gallery = q('.gallery'), track = q('.gallery-track'), dialog = q('dialog');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let photos = [], selected = 0, lastFocus = null, dragged = false;
  const heights = [82, 92, 86, 100, 93, 83, 96, 86, 94, 100, 84, 92];
  const view = new URLSearchParams(location.search).get('view');
  const preview = view === '2';
  if (view === '1') document.body.classList.add('preview-first');
  if (preview) document.body.classList.add('preview-second');
  function setPhoto(i) {
    selected = (i + photos.length) % photos.length;
    const photo = photos[selected];
    q('#full-photo').src = photo.file;
    q('#full-photo').alt = `LINGMEICHEN 2023 春夏系列 ${photo.name}`;
    q('#photo-count').textContent = `LINGMEICHEN / ${String(selected + 1).padStart(2, '0')} — ${photos.length}`;
  }
  function openPhoto(i, trigger) {
    if (dragged) return;
    lastFocus = trigger; setPhoto(i); dialog.showModal();
  }
  q('#close-photo').addEventListener('click', () => dialog.close());
  q('#photo-prev').addEventListener('click', () => setPhoto(selected - 1));
  q('#photo-next').addEventListener('click', () => setPhoto(selected + 1));
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => lastFocus?.focus({ preventScroll: true }));
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); setPhoto(selected + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  const maxScroll = () => Math.max(0, gallery.scrollWidth - gallery.clientWidth);
  function updateProgress() {
    q('.gallery-progress span').style.transform = `scaleX(${maxScroll() ? gallery.scrollLeft / maxScroll() : 1})`;
  }
  gallery.addEventListener('scroll', updateProgress, { passive: true });
  function nudge(direction) {
    gallery.scrollBy({ left: direction * gallery.clientWidth * .65, behavior: reduced.matches ? 'instant' : 'smooth' });
  }
  q('#gallery-prev').addEventListener('click', () => nudge(-1));
  q('#gallery-next').addEventListener('click', () => nudge(1));
  gallery.addEventListener('keydown', e => {
    if (e.target === gallery && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault(); nudge(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  let pointer = null;
  gallery.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    pointer = { x: e.clientX, start: gallery.scrollLeft }; dragged = false;
  });
  addEventListener('pointermove', e => {
    if (!pointer) return;
    const delta = e.clientX - pointer.x;
    if (Math.abs(delta) > 6) { dragged = true; gallery.classList.add('dragging'); e.preventDefault(); }
    if (dragged) gallery.scrollLeft = pointer.start - delta;
  }, { passive: false });
  addEventListener('pointerup', () => { pointer = null; gallery.classList.remove('dragging'); setTimeout(() => { dragged = false; }, 0); });
  fetch('sources.json').then(r => r.json()).then(async sources => {
    photos = sources.filter(p => p.name !== '概念1');
    photos.forEach((photo, i) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'photo';
      button.style.setProperty('--height', heights[i] + '%');
      button.style.setProperty('--ratio', `${photo.width}/${photo.height}`);
      button.setAttribute('aria-label', `查看完整大片 ${i + 1}：${photo.name}`);
      const img = document.createElement('img');
      img.src = photo.file; img.width = photo.width; img.height = photo.height;
      img.alt = `LINGMEICHEN 春夏系列 ${photo.name}`;
      img.draggable = false; img.dataset.source = 'client'; img.dataset.subject = '春夏系列形象大片';
      button.append(img); button.addEventListener('click', () => openPhoto(i, button));
      track.append(button);
    });
    await Promise.all([...track.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
    updateProgress();
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    if (!reduced.matches && !preview) {
      gsap.from('[data-enter]', { y: 20, autoAlpha: 0, duration: 1, stagger: .12, ease: 'power2.out', clearProps: 'all' });
    }
    const mm = gsap.matchMedia();
    if (!view) mm.add('(min-width:1100px) and (prefers-reduced-motion:no-preference)', () => {
      document.body.classList.add('motion-ready');
      const trigger = ScrollTrigger.create({
        trigger: '.work-story', start: 'top top', end: 'bottom bottom',
        onUpdate: self => { if (!pointer && !dialog.open) gallery.scrollLeft = maxScroll() * Math.max(0, Math.min(1, (self.progress - .08) / .84)); }
      });
      ScrollTrigger.refresh();
      return () => { trigger.kill(); document.body.classList.remove('motion-ready'); };
    });
    window.springPreview = { photos, setPhoto, nudge, maxScroll };
  });
})();
