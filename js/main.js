// Uncanny — read-only gallery. Visitors can only view.

const GALLERY_URL = 'data/gallery.json';
const IMAGE_DIR = 'images/';

const grid = document.getElementById('grid');
const empty = document.getElementById('empty');
const viewer = document.getElementById('viewer');
const viewerImg = document.getElementById('viewer-img');
const viewerCaption = document.getElementById('viewer-caption');
const prevBtn = viewer.querySelector('[data-action="prev"]');
const nextBtn = viewer.querySelector('[data-action="next"]');

let items = [];
let current = -1;

init();

async function init() {
  try {
    const res = await fetch(GALLERY_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    items = (Array.isArray(data) ? data : []).filter((it) => it && it.file);
  } catch (err) {
    console.error('gallery.json을 불러오지 못했습니다:', err);
    items = [];
  }
  render();
}

function render() {
  if (!items.length) {
    empty.hidden = false;
    return;
  }

  const frag = document.createDocumentFragment();
  items.forEach((item, i) => {
    const li = document.createElement('li');
    li.className = 'tile';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', item.alt ? `${item.alt} 크게 보기` : `이미지 ${i + 1} 크게 보기`);
    btn.addEventListener('click', () => open(i));

    const img = document.createElement('img');
    img.src = IMAGE_DIR + encodeURI(item.file);
    img.alt = item.alt || '';
    img.loading = i < 9 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    const markLoaded = () => img.classList.add('loaded');
    if (img.complete) markLoaded();
    else {
      img.addEventListener('load', markLoaded, { once: true });
      img.addEventListener('error', markLoaded, { once: true });
    }

    btn.appendChild(img);
    li.appendChild(btn);
    frag.appendChild(li);
  });
  grid.appendChild(frag);
}

/* ───────── Viewer ───────── */

function open(i) {
  show(i);
  if (!viewer.open) viewer.showModal();
  document.documentElement.style.overflow = 'hidden';
}

function close() {
  viewer.close();
}

// Remember whether the visitor is using the mouse/touch or the keyboard
let lastInput = 'pointer';
window.addEventListener('pointerdown', () => { lastInput = 'pointer'; }, true);
window.addEventListener('keydown', () => { lastInput = 'keyboard'; }, true);

viewer.addEventListener('close', () => {
  document.documentElement.style.overflow = '';
  const btn = grid.children[current]?.querySelector('button');
  if (lastInput === 'keyboard') {
    // keep keyboard navigation where it was
    btn?.focus({ preventScroll: true });
  } else {
    // mouse/touch close: drop the focus the browser restores to the cell,
    // so the tile settles back to its normal size
    document.activeElement?.blur();
  }
});

function show(i) {
  current = (i + items.length) % items.length;
  const item = items[current];

  viewerImg.src = IMAGE_DIR + encodeURI(item.file);
  viewerImg.alt = item.alt || '';
  renderCaption(item);

  const multiple = items.length > 1;
  prevBtn.hidden = !multiple;
  nextBtn.hidden = !multiple;

  // warm up neighbours
  if (multiple) {
    [current - 1, current + 1].forEach((n) => {
      const it = items[(n + items.length) % items.length];
      new Image().src = IMAGE_DIR + encodeURI(it.file);
    });
  }
}

function renderCaption(item) {
  viewerCaption.textContent = '';
  const source = (item.source || '').trim();
  if (!source) return;

  viewerCaption.append('출처: ');
  const url = toSafeUrl(source);
  if (url) {
    const a = document.createElement('a');
    a.href = url.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer nofollow';
    a.textContent = item.sourceLabel || url.hostname.replace(/^www\./, '');
    viewerCaption.append(a);
  } else {
    viewerCaption.append(source);
  }
}

function toSafeUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

viewer.addEventListener('click', (e) => {
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (action === 'close') return close();
  if (action === 'prev') return show(current - 1);
  if (action === 'next') return show(current + 1);
  // click on the dark backdrop (not the image / caption) closes
  if (!e.target.closest('.viewer-img, .viewer-caption')) close();
});

viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(current - 1);
  else if (e.key === 'ArrowRight') show(current + 1);
});

// Swipe on touch screens
let touchX = null;
let touchY = null;
viewer.addEventListener('touchstart', (e) => {
  touchX = e.touches[0].clientX;
  touchY = e.touches[0].clientY;
}, { passive: true });

viewer.addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
  touchX = touchY = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
    show(current + (dx < 0 ? 1 : -1));
  } else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) {
    close(); // swipe down to dismiss
  }
}, { passive: true });
