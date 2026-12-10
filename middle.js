(() => {
  const projectSection = document.querySelector('.fm-projects');
  if (!projectSection) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.22,.65,.25,1)';
  const length = (ms) => motion.matches ? 0 : ms;
  const setPressed = (buttons, active) => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === active));
  };
  const projectGrid = projectSection.querySelector('.fm-works');
  const projects = [...projectGrid.querySelectorAll('.fm-work')];
  const filters = [...projectSection.querySelectorAll('[data-fm-filter]')];
  let filterVersion = 0;
  let fade;
  let resize;
  for (const button of filters) {
    button.addEventListener('click', async () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      setPressed(filters, button);
      const version = ++filterVersion;
      const opacity = getComputedStyle(projectGrid).opacity;
      const startHeight = projectGrid.getBoundingClientRect().height;
      fade?.cancel();
      resize?.cancel();
      projectGrid.style.height = startHeight + 'px';
      projectGrid.style.overflow = 'hidden';
      fade = projectGrid.animate([{opacity}, {opacity:0}], {duration:length(160), fill:'forwards'});
      try { await fade.finished; } catch { return; }
      if (version !== filterVersion) return;
      for (const project of projects) {
        project.hidden = button.dataset.fmFilter !== 'all' && project.dataset.category !== button.dataset.fmFilter;
      }
      projectGrid.style.height = '';
      const endHeight = projectGrid.getBoundingClientRect().height;
      fade.cancel();
      fade = projectGrid.animate([{opacity:0}, {opacity:1}], {duration:length(350), easing});
      resize = projectGrid.animate([{height:startHeight + 'px'}, {height:endHeight + 'px'}], {duration:length(400), easing});
      document.dispatchEvent(new CustomEvent('forma:filter-change', {detail:{filter:button.dataset.fmFilter}}));
      try { await resize.finished; } catch { return; }
      if (version === filterVersion) projectGrid.style.overflow = '';
    });
  }

  const dialog = projectSection.querySelector('.fm-dialog');
  const stage = dialog.querySelector('.fm-stage');
  const counter = dialog.querySelector('output');
  const closeButton = dialog.querySelector('.fm-close');
  const galleryDescriptions = [
    ['Светлая гостиная', 'Столовая в нейтральной палитре', 'Спальня в мягких тонах'],
    ['Гостиная загородного дома', 'Пространство у больших окон', 'Кухня-гостиная с деревянной отделкой'],
    ['Мебель из дерева в кофейне', 'Посадочные места у окна', 'Камерная зона с диваном'],
    ['Открытая кухня-столовая', 'Гостиная городской квартиры', 'Спальня квартиры']
  ];
  let current = 0;
  let galleryVersion = 0;
  let closeTimer;
  let opener;
  function showPhoto(index) {
    const photos = [...stage.children];
    current = (index + photos.length) % photos.length;
    const next = photos[current];
    const version = ++galleryVersion;
    counter.textContent = '0' + (current + 1) + ' / 0' + photos.length;
    next.decode().catch(() => {}).then(() => {
      if (version !== galleryVersion || !dialog.open) return;
      for (const photo of photos) {
        photo.classList.toggle('fm-chosen', photo === next);
        photo.setAttribute('aria-hidden', String(photo !== next));
      }
      document.dispatchEvent(new CustomEvent('forma:gallery-change', {detail:{index:current}}));
    });
  }
  for (const project of projects) {
    const link = project.querySelector('a');
    link.addEventListener('click', (event) => {
      if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      clearTimeout(closeTimer);
      const projectID = project.dataset.fmId;
      dialog.querySelector('#fm-gallery-title').textContent = project.querySelector('h3').textContent;
      dialog.querySelector('#fm-gallery-type').textContent = project.querySelector('small').textContent;
      dialog.querySelector('.fm-dialog-desc').textContent = project.dataset.description;
      const photos = galleryDescriptions[Number(projectID) - 1].map((desc, i) => {
        const photo = new Image();
        photo.src = './media/project-' + projectID + '-' + (i+1) + '.webp';
        photo.alt = desc;
        photo.classList.toggle('fm-chosen', i === 0);
        photo.setAttribute('aria-hidden', String(i !== 0));
        return photo;
      });
      stage.replaceChildren(...photos);
      dialog.showModal();
      dialog.scrollTop = 0;
      closeButton.focus({preventScroll:true});
      dialog.getBoundingClientRect();
      dialog.classList.add('fm-open');
      showPhoto(0);
      document.dispatchEvent(new CustomEvent('forma:dialog-open'));
    });
  }
  function closeDialog() {
    if (!dialog.open || !dialog.classList.contains('fm-open')) return;
    dialog.classList.remove('fm-open');
    closeTimer = setTimeout(() => {
      dialog.close();
      document.dispatchEvent(new CustomEvent('forma:dialog-close'));
      opener?.focus({preventScroll:true});
    }, length(420));
  }
  closeButton.addEventListener('click', closeDialog);
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(); });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog();
  });
  for (const button of dialog.querySelectorAll('[data-fm-dir]')) {
    button.addEventListener('click', () => showPhoto(current + Number(button.dataset.fmDir)));
  }
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  let swipe;
  stage.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    swipe = { x:event.clientX, y:event.clientY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointerup', (event) => {
    if (!swipe) return;
    const delta = event.clientX - swipe.x;
    if (Math.abs(delta) > 40 && Math.abs(delta) > Math.abs(event.clientY - swipe.y) * 1.2) showPhoto(current + (delta < 0 ? 1 : -1));
    swipe = undefined;
  });
  stage.addEventListener('pointercancel', () => { swipe = undefined; });
  stage.addEventListener('dragstart', (event) => event.preventDefault());

  for (const details of document.querySelectorAll('.fm-service')) {
    const summary = details.querySelector('summary');
    const body = details.querySelector('.fm-service-body');
    let timer;
    details.dataset.expanded = String(details.open);
    summary.addEventListener('click', (event) => {
      event.preventDefault();
      const expand = details.dataset.expanded !== 'true';
      const start = details.open ? body.getBoundingClientRect().height : 0;
      timer?.cancel();
      details.dataset.expanded = String(expand);
      details.open = true;
      const end = expand ? body.scrollHeight : 0;
      timer = body.animate([{height:start+'px'}, {height:end+'px'}], {duration:length(360), easing});
      timer.onfinish = () => { details.open = expand; };
    });
  }

  const materialButtons = [...document.querySelectorAll('[data-fm-sample]')];
  const texts = [...document.querySelectorAll('[data-fm-mat]')];
  const images = [...document.querySelectorAll('.fm-material-images img')];
  texts.forEach((item, i) => {
    item.hidden = false;
    item.setAttribute('aria-hidden', String(i !== 0));
  });
  materialButtons.forEach((button, index) => button.addEventListener('click', () => {
    setPressed(materialButtons, button);
    texts.forEach((item, i) => item.setAttribute('aria-hidden', String(index !== i)));
    images.forEach((item, i) => {
      item.classList.toggle('fm-chosen', index === i);
      item.setAttribute('aria-hidden', String(index !== i));
    });
  }));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((items) => {
      for (const item of items) {
        if (!item.isIntersecting) continue;
        observer.unobserve(item.target);
        if (document.documentElement.classList.contains('gsap-ready')) continue;
        if (motion.matches) continue;
        const isImage = item.target.matches('.fm-reveal');
        const frames = isImage ? [{clipPath:'inset(0 7% 0 0)'}, {clipPath:'inset(0)'}]
          : [{opacity:.5, transform:'translateY(9px)'}, {opacity:1, transform:'none'}];
        item.target.animate(frames, {duration:isImage ? 800 : 520, easing});
      }
    }, {threshold:.08});
    document.querySelectorAll('.fm-reveal, .fm .fm-label, .fm-steps li').forEach((node) => observer.observe(node));
  }
})();
