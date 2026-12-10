const formaReduced = matchMedia('(prefers-reduced-motion: reduce)');
const formaMenu = document.querySelector('.menu-key');
const formaNav = document.querySelector('#mobile-nav');
function toggleFormaMenu(open) {
  formaMenu.setAttribute('aria-expanded', String(open));
  formaMenu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  formaNav.classList.toggle('open', open);
  formaNav.inert = !open;
}
formaMenu.addEventListener('click', () => toggleFormaMenu(formaMenu.getAttribute('aria-expanded') === 'false'));
document.addEventListener('click', event => {
  if (!event.target.closest('.menu-key, #mobile-nav')) toggleFormaMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && formaNav.classList.contains('open')) {
    toggleFormaMenu(false);
    formaMenu.focus();
  }
});
document.body.classList.add('f-enhanced');

const formaFilters = document.querySelector('.f-filters');
if (formaFilters) {
  const buttons = [...formaFilters.querySelectorAll('button')];
  const list = document.querySelector('.f-project-list');
  const cards = [...list.children];
  const result = document.querySelector('.f-count');
  let animation;
  function filterProjects(key, animate = true) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === key));
    for (const card of cards) card.hidden = key !== 'all' && card.dataset.category !== key;
    list.classList.toggle('is-filtered', key !== 'all');
    result.textContent = 'Проектов: ' + cards.filter(card => !card.hidden).length;
    animation?.cancel();
    if (animate && !formaReduced.matches) {
      animation = list.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}], {
        duration:310,easing:'cubic-bezier(.22,.68,.22,1)'
      });
    }
  }
  function syncFilter() {
    const key = new URLSearchParams(location.search).get('type');
    filterProjects(buttons.some(button => button.dataset.filter === key) ? key : 'all', false);
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const {filter} = button.dataset;
      if (button.getAttribute('aria-pressed') === 'true') return;
      const url = new URL(location.href);
      if (filter === 'all') url.searchParams.delete('type');
      else url.searchParams.set('type', filter);
      history.replaceState(null, '', url);
      filterProjects(filter);
    });
  }
  formaFilters.hidden = false;
  syncFilter();
  addEventListener('pageshow', syncFilter);
}

const formaGallery = document.querySelector('.f-dialog');
if (formaGallery?.showModal) {
  const photos = [...document.querySelectorAll('[data-photo]')];
  const stage = formaGallery.querySelector('.f-dialog-stage');
  const image = stage.querySelector('img');
  const caption = formaGallery.querySelector('[data-caption]');
  const counter = formaGallery.querySelector('output');
  const close = formaGallery.querySelector('[data-close]');
  let index = 0;
  let opener;
  let animation;
  let start;
  function showPhoto(next) {
    index = (next + photos.length) % photos.length;
    const link = photos[index];
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.nextElementSibling.textContent;
    counter.value = (index + 1) + ' / ' + photos.length;
    animation?.cancel();
    if (!formaReduced.matches) animation = image.animate([{opacity:.5},{opacity:1}], {duration:270});
  }
  for (const link of photos) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showPhoto(Number(link.dataset.photo));
      formaGallery.showModal();
      close.focus();
    });
  }
  formaGallery.querySelector('[data-prev]').addEventListener('click', () => showPhoto(index - 1));
  formaGallery.querySelector('[data-next]').addEventListener('click', () => showPhoto(index + 1));
  close.addEventListener('click', () => formaGallery.close());
  formaGallery.addEventListener('close', () => opener?.focus({preventScroll:true}));
  formaGallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  formaGallery.addEventListener('click', event => {
    if (event.target !== formaGallery) return;
    const bounds = formaGallery.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) formaGallery.close();
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.pointerType === 'mouse') return;
    start = {x:event.clientX,y:event.clientY};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointerup', event => {
    if (!start) return;
    const x = event.clientX - start.x;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(event.clientY - start.y) * 1.25) showPhoto(index + (x < 0 ? 1 : -1));
    start = undefined;
  });
  stage.addEventListener('pointercancel', () => { start = undefined; });
}
