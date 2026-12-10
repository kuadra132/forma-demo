(() => {
  const { gsap, ScrollTrigger, SplitText } = window;
  if (!gsap || !ScrollTrigger || !SplitText) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  const opening = document.querySelector('.opening');
  const plate = opening?.querySelector('.hero-plate');
  const title = document.querySelector('main h1');
  if (!title) return;
  const media = gsap.matchMedia();

  if (!opening || !plate) {
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const split = SplitText.create(title, {
        type: 'lines',
        tag: 'span',
        mask: 'lines',
        linesClass: 'forma-line',
        autoSplit: true,
        onSplit: ({ lines }) => gsap.from(lines, {
          yPercent: 82, duration: 0.72, stagger: 0.075, ease: 'power3.out'
        })
      });
      gsap.utils.toArray('.f-cover, .f-project-list figure, .f-service-list figure, .f-plates figure').forEach(frame => {
        gsap.from(frame, {
          clipPath: 'inset(0 13% 0 0)',
          duration: 0.76,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'clipPath',
          scrollTrigger: { trigger: frame, start: 'clamp(top 93%)', once: true }
        });
      });
      gsap.utils.toArray('.f-section h2, .f-steps li, .f-faq details').forEach(item => {
        gsap.from(item, {
          y: 13,
          opacity: 0.5,
          duration: 0.62,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: item, start: 'clamp(top 92%)', once: true }
        });
      });
      const observer = new ResizeObserver(() => ScrollTrigger.refresh(true));
      observer.observe(document.querySelector('main'));
      return () => { observer.disconnect(); split.revert(); };
    });
    return;
  }

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const originalName = title.getAttribute('aria-label');
    const spokenTitle = title.innerText.replace(/\s+/g, ' ').trim();
    const split = SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'forma-line',
      tag: 'span',
      autoSplit: true,
      onSplit(instance) {
        title.setAttribute('aria-label', spokenTitle);
        return gsap.from(instance.lines, {
          yPercent: 104,
          duration: 0.78,
          stagger: 0.085,
          ease: 'power3.out'
        });
      }
    });
    document.documentElement.classList.add('gsap-ready');

    const heroImage = plate.querySelector('.plate-slide.selected img');
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.studio-label span', { scaleX: 0, transformOrigin: 'left', duration: 0.5 }, 0)
      .from('.hero-sub, .hero-actions', {
        opacity: 0, y: 12, duration: 0.56, stagger: 0.09, clearProps: 'all'
      }, 0.1)
      .from('.plate-title', { autoAlpha: 0, y: 12, duration: 0.55, clearProps: 'all' }, 0.2)
      .from(plate, {
        opacity: 0,
        clipPath: 'inset(0 0 7% 0)',
        duration: 1.05,
        ease: 'power2.out',
        clearProps: 'opacity,clipPath'
      }, 0)
      .from(heroImage, {
        '--plate-enter': 1.055,
        duration: 1.15,
        ease: 'power2.out'
      }, 0);

    gsap.utils.toArray('main section h2, .fe-heading h2').forEach((heading) => {
      gsap.from(heading, {
        y: 22,
        autoAlpha: 0.28,
        duration: 0.68,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: heading, start: 'clamp(top 94%)', once: true }
      });
    });

    gsap.utils.toArray('.fm-about-image, .fm-work-image, .fm-material-images').forEach((frame) => {
      gsap.from(frame, {
        clipPath: 'inset(0 17% 0 0)',
        duration: 0.8,
        ease: 'power3.inOut',
        immediateRender: false,
        clearProps: 'clipPath',
        scrollTrigger: { trigger: frame, start: 'clamp(top 95%)', once: true }
      });
    });

    gsap.from('.fm-steps li', {
      y: 14,
      autoAlpha: 0.35,
      duration: 0.5,
      stagger: 0.06,
      ease: 'power2.out',
      immediateRender: false,
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: '.fm-steps', start: 'clamp(top 90%)', once: true }
    });

    gsap.utils.toArray('.fm-work, .fm-service, .fm-questions details, .fe-calc').forEach((item) => {
      gsap.from(item, {
        y: 18,
        opacity: 0,
        duration: 0.58,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: item, start: 'clamp(top 94%)', once: true }
      });
    });

    const resizeTarget = document.querySelector('main');
    let refreshTimer;
    const observer = new ResizeObserver(() => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    observer.observe(resizeTarget);

    const onFilter = () => gsap.fromTo('.fm-work:not([hidden])', {
      opacity: 0.35, y: 14
    }, {
      opacity: 1, y: 0, duration: 0.48, stagger: 0.055,
      ease: 'power3.out', overwrite: 'auto', clearProps: 'opacity,transform'
    });
    const onGallery = () => {
      const image = document.querySelector('.fm-stage .fm-chosen');
      if (image) gsap.fromTo(image, { autoAlpha: 0, scale: 1.025 }, {
        autoAlpha: 1, scale: 1, duration: 0.58, ease: 'power3.out',
        overwrite: 'auto', clearProps: 'opacity,visibility,transform'
      });
    };
    document.addEventListener('forma:filter-change', onFilter);
    document.addEventListener('forma:gallery-change', onGallery);

    return () => {
      document.documentElement.classList.remove('gsap-ready');
      observer.disconnect();
      clearTimeout(refreshTimer);
      document.removeEventListener('forma:filter-change', onFilter);
      document.removeEventListener('forma:gallery-change', onGallery);
      split.revert();
      title.removeAttribute('aria-label');
      if (originalName !== null) title.setAttribute('aria-label', originalName);
    };
  });

  media.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.to(plate, {
      '--plate-scroll': '2.5%',
      '--plate-zoom': 1.055,
      ease: 'none',
      scrollTrigger: { trigger: opening, start: 'top top', end: 'bottom top', scrub: 0.8 }
    });
    const parallaxImages = [
      ...document.querySelectorAll('.fm-about-image img, .fm-work-image img, .fm-material-images img')
    ].filter(Boolean);

    parallaxImages.forEach((image) => {
      gsap.to(image, {
        yPercent: 5,
        scale: 1.045,
        ease: 'none',
        scrollTrigger: {
          trigger: image.closest('figure, .fm-about-image, .fm-work-image, .fm-material-images'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8
        }
      });
    });

  });

  media.add('(min-width: 821px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const cards = gsap.utils.toArray('.fm-work');
    const cleanup = [];
    cards.forEach((card) => {
      const image = card.querySelector('img');
      if (!image) return;
      const xTo = gsap.quickTo(image, 'x', { duration: 0.42, ease: 'power3.out' });
      const yTo = gsap.quickTo(image, 'y', { duration: 0.42, ease: 'power3.out' });
      const move = (event) => {
        const bounds = card.getBoundingClientRect();
        xTo((event.clientX - bounds.left - bounds.width / 2) * 0.018);
        yTo((event.clientY - bounds.top - bounds.height / 2) * 0.014);
      };
      const leave = () => { xTo(0); yTo(0); };
      card.addEventListener('pointermove', move, { passive: true });
      card.addEventListener('pointerleave', leave, { passive: true });
      cleanup.push(() => {
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerleave', leave);
      });
    });
    return () => cleanup.forEach((fn) => fn());
  });
})();
