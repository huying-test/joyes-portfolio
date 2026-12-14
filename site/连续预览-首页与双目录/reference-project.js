(() => {
  const params = new URLSearchParams(location.search);
  const sheets = [...document.querySelectorAll('.reference-sheet')];
  const legacy = params.get('view');
  const legacyCreatorView = legacy === '3' && /\/lingmeichen-only(?:\.html)?$/.test(location.pathname);
  const selected = params.get('project-page') ?? (legacyCreatorView ? 0 : legacy === null ? null : Number(legacy) - 1);
  if (selected !== null) {
    sheets.forEach(sheet => {
      sheet.hidden = Number(sheet.dataset.webChapter) !== Number(selected);
    });
  }

  function fitSheets() {
    for (const sheet of sheets) {
      const width = sheet.classList.contains('kol-process') ? 1920 : 1680;
      const zoom = Math.min(document.documentElement.clientWidth / width, innerHeight / (width * 9 / 16));
      sheet.style.setProperty('--reference-zoom', zoom);
    }
  }
  fitSheets();
  addEventListener('resize', fitSheets, {passive: true});

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.classList.add('reference-enter');
        reveal.unobserve(target);
      }
    }, {threshold: .14});
    const clusters = [
      '.flow-steps', '.flow-step', '.activity-intro', '.activity-account', '.activity-paths',
      '.activity-metrics > div', '.activity-stages > li', '.kol-feature', '.kol-note-grid',
      '.kol-overview-copy', '.kol-overview-metrics > div', '.kol-process .step',
      '.kol-process .photos', '.shoot-theme', '.shoot-card'
    ].join(',');
    for (const sheet of sheets) {
      sheet.querySelectorAll(clusters).forEach((part, index) => {
        part.style.setProperty('--reveal-delay', Math.min(index, 4) * 62 + 'ms');
        reveal.observe(part);
      });
    }
  }

  const viewer = document.createElement('dialog');
  viewer.className = 'reference-viewer';
  viewer.setAttribute('aria-label', '查看项目图片');
  viewer.innerHTML = `
    <div class="reference-viewer-bar"><span class="reference-caption"></span><form method="dialog"><button autofocus>关闭</button></form></div>
    <div class="reference-viewer-media">
      <img alt="">
      <a class="reference-viewer-video" target="_blank" rel="noopener noreferrer" hidden>在小红书观看 ↗</a>
    </div>
    <div class="reference-viewer-bar reference-viewer-controls">
      <button type="button" data-move="-1" aria-label="上一张图片">上一张</button>
      <output aria-live="polite"></output>
      <button type="button" data-move="1" aria-label="下一张图片">下一张</button>
    </div>`;
  document.body.append(viewer);
  const image = viewer.querySelector('img');
  const videoLink = viewer.querySelector('.reference-viewer-video');
  const caption = viewer.querySelector('.reference-caption');
  const counter = viewer.querySelector('output');
  const previous = viewer.querySelector('[data-move="-1"]');
  const next = viewer.querySelector('[data-move="1"]');
  let items = [], position = 0, opener;
  const videos = new Map((window.CASE_VIDEOS ?? []).map(video => [video.src, video]));

  function render(index) {
    if (index < 0 || index >= items.length) return;
    position = index;
    const item = items[index];
    image.src = item.currentSrc || item.src;
    image.alt = caption.textContent = item.alt;
    const video = videos.get(item.dataset?.caseVideo ?? item.src);
    if (video) {
      videoLink.href = video.url;
      videoLink.setAttribute('aria-label', '在小红书观看：' + video.title + '（新标签页）');
    } else {
      if (document.activeElement === videoLink) viewer.querySelector('form button').focus();
      videoLink.removeAttribute('href');
    }
    videoLink.hidden = !video;
    counter.textContent = (index + 1) + ' / ' + items.length;
    previous.disabled = index === 0;
    next.disabled = index === items.length - 1;
  }
  function open(list, index, trigger) {
    items = list;
    opener = trigger;
    render(index);
    viewer.showModal();
  }
  previous.addEventListener('click', () => render(position - 1));
  next.addEventListener('click', () => render(position + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      render(position + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('close', () => opener?.focus({preventScroll: true}));

  function interactive(element, label, activate) {
    element.tabIndex = 0;
    element.dataset.referenceImage = '';
    element.setAttribute('role', 'button');
    element.setAttribute('aria-label', label);
    element.addEventListener('click', activate);
    element.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      event.stopPropagation();
      activate();
    });
  }
  const galleries = '.flow-media,.activity-feed,.activity-stage-gallery,.kol-note-grid,.shoot-collage,.intro-stage .mini-gallery,.intro-stage .gallery';
  document.querySelectorAll(galleries).forEach(gallery => {
    const images = [...gallery.querySelectorAll('img')];
    images.forEach((item, index) => interactive(item, '查看图片：' + item.alt, () => open(images, index, item)));
  });
  const gallery = document.querySelector('.reference-kol .photos');
  if (gallery) {
    const images = [...gallery.querySelectorAll('img')];
    interactive(gallery, '查看合作笔记', () => open(images, images.length - 1, gallery));
  }
  if (window.CASE_GROUPS) {
    const photos = window.CASE_GROUPS.flatMap(group => group.photos);
    const album = document.createElement('button');
    album.type = 'button';
    album.className = 'reference-album';
    album.textContent = '查看全部赛事素材';
    album.addEventListener('click', () => open(photos, 0, album));
    document.querySelector('.reference-betterwe .reference-canvas').append(album);
    const videoEntry = document.querySelector('[data-case-video-entry]');
    const videoPhotos = photos.filter(photo => videos.has(photo.src));
    if (videoEntry && videoPhotos.length) {
      videoEntry.hidden = false;
      videoEntry.addEventListener('click', () => open(videoPhotos, 0, videoEntry));
    }
  }
  document.documentElement.dataset.ready = 'true';
})();
