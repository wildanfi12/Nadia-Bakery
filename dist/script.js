'use strict';

(() => {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const WA_BASE = 'https://wa.me/6285652428856';

  const PRODUCT_CATALOG = {
    roti: {
      id: 'roti',
      name: 'Roti Original',
      variant: 'Roti manis rumahan',
      unitPrice: null,
      img: './assets/render-roti.png',
      alt: 'Roti Original Nadia Bakery berbentuk bulat keemasan mengilap',
      width: 1536,
      height: 1024,
      tag: 'FRESH · SOFT · PREMIUM TASTE',
      priceLabel: 'Tanya harga via WA',
      desc: 'Roti Original bulat dengan permukaan panggang keemasan mengilap dan tekstur empuk untuk menemani pagi.',
      texture: 'Empuk lembut, olesan kuning keemasan mengilap',
      pairing: 'Sarapan pagi, bekal sekolah, teman kopi',
      quickAddLabel: '+ Tambah Roti Original ke Keranjang'
    },
    brownies: {
      id: 'brownies',
      name: 'Brownis Nadia',
      variant: 'Kemasan Box (Isi 15) · Campur 3 Rasa',
      unitPrice: 27000,
      img: './assets/render-brownies.png',
      alt: 'Brownis Nadia varian pandan, mocca, dan coklat bertabur wijen',
      width: 1254,
      height: 1254,
      tag: 'PANDAN · MOCCA · COKLAT',
      priceLabel: 'Box Rp27.000 · Mika Rp8.000',
      desc: 'Bolu panggang lembut bertabur wijen dengan tiga varian rasa favorit: pandan harum, mocca karamel, dan coklat pekat.',
      texture: 'Berpori lembut dengan taburan wijen panggang',
      pairing: 'Hantaran keluarga, suguhan tamu, teman teh',
      quickAddLabel: '+ Tambah Brownis Box (Rp27.000)'
    },
    kering: {
      id: 'kering',
      name: 'Roti Kering',
      variant: 'Irisan panggang renyah',
      unitPrice: null,
      img: './assets/render-kering.png',
      alt: 'Roti Kering panggang Nadia Bakery dengan taburan keju tipis',
      width: 1374,
      height: 1145,
      tag: 'RENYAH · TAHAN LAMA',
      priceLabel: 'Tanya harga via WA',
      desc: 'Irisan roti panggang renyah berwarna kuning mentega dengan taburan keju ringan untuk teman obrolan santai.',
      texture: 'Renyah garing, pinggiran panggang keemasan',
      pairing: 'Teman teh hangat, kopi sore, camilan meja tamu',
      quickAddLabel: '+ Tambah Roti Kering ke Keranjang'
    },
    pia: {
      id: 'pia',
      name: 'Pia Berlapis',
      variant: 'Isian lembut padat',
      unitPrice: null,
      img: './assets/render-pia.png',
      alt: 'Pia Berlapis Nadia Bakery dengan kulit tipis dan isian padat',
      width: 1254,
      height: 1254,
      tag: 'KULIT TIPIS · ISIAN PADAT',
      priceLabel: 'Tanya harga via WA',
      desc: 'Kue pia rumahan dengan kulit tipis berlapis renyah dan isian lembut manis yang pas dinikmati bersama keluarga.',
      texture: 'Kulit tipis berlapis renyah, isi lembut padat',
      pairing: 'Camilan sore, bingkisan keluarga, teman teh',
      quickAddLabel: '+ Tambah Pia Berlapis ke Keranjang'
    }
  };

  function formatRupiah(amount) {
    return `Rp${Number(amount).toLocaleString('id-ID')}`;
  }

  // 1. Mobile Navigation Menu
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
      setMenuState(!navigation.classList.contains('open'));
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
      if (navigation.classList.contains('open') && !event.target.closest('.site-header')) {
        setMenuState(false);
      }
    });

    window.matchMedia('(min-width: 961px)').addEventListener('change', (event) => {
      if (event.matches) setMenuState(false);
    });
  }

  // 2. Order Cart State & Drawer
  const cart = [];
  const cartOpenBtn = document.querySelector('#cart-open-btn');
  const closingOpenCartBtn = document.querySelector('#closing-open-cart');
  const cartBadge = document.querySelector('#cart-badge');
  const orderDrawer = document.querySelector('#order-drawer');
  const drawerBackdrop = document.querySelector('#drawer-backdrop');
  const drawerCloseBtn = document.querySelector('#drawer-close');
  const drawerBrowseBtn = document.querySelector('#drawer-browse-btn');
  const cartEmptyEl = document.querySelector('#cart-empty');
  const cartPopulatedEl = document.querySelector('#cart-populated');
  const cartItemsList = document.querySelector('#cart-items-list');
  const orderNameInput = document.querySelector('#order-name');
  const orderNoteInput = document.querySelector('#order-note');
  const cartSummaryTotal = document.querySelector('#cart-summary-total');
  const cartSummaryNote = document.querySelector('#cart-summary-note');
  const sendWaBtn = document.querySelector('#send-wa-btn');
  const copyOrderBtn = document.querySelector('#copy-order-btn');
  const copyOrderStatus = document.querySelector('#copy-order-status');
  const toastEl = document.querySelector('#toast');
  let toastTimer = 0;
  let lastTriggerBtn = null;

  function showToast(message) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.hidden = false;
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  function buildOrderMessage() {
    const lines = ['Halo Nadia Bakery, saya ingin memesan:'];
    let knownSubtotal = 0;
    let hasUnpriced = false;

    cart.forEach((item, index) => {
      const priceInfo = item.unitPrice !== null
        ? formatRupiah(item.unitPrice * item.qty)
        : 'konfirmasi harga via WA';
      if (item.unitPrice !== null) {
        knownSubtotal += item.unitPrice * item.qty;
      } else {
        hasUnpriced = true;
      }
      lines.push(`${index + 1}. ${item.name} (${item.variant}) x${item.qty} - ${priceInfo}`);
    });

    if (knownSubtotal > 0) {
      lines.push('');
      lines.push(`Estimasi Subtotal Brownis: ${formatRupiah(knownSubtotal)}${hasUnpriced ? ' (+ harga roti/pia)' : ''}`);
    }

    const customerName = orderNameInput?.value.trim();
    const orderNote = orderNoteInput?.value.trim();
    if (customerName) lines.push(`Nama Pemesan: ${customerName}`);
    if (orderNote) lines.push(`Catatan: ${orderNote}`);
    lines.push('');
    lines.push('Mohon konfirmasi ketersediaan dan total akhirnya. Terima kasih.');
    return lines.join('\n');
  }

  function syncOrderLinks() {
    const message = buildOrderMessage();
    if (sendWaBtn) {
      sendWaBtn.href = `${WA_BASE}?text=${encodeURIComponent(message)}`;
    }
  }

  function renderCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartBadge) {
      cartBadge.textContent = String(totalCount);
      cartBadge.classList.remove('bump');
      void cartBadge.offsetWidth;
      if (totalCount > 0) cartBadge.classList.add('bump');
    }

    if (!cartEmptyEl || !cartPopulatedEl || !cartItemsList) return;

    if (cart.length === 0) {
      cartEmptyEl.hidden = false;
      cartPopulatedEl.hidden = true;
      cartItemsList.replaceChildren();
      return;
    }

    cartEmptyEl.hidden = true;
    cartPopulatedEl.hidden = false;

    let knownSubtotal = 0;
    let hasUnpriced = false;

    const nodes = cart.map((item, idx) => {
      if (item.unitPrice !== null) {
        knownSubtotal += item.unitPrice * item.qty;
      } else {
        hasUnpriced = true;
      }

      const li = document.createElement('li');
      li.className = 'cart-item';

      const img = document.createElement('img');
      img.className = 'cart-item-img';
      img.src = item.img;
      img.alt = item.name;
      img.width = 64;
      img.height = 64;

      const info = document.createElement('div');
      info.className = 'cart-item-info';

      const top = document.createElement('div');
      top.className = 'cart-item-top';

      const titleWrap = document.createElement('div');
      const nameEl = document.createElement('div');
      nameEl.className = 'cart-item-name';
      nameEl.textContent = item.name;
      const metaEl = document.createElement('div');
      metaEl.className = 'cart-item-meta';
      metaEl.textContent = `${item.variant} · ${item.unitPrice !== null ? formatRupiah(item.unitPrice) : 'Konfirmasi WA'}`;
      titleWrap.append(nameEl, metaEl);
      top.append(titleWrap);

      const bottom = document.createElement('div');
      bottom.className = 'cart-item-bottom';

      const qtyGroup = document.createElement('div');
      qtyGroup.className = 'qty-group';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'qty-btn';
      decBtn.setAttribute('aria-label', `Kurangi jumlah ${item.name}`);
      decBtn.textContent = '−';
      decBtn.addEventListener('click', () => {
        if (item.qty > 1) {
          item.qty -= 1;
        } else {
          cart.splice(idx, 1);
        }
        renderCart();
      });

      const qtyVal = document.createElement('span');
      qtyVal.className = 'qty-value';
      qtyVal.textContent = String(item.qty);

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'qty-btn';
      incBtn.setAttribute('aria-label', `Tambah jumlah ${item.name}`);
      incBtn.textContent = '+';
      incBtn.addEventListener('click', () => {
        item.qty += 1;
        renderCart();
      });

      qtyGroup.append(decBtn, qtyVal, incBtn);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-btn';
      removeBtn.textContent = 'Hapus';
      removeBtn.addEventListener('click', () => {
        cart.splice(idx, 1);
        renderCart();
      });

      bottom.append(qtyGroup, removeBtn);
      info.append(top, bottom);
      li.append(img, info);
      return li;
    });

    cartItemsList.replaceChildren(...nodes);

    if (cartSummaryTotal) {
      cartSummaryTotal.textContent = knownSubtotal > 0 ? formatRupiah(knownSubtotal) : 'Konfirmasi WA';
    }

    if (cartSummaryNote) {
      if (knownSubtotal > 0 && hasUnpriced) {
        cartSummaryNote.textContent = 'Termasuk item roti/pia yang harganya dikonfirmasi tim Nadia via WhatsApp.';
      } else if (hasUnpriced) {
        cartSummaryNote.textContent = 'Harga roti, roti kering, dan pia akan diinformasikan tim Nadia via WhatsApp.';
      } else {
        cartSummaryNote.textContent = 'Harga sesuai daftar kemasan resmi Brownis Nadia.';
      }
    }

    syncOrderLinks();
  }

  function addToCart(entry) {
    const existing = cart.find((item) => item.id === entry.id && item.variant === entry.variant);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...entry, qty: 1 });
    }
    renderCart();
    showToast(`${entry.name} (${entry.variant}) ditambahkan ke keranjang`);
  }

  function openDrawer(triggerEl) {
    if (!orderDrawer) return;
    lastTriggerBtn = triggerEl || cartOpenBtn;
    orderDrawer.hidden = false;
    document.body.style.overflow = 'hidden';
    if (copyOrderStatus) copyOrderStatus.textContent = '';
    drawerCloseBtn?.focus();
  }

  function closeDrawer() {
    if (!orderDrawer || orderDrawer.hidden) return;
    orderDrawer.hidden = true;
    document.body.style.overflow = '';
    lastTriggerBtn?.focus();
  }

  cartOpenBtn?.addEventListener('click', () => openDrawer(cartOpenBtn));
  closingOpenCartBtn?.addEventListener('click', () => openDrawer(closingOpenCartBtn));
  drawerCloseBtn?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);
  drawerBrowseBtn?.addEventListener('click', () => {
    closeDrawer();
    document.querySelector('#menu')?.scrollIntoView({ behavior: reducedMotionQuery.matches ? 'auto' : 'smooth' });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && orderDrawer && !orderDrawer.hidden) {
      closeDrawer();
    }
  });

  orderNameInput?.addEventListener('input', syncOrderLinks);
  orderNoteInput?.addEventListener('input', syncOrderLinks);

  copyOrderBtn?.addEventListener('click', async () => {
    const text = buildOrderMessage();
    try {
      await navigator.clipboard.writeText(text);
      if (copyOrderStatus) copyOrderStatus.textContent = 'Ringkasan pesanan berhasil disalin!';
    } catch {
      if (copyOrderStatus) copyOrderStatus.textContent = 'Salin otomatis tidak didukung. Gunakan tombol Kirim WhatsApp.';
    }
  });

  renderCart();

  // 3. Hero Interactive 4-Tab Switcher + Tilt + Scroll Depth
  const heroTabs = [...document.querySelectorAll('[data-hero-item]')];
  const heroStage = document.querySelector('#hero-visual-stage');
  const heroTiltWrap = document.querySelector('#hero-tilt-wrap');
  const heroFoodImg = document.querySelector('#hero-food-img');
  const heroDesc = document.querySelector('#hero-desc');
  const heroTexture = document.querySelector('#hero-meta-texture');
  const heroPairing = document.querySelector('#hero-meta-pairing');
  const heroItemName = document.querySelector('#hero-item-name');
  const heroItemTag = document.querySelector('#hero-item-tag');
  const heroItemPrice = document.querySelector('#hero-item-price');
  const heroQuickAdd = document.querySelector('#hero-quick-add');
  let activeHeroKey = 'roti';

  function selectHeroItem(key) {
    const item = PRODUCT_CATALOG[key];
    if (!item || !heroFoodImg || !heroStage) return;
    activeHeroKey = key;

    heroTabs.forEach((tab) => {
      const selected = tab.dataset.heroItem === key;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });

    heroStage.dataset.item = key;
    if (heroDesc) heroDesc.textContent = item.desc;
    if (heroTexture) heroTexture.textContent = item.texture;
    if (heroPairing) heroPairing.textContent = item.pairing;
    if (heroItemName) heroItemName.textContent = item.name;
    if (heroItemTag) heroItemTag.textContent = item.tag;
    if (heroItemPrice) heroItemPrice.textContent = item.priceLabel;
    if (heroQuickAdd) heroQuickAdd.textContent = item.quickAddLabel;

    if (reducedMotionQuery.matches) {
      heroFoodImg.src = item.img;
      heroFoodImg.alt = item.alt;
      heroFoodImg.width = item.width;
      heroFoodImg.height = item.height;
      return;
    }

    heroFoodImg.classList.add('swapping');
    window.setTimeout(() => {
      heroFoodImg.src = item.img;
      heroFoodImg.alt = item.alt;
      heroFoodImg.width = item.width;
      heroFoodImg.height = item.height;
      heroFoodImg.classList.remove('swapping');
    }, 150);
  }

  heroTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectHeroItem(tab.dataset.heroItem));
  });

  heroQuickAdd?.addEventListener('click', () => {
    const item = PRODUCT_CATALOG[activeHeroKey];
    if (item) addToCart(item);
  });

  function bindTiltStage(el, clickableInspect = false) {
    if (!el) return;
    let timer = 0;

    el.addEventListener('pointermove', (event) => {
      if (reducedMotionQuery.matches || event.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      el.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
    });

    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    });

    if (clickableInspect) {
      el.addEventListener('click', () => {
        clearTimeout(timer);
        el.classList.remove('inspect-active');
        void el.offsetWidth;
        el.classList.add('inspect-active');
        timer = window.setTimeout(() => el.classList.remove('inspect-active'), 680);
      });
    }
  }

  bindTiltStage(heroStage, false);
  document.querySelectorAll('[data-tilt-stage]').forEach((stage) => bindTiltStage(stage, true));

  // Subtle hero scroll depth
  let scrollTick = false;
  window.addEventListener('scroll', () => {
    if (reducedMotionQuery.matches || scrollTick || !heroTiltWrap) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      const y = Math.min(28, window.scrollY * 0.05);
      heroTiltWrap.style.translate = `0 ${y.toFixed(1)}px`;
      scrollTick = false;
    });
  }, { passive: true });

  // 4. Menu Category Filters
  const filterButtons = [...document.querySelectorAll('.filter-btn[data-filter]')];
  const productCards = [...document.querySelectorAll('.product-card[data-category]')];
  const catalogCountEl = document.querySelector('#catalog-count');
  const catalogEmptyEl = document.querySelector('#catalog-empty');
  const resetFilterBtn = document.querySelector('#reset-filter');

  function applyCategoryFilter(category) {
    let visible = 0;

    filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === category;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    productCards.forEach((card) => {
      const match = category === 'all' || card.dataset.category === category;
      card.hidden = !match;
      if (match) visible += 1;
    });

    if (catalogCountEl) {
      catalogCountEl.textContent = `Menampilkan ${visible} dari ${productCards.length} pilihan`;
    }

    if (catalogEmptyEl) {
      catalogEmptyEl.hidden = visible > 0;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyCategoryFilter(btn.dataset.filter || 'all'));
  });

  resetFilterBtn?.addEventListener('click', () => applyCategoryFilter('all'));

  // 5. Brownies Builder & Companion Quick Add
  const packButtons = [...document.querySelectorAll('[data-pack]')];
  const flavorButtons = [...document.querySelectorAll('[data-flavor]')];
  const browniesPriceDisplay = document.querySelector('#brownies-price-display');
  const addBrowniesBtn = document.querySelector('#add-brownies-btn');

  let selectedPack = {
    code: 'box',
    label: 'Kemasan Box (Isi 15)',
    price: 27000
  };
  let selectedFlavor = 'Campur 3 Rasa';

  packButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      packButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      selectedPack = {
        code: btn.dataset.pack,
        label: btn.dataset.packLabel,
        price: Number(btn.dataset.price)
      };
      if (browniesPriceDisplay) {
        browniesPriceDisplay.textContent = `${formatRupiah(selectedPack.price)} / ${selectedPack.code}`;
      }
    });
  });

  flavorButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      flavorButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      selectedFlavor = btn.dataset.flavor;
    });
  });

  addBrowniesBtn?.addEventListener('click', () => {
    addToCart({
      id: `brownies-${selectedPack.code}`,
      name: 'Brownis Nadia',
      variant: `${selectedPack.label} · ${selectedFlavor}`,
      unitPrice: selectedPack.price,
      img: './assets/render-brownies.png'
    });
  });

  document.querySelectorAll('[data-add-product]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = PRODUCT_CATALOG[btn.dataset.addProduct];
      if (item) addToCart(item);
    });
  });

  document.querySelectorAll('[data-quick-pack]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const isBox = btn.dataset.quickPack === 'box';
      addToCart({
        id: isBox ? 'brownies-box' : 'brownies-mika',
        name: 'Brownis Nadia',
        variant: `${isBox ? 'Kemasan Box (Isi 15)' : 'Kemasan Mika (Isi 4)'} · Campur 3 Rasa`,
        unitPrice: isBox ? 27000 : 8000,
        img: './assets/render-brownies.png'
      });
    });
  });

  // 6. Brownies Studio Photo Switcher
  const STUDIO_SLIDES = [
    {
      src: './assets/poster-brownies-1.png',
      alt: 'Poster foto asli Brownis Nadia rasa pandan dengan taburan wijen',
      caption: '01 / BROWNIS PANDAN WIJEN',
      contain: false
    },
    {
      src: './assets/poster-brownies-2.png',
      alt: 'Poster foto asli Brownis Nadia varian pandan, mocca, dan coklat',
      caption: '02 / MOCCA, COKLAT & PANDAN',
      contain: false
    },
    {
      src: './assets/brownies-nadia.jpg',
      alt: 'Foto kemasan box isi 15 potong Brownis Nadia Campur 3 Rasa',
      caption: '03 / KEMASAN BOX ISI 15 (RP27.000)',
      contain: true
    }
  ];

  const studioFrame = document.querySelector('#studio-stage');
  const studioPhoto = document.querySelector('#studio-photo');
  const studioCaption = document.querySelector('#studio-caption');
  const studioStatus = document.querySelector('#studio-status');
  const studioFlavorBtns = [...document.querySelectorAll('.flavor-btn[data-studio-index]')];
  const studioDots = [...document.querySelectorAll('.studio-dot[data-studio-index]')];
  const studioPrevBtn = document.querySelector('#studio-prev');
  const studioNextBtn = document.querySelector('#studio-next');
  let studioIndex = 0;

  function setStudioSlide(nextIdx, announce = false) {
    if (!studioPhoto || !studioFrame) return;
    studioIndex = (nextIdx + STUDIO_SLIDES.length) % STUDIO_SLIDES.length;
    const slide = STUDIO_SLIDES[studioIndex];

    studioPhoto.src = slide.src;
    studioPhoto.alt = slide.alt;
    studioFrame.classList.toggle('is-contain', slide.contain);
    if (studioCaption) studioCaption.textContent = slide.caption;

    studioFlavorBtns.forEach((btn, idx) => {
      const active = idx === studioIndex;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    studioDots.forEach((dot, idx) => {
      const active = idx === studioIndex;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-current', String(active));
    });

    if (announce && studioStatus) {
      studioStatus.textContent = `Foto ${studioIndex + 1} dari ${STUDIO_SLIDES.length}: ${slide.alt}`;
    }
  }

  studioFlavorBtns.forEach((btn) => {
    btn.addEventListener('click', () => setStudioSlide(Number(btn.dataset.studioIndex), true));
  });

  studioDots.forEach((dot) => {
    dot.addEventListener('click', () => setStudioSlide(Number(dot.dataset.studioIndex), true));
  });

  studioPrevBtn?.addEventListener('click', () => setStudioSlide(studioIndex - 1, true));
  studioNextBtn?.addEventListener('click', () => setStudioSlide(studioIndex + 1, true));

  studioFrame?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      setStudioSlide(studioIndex + (event.key === 'ArrowRight' ? 1 : -1), true);
    }
  });

  // 7. Copy Address Button
  const copyAddressBtn = document.querySelector('#copy-address-btn');
  const copyAddressStatus = document.querySelector('#copy-address-status');
  const FULL_ADDRESS = 'Nadia Bakery (Ai Nurhayati) - Jl. H. Johari No. 85, Simpang Sebabi (Pabrik Roti Rumahan, patokan Pabrik Roti Zainal), Kec. Telawang, Kab. Kotawaringin Timur, Kalimantan Tengah 74352';

  copyAddressBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(FULL_ADDRESS);
      if (copyAddressStatus) copyAddressStatus.textContent = 'Alamat lengkap Nadia Bakery berhasil disalin!';
    } catch {
      if (copyAddressStatus) copyAddressStatus.textContent = 'Silakan salin alamat di atas atau buka langsung di Google Maps.';
    }
  });

  // 8. FAQ Accordion
  const faqTriggers = [...document.querySelectorAll('.faq-trigger')];
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const willOpen = trigger.getAttribute('aria-expanded') !== 'true';
      faqTriggers.forEach((other) => other.setAttribute('aria-expanded', 'false'));
      trigger.setAttribute('aria-expanded', String(willOpen));
    });

    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus();
      }
    });
  });

  // 9. One-time Scroll Reveal & Image Fallback & Year
  const revealEls = [...document.querySelectorAll('.reveal')];
  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in-view'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach((el) => observer.observe(el));
  }

  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      img.alt = img.alt || 'Visual produk Nadia Bakery';
    });
  });

  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
