function initPhotoAlbum(): void {
  const album = document.querySelector<HTMLElement>('[data-album]');
  if (!album) return;

  const track = album.querySelector<HTMLElement>('[data-album-track]');
  const slides = Array.from(album.querySelectorAll<HTMLElement>('[data-album-slide]'));
  const prevBtn = album.querySelector<HTMLButtonElement>('[data-album-prev]');
  const nextBtn = album.querySelector<HTMLButtonElement>('[data-album-next]');
  const counterEl = album.querySelector<HTMLElement>('[data-album-counter]');
  const captionEl = album.querySelector<HTMLElement>('[data-album-caption]');
  const thumbs = Array.from(album.querySelectorAll<HTMLButtonElement>('[data-album-thumb]'));
  const viewport = album.querySelector<HTMLElement>('[data-album-viewport]');

  if (!track || slides.length === 0) return;

  let currentIndex = 0;
  let touchStartX = 0;
  let touchStartY = 0;
  let isSwiping = false;

  const total = slides.length;

  function render(): void {
    if (!track) return;
    track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;

    slides.forEach((slide, idx) => {
      const isActive = idx === currentIndex;
      slide.setAttribute('aria-hidden', String(!isActive));
    });

    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${total}`;
    }

    if (captionEl) {
      const activeCaption = slides[currentIndex]?.dataset.caption || '';
      captionEl.textContent = activeCaption;
    }

    thumbs.forEach((thumb, idx) => {
      const isActive = idx === currentIndex;
      thumb.classList.toggle('is-active', isActive);
      thumb.setAttribute('aria-selected', String(isActive));
      if (isActive) {
        thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    if (lightbox && !lightbox.hidden) {
      updateLightbox();
    }
  }

  function goTo(index: number): void {
    currentIndex = (index + total) % total;
    render();
  }

  function next(): void {
    goTo(currentIndex + 1);
  }

  function prev(): void {
    goTo(currentIndex - 1);
  }

  prevBtn?.addEventListener('click', prev);
  nextBtn?.addEventListener('click', next);

  thumbs.forEach((thumb, idx) => {
    thumb.addEventListener('click', () => goTo(idx));
  });

  function bindSwipe(target: HTMLElement | null): void {
    if (!target) return;

    target.addEventListener(
      'touchstart',
      (e: TouchEvent) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        isSwiping = true;
      },
      { passive: true },
    );

    target.addEventListener(
      'touchend',
      (e: TouchEvent) => {
        if (!isSwiping || e.changedTouches.length !== 1) return;
        isSwiping = false;
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        const deltaY = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY)) {
          if (deltaX < 0) next();
          else prev();
        }
      },
      { passive: true },
    );
  }

  bindSwipe(viewport);

  album.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  });

  // Lightbox overlay
  const lightbox = document.querySelector<HTMLElement>('[data-album-lightbox]');
  const lbImg = lightbox?.querySelector<HTMLImageElement>('[data-lb-img]') || null;
  const lbCaption = lightbox?.querySelector<HTMLElement>('[data-lb-caption]') || null;
  const lbCounter = lightbox?.querySelector<HTMLElement>('[data-lb-counter]') || null;
  const lbClose = lightbox?.querySelector<HTMLButtonElement>('[data-lb-close]') || null;
  const lbPrev = lightbox?.querySelector<HTMLButtonElement>('[data-lb-prev]') || null;
  const lbNext = lightbox?.querySelector<HTMLButtonElement>('[data-lb-next]') || null;
  const lbStage = lightbox?.querySelector<HTMLElement>('[data-lb-stage]') || null;

  function updateLightbox(): void {
    const activeSlide = slides[currentIndex];
    const mainImg = activeSlide?.querySelector<HTMLImageElement>('.album-img');
    if (lbImg && mainImg) {
      lbImg.src = mainImg.currentSrc || mainImg.src;
      lbImg.alt = mainImg.alt;
    }
    if (lbCaption) {
      lbCaption.textContent = activeSlide?.dataset.caption || '';
    }
    if (lbCounter) {
      lbCounter.textContent = `${currentIndex + 1} / ${total}`;
    }
  }

  function openLightbox(): void {
    if (!lightbox) return;
    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose?.focus();
  }

  function closeLightbox(): void {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  slides.forEach((slide) => {
    const imgBtn = slide.querySelector<HTMLButtonElement>('[data-album-open]');
    imgBtn?.addEventListener('click', openLightbox);
  });

  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', prev);
  lbNext?.addEventListener('click', next);
  bindSwipe(lbStage);

  lightbox?.addEventListener('click', (e: MouseEvent) => {
    if (e.target === lightbox || e.target === lbStage) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowRight') {
      next();
    } else if (e.key === 'ArrowLeft') {
      prev();
    }
  });

  render();
}

initPhotoAlbum();
