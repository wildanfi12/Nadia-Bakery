'use strict';

(() => {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 1. Mobile navigation menu
  const menuButton = document.querySelector('.menu-toggle');
  const menuLabel = menuButton?.querySelector('.menu-label');
  const menuIcon = menuButton?.querySelector('.menu-icon');
  const navigation = document.querySelector('#navigation');

  function setMenuState(open) {
    if (!menuButton || !navigation) return;
    navigation.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    if (menuLabel) menuLabel.textContent = open ? 'TUTUP' : 'MENU';
    if (menuIcon) menuIcon.textContent = open ? '×' : '+';
  }

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const nextOpen = !navigation.classList.contains('open');
      setMenuState(nextOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navigation.classList.contains('open')) {
        setMenuState(false);
        menuButton.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (navigation.classList.contains('open') && !event.target.closest('.header')) {
        setMenuState(false);
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 961px)');
    desktopMedia.addEventListener('change', (event) => {
      if (event.matches) setMenuState(false);
    });
  }

  // 2. Catalog filtering, live count, and empty state
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const products = [...document.querySelectorAll('.product[data-category]')];
  const catalogCount = document.querySelector('#catalog-count');
  const catalogEmpty = document.querySelector('#catalog-empty');
  const resetFilterButton = document.querySelector('#reset-filter');

  function applyFilter(category) {
    let visibleCount = 0;

    filterButtons.forEach((button) => {
      const isSelected = button.dataset.filter === category;
      button.classList.toggle('active', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
    });

    products.forEach((product) => {
      const show = category === 'all' || product.dataset.category === category;
      product.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (catalogCount) {
      catalogCount.textContent = `Menampilkan ${visibleCount} dari ${products.length} pilihan`;
    }

    if (catalogEmpty) {
      catalogEmpty.hidden = visibleCount > 0;
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter || 'all'));
  });

  if (resetFilterButton) {
    resetFilterButton.addEventListener('click', () => applyFilter('all'));
  }

  // 3. Interactive product & hero inspection + image fallback
  const tastingNote = document.querySelector('#tasting-note');
  const inspectButtons = [...document.querySelectorAll('[data-inspect]')];

  inspectButtons.forEach((button) => {
    let inspectTimer;

    button.addEventListener('pointermove', (event) => {
      if (reducedMotionQuery.matches || event.pointerType !== 'mouse') return;
      const rect = button.getBoundingClientRect();
      const xRatio = (event.clientX - rect.left) / rect.width - 0.5;
      const yRatio = (event.clientY - rect.top) / rect.height - 0.5;
      button.style.setProperty('--ry', `${(xRatio * 10).toFixed(2)}deg`);
      button.style.setProperty('--rx', `${(-yRatio * 8).toFixed(2)}deg`);
    });

    button.addEventListener('pointerleave', () => {
      button.style.setProperty('--ry', '0deg');
      button.style.setProperty('--rx', '0deg');
    });

    button.addEventListener('click', () => {
      clearTimeout(inspectTimer);
      button.classList.remove('inspect-active');
      void button.offsetWidth;
      button.classList.add('inspect-active');

      if (tastingNote && button.dataset.note) {
        tastingNote.textContent = button.dataset.note;
      }

      inspectTimer = window.setTimeout(() => {
        button.classList.remove('inspect-active');
      }, 700);
    });
  });

  function attachImageFallback(img) {
    const showFallback = () => {
      const container = img.closest('.tilt-wrap') || img.parentElement;
      if (!container || container.querySelector('.img-fallback-label')) return;
      img.hidden = true;
      const fallback = document.createElement('span');
      fallback.className = 'img-fallback-label';
      fallback.textContent = img.alt || 'Visual produk Nadia Bakery';
      container.append(fallback);
    };

    img.addEventListener('error', showFallback);
    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }
  }

  document.querySelectorAll('.hero-product-img, .product-stage img').forEach(attachImageFallback);

  // 4. Instagram poster gallery
  const galleryTrack = document.querySelector('#instagram-gallery');
  const gallerySlides = galleryTrack ? [...galleryTrack.querySelectorAll('.instagram-slide')] : [];
  const galleryCaption = document.querySelector('#gallery-caption');
  const galleryStatus = document.querySelector('#gallery-status');
  const progressButtons = [...document.querySelectorAll('.gallery-progress .progress-dot')];
  const prevGalleryButton = document.querySelector('#gallery-prev');
  const nextGalleryButton = document.querySelector('#gallery-next');
  let galleryIndex = 0;
  let galleryScrollFrame = 0;

  function updateGallery(index, announce = false) {
    if (!gallerySlides.length) return;
    galleryIndex = index;

    gallerySlides.forEach((slide, slideIndex) => {
      slide.setAttribute('aria-current', String(slideIndex === index));
    });

    progressButtons.forEach((button, buttonIndex) => {
      const isCurrent = buttonIndex === index;
      button.classList.toggle('active', isCurrent);
      button.setAttribute('aria-current', String(isCurrent));
    });

    if (galleryCaption) {
      galleryCaption.textContent = gallerySlides[index].dataset.caption || '';
    }

    if (announce && galleryStatus) {
      const altText = gallerySlides[index].querySelector('img')?.alt || '';
      galleryStatus.textContent = `Poster ${index + 1} dari ${gallerySlides.length}: ${altText}`;
    }
  }

  function goToGallerySlide(index) {
    if (!galleryTrack || !gallerySlides.length) return;
    const nextIndex = (index + gallerySlides.length) % gallerySlides.length;
    const slide = gallerySlides[nextIndex];
    const left = slide.offsetLeft - (galleryTrack.clientWidth - slide.clientWidth) / 2;
    galleryTrack.scrollTo({
      left,
      behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
    });
    updateGallery(nextIndex, true);
  }

  if (galleryTrack && gallerySlides.length) {
    galleryTrack.addEventListener('scroll', () => {
      cancelAnimationFrame(galleryScrollFrame);
      galleryScrollFrame = requestAnimationFrame(() => {
        const trackCenter = galleryTrack.scrollLeft + galleryTrack.clientWidth / 2;
        const closestIndex = gallerySlides.reduce((closest, slide, index) => {
          const center = slide.offsetLeft + slide.clientWidth / 2;
          const closestCenter = gallerySlides[closest].offsetLeft + gallerySlides[closest].clientWidth / 2;
          return Math.abs(center - trackCenter) < Math.abs(closestCenter - trackCenter) ? index : closest;
        }, 0);
        if (closestIndex !== galleryIndex) {
          updateGallery(closestIndex);
        }
      });
    }, { passive: true });

    galleryTrack.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        goToGallerySlide(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });

    gallerySlides.forEach((slide, index) => {
      slide.addEventListener('click', () => {
        if (index !== galleryIndex) {
          goToGallerySlide(index);
        }
      });
    });

    progressButtons.forEach((button, index) => {
      button.addEventListener('click', () => goToGallerySlide(index));
    });

    prevGalleryButton?.addEventListener('click', () => goToGallerySlide(galleryIndex - 1));
    nextGalleryButton?.addEventListener('click', () => goToGallerySlide(galleryIndex + 1));

    updateGallery(0);
  }

  // 5. FAQ accordion
  const faqTriggers = [...document.querySelectorAll('.faq-trigger')];
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const willOpen = trigger.getAttribute('aria-expanded') !== 'true';
      faqTriggers.forEach((item) => item.setAttribute('aria-expanded', 'false'));
      trigger.setAttribute('aria-expanded', String(willOpen));
    });

    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus();
      }
    });
  });

  // 6. One-time scroll reveal
  const revealElements = [...document.querySelectorAll('.reveal')];
  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('in-view'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  // 7. Dynamic copyright year
  const yearElement = document.querySelector('#year');
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
})();
