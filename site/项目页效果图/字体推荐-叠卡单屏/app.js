const gallery = document.querySelector('.gallery');
const toggle = document.querySelector('#toggle');
const dialog = document.querySelector('#viewer');
const original = document.querySelector('#original');
const title = document.querySelector('#viewer-title');
const names = ['全字库正楷体', '字体推荐 03', '字体推荐主视觉', '思源宋黑 IOS81', '台北黑体 Beta Regular'];
let current = 2;
let opener;
function fit() {
  document.documentElement.style.setProperty('--fit', Math.min(innerWidth / 1440, innerHeight / 900));
}
fit();
addEventListener('resize', fit);
toggle.addEventListener('click', () => {
  const open = gallery.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.innerHTML = open ? '收拢作品 <span>↙</span>' : '展开作品 <span>↗</span>';
});
function show(index) {
  current = (index + names.length) % names.length;
  original.src = `assets/original-${current}.png`;
  original.alt = names[current] + '完整原图';
  title.textContent = `${names[current]} · ${current + 1} / ${names.length}`;
  document.querySelector('.viewer-scroll').scrollTop = 0;
}
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('click', () => {
    opener = card;
    show(Number(card.dataset.index));
    dialog.showModal();
  });
});
document.querySelector('#prev').addEventListener('click', () => show(current - 1));
document.querySelector('#next').addEventListener('click', () => show(current + 1));
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }
});
addEventListener('keydown', event => {
  if (!dialog.open) return;
  if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
});
