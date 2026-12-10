(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mast = document.querySelector('.mast');
  const menu = document.querySelector('#mobile-nav');
  const toggle = document.querySelector('.menu-key');

  function setMenu(open) {
    menu.classList.toggle('open', open);
    menu.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  toggle.addEventListener('click', () => setMenu(menu.inert));
  document.addEventListener('pointerdown', event => {
    if (!menu.inert && !mast.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.inert) { setMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));

  let scrollFrame = 0;
  const interrupt = () => cancelAnimationFrame(scrollFrame);
  for (const type of ['wheel','touchstart','pointerdown','keydown']) {
    window.addEventListener(type, interrupt, { passive:true });
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    setMenu(false);
    interrupt();
    const start = scrollY;
    function destination() {
      const top = target.id === 'top' ? 0 : scrollY + target.getBoundingClientRect().top - mast.offsetHeight - 10;
      return Math.max(0, Math.min(top, document.documentElement.scrollHeight - innerHeight));
    }
    const end = destination();
    const duration = reduced.matches ? 0 : Math.min(1080, 610 + Math.abs(end - start) * .12);
    const time = performance.now();
    function move(now) {
      const t = duration ? Math.min(1, (now - time) / duration) : 1;
      const ease = t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
      window.scrollTo({top:start + (end - start) * ease, behavior:'instant'});
      if (t < 1) scrollFrame = requestAnimationFrame(move);
      else {
        window.scrollTo({top:destination(), behavior:'instant'});
        if (location.hash !== link.hash) history.pushState(null,'',link.hash);
        if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
        target.focus({preventScroll:true});
      }
    }
    scrollFrame = requestAnimationFrame(move);
  });
  const progress = document.querySelector('.read-progress');
  function updateProgress() {
    mast.classList.toggle('scrolled', scrollY > 12);
    progress.style.transform = 'scaleX(' + scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) + ')';
  }
  window.addEventListener('scroll', updateProgress, {passive:true}); updateProgress();

  const figure = document.querySelector('.hero-plate');
  const scenes = [
    ['Тихая гостиная','Интерьер гостиной в естественном свете'],
    ['Свет и объём','Пространство интерьера в мягком свете'],
    ['Ритм деталей','Архитектурные детали жилого пространства']
  ];
  const pictures = [figure.querySelector('picture')];
  const caption = figure.querySelector('.plate-caption');
  const title = caption.querySelector('.plate-title');
  let visible = 0;
  let selected = 0;
  let version = 0;
  async function changeSlide(delta) {
    selected = (selected + delta + scenes.length) % scenes.length;
    const index = selected;
    const request = ++version;
    if (!pictures[index]) {
      const pic = document.createElement('picture');
      pic.className = 'plate-slide';
      const url = './media/hero-' + (index+1);
      const source = document.createElement('source');
      source.media = '(max-width: 700px)'; source.srcset = url + '-small.webp';
      const img = new Image(); img.alt = scenes[index][1]; img.src = url + '.webp';
      pic.append(source,img); figure.prepend(pic); pictures[index] = pic;
    }
    const image = pictures[index].querySelector('img');
    caption.setAttribute('aria-busy', 'true');
    try { await image.decode(); }
    catch {
      if (request === version) {
        if (index !== visible) {
          pictures[index].remove();
          delete pictures[index];
        }
        selected = visible;
      }
      return;
    } finally {
      if (request === version) caption.removeAttribute('aria-busy');
    }
    if (request !== version) return;
    pictures.forEach((p,i) => { p.classList.toggle('selected',i===index); p.setAttribute('aria-hidden',String(i!==index)); });
    visible = index;
    if (!reduced.matches) title.animate([{opacity:.55},{opacity:1}], {duration:260});
    title.querySelector('b').textContent = '0' + (index+1) + ' / 03';
    title.querySelector('.plate-name').textContent = scenes[index][0];
  }
  figure.querySelectorAll('button').forEach(b => b.addEventListener('click', () => changeSlide(Number(b.dataset.slide))));
})();
