'use strict';

(() => {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const WA_BASE = 'https://wa.me/6285652428856';

  const BAKERY_ITEMS = {
    roti: {
      id: 'roti',
      name: 'Roti Original',
      variant: 'Roti manis rumahan',
      unitPrice: null,
      priceDisplay: 'Konfirmasi via WA',
      img: './assets/render-roti.png',
      alt: 'Roti Original Nadia Bakery berbentuk bulat keemasan mengilap',
      width: 1536,
      height: 1024,
      whisper: 'Roti Original bulat beroles kuning keemasan mengilap, dipanggang hangat dari pabrik roti rumahan di Simpang Sebabi.',
      menuNote: 'Roti manis rumahan bertekstur empuk dengan permukaan kuning keemasan mengilap.',
      texture: 'Ciri khas: Empuk lembut · Olesan kuning keemasan',
      quickLabel: '+ Catat Roti Original ke Struk',
      waText: 'Halo Nadia Bakery, boleh tanya harga dan stok Roti Original?'
    },
    brownies: {
      id: 'brownies-box-mix',
      name: 'Brownis Nadia',
      variant: 'Kemasan Box (15 potong) · Campur 3 Rasa',
      unitPrice: 27000,
      priceDisplay: 'Box Rp27.000 · Mika Rp8.000',
      img: './assets/render-brownies.png',
      alt: 'Brownis Nadia varian pandan, mocca, dan coklat bertabur wijen',
      width: 1254,
      height: 1254,
      whisper: 'Bolu panggang lembut bertabur wijen dengan tiga pilihan rasa: Pandan harum, Mocca karamel, dan Coklat pekat.',
      menuNote: 'Bolu panggang lembut bertabur wijen. Tersedia Kemasan Box isi 15 (Rp27.000) dan Mika isi 4 (Rp8.000).',
      texture: 'Ciri khas: Pandan, Mocca & Coklat · Taburan wijen panggang',
      quickLabel: '+ Catat Brownis Box (Rp27.000)',
      waText: 'Halo Nadia Bakery, saya ingin pesan Brownis Nadia.'
    },
    kering: {
      id: 'kering',
      name: 'Roti Kering',
      variant: 'Irisan panggang renyah',
      unitPrice: null,
      priceDisplay: 'Konfirmasi via WA',
      img: './assets/render-kering.png',
      alt: 'Roti Kering panggang Nadia Bakery dengan taburan keju tipis',
      width: 1374,
      height: 1145,
      whisper: 'Irisan roti panggang kuning mentega yang renyah dengan taburan keju ringan untuk teman minum teh sore.',
      menuNote: 'Irisan roti panggang renyah bertabur keju tipis, cocok untuk camilan santai atau suguhan tamu.',
      texture: 'Ciri khas: Renyah garing · Taburan keju ringan',
      quickLabel: '+ Catat Roti Kering ke Struk',
      waText: 'Halo Nadia Bakery, boleh tanya harga dan stok Roti Kering?'
    },
    pia: {
      id: 'pia',
      name: 'Pia Berlapis',
      variant: 'Isian lembut padat',
      unitPrice: null,
      priceDisplay: 'Konfirmasi via WA',
      img: './assets/render-pia.png',
      alt: 'Pia Berlapis Nadia Bakery dengan kulit tipis dan isian padat',
      width: 1254,
      height: 1254,
      whisper: 'Kulit panggang tipis berlapis renyah membungkus isian lembut manis yang padat di bagian tengah.',
      menuNote: 'Kue pia rumahan dengan kulit berlapis renyah dan isian lembut manis.',
      texture: 'Ciri khas: Kulit tipis berlapis · Isian lembut padat',
      quickLabel: '+ Catat Pia Berlapis ke Struk',
      waText: 'Halo Nadia Bakery, boleh tanya harga dan pilihan Pia?'
    }
  };

  function formatRupiah(amount) {
    return `Rp${Number(amount).toLocaleString('id-ID')}`;
  }

  // 1. Mobile Masthead Menu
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
    menuButton.addEventListener('click', () => setMenuState(!navigation.classList.contains('open')));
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
      if (navigation.classList.contains('open') && !event.target.closest('.masthead')) {
        setMenuState(false);
      }
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', (event) => {
      if (event.matches) setMenuState(false);
    });
  }

  // 2. Kraft-Paper Struk Drawer
  const cart = [];
  const cartOpenBtn = document.querySelector('#cart-open-btn');
  const footerOpenCartBtn = document.querySelector('#footer-open-cart');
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
      const priceText = item.unitPrice !== null
        ? formatRupiah(item.unitPrice * item.qty)
        : 'konfirmasi harga via WA';
      if (item.unitPrice !== null) {
        knownSubtotal += item.unitPrice * item.qty;
      } else {
        hasUnpriced = true;
      }
      lines.push(`${index + 1}. ${item.name} (${item.variant}) x${item.qty} - ${priceText}`);
    });

    if (knownSubtotal > 0) {
      lines.push('');
      lines.push(`Estimasi Subtotal Brownis: ${formatRupiah(knownSubtotal)}${hasUnpriced ? ' (+ harga roti/pia)' : ''}`);
    }

    const nameVal = orderNameInput?.value.trim();
    const noteVal = orderNoteInput?.value.trim();
    if (nameVal) lines.push(`Nama Pemesan: ${nameVal}`);
    if (noteVal) lines.push(`Catatan: ${noteVal}`);
    lines.push('');
    lines.push('Mohon konfirmasi ketersediaan dan total akhirnya. Terima kasih.');
    return lines.join('\n');
  }

  function syncOrderLinks() {
    if (sendWaBtn) {
      sendWaBtn.href = `${WA_BASE}?text=${encodeURIComponent(buildOrderMessage())}`;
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
      img.width = 56;
      img.height = 56;

      const info = document.createElement('div');
      const nameEl = document.createElement('div');
      nameEl.className = 'cart-item-name';
      nameEl.textContent = item.name;

      const metaEl = document.createElement('div');
      metaEl.className = 'cart-item-meta';
      metaEl.textContent = `${item.variant} · ${item.unitPrice !== null ? formatRupiah(item.unitPrice) : 'Konfirmasi WA'}`;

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
        if (item.qty > 1) item.qty -= 1;
        else cart.splice(idx, 1);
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
      info.append(nameEl, metaEl, bottom);
      li.append(img, info);
      return li;
    });

    cartItemsList.replaceChildren(...nodes);

    if (cartSummaryTotal) {
      cartSummaryTotal.textContent = knownSubtotal > 0 ? formatRupiah(knownSubtotal) : 'Konfirmasi WA';
    }

    if (cartSummaryNote) {
      if (knownSubtotal > 0 && hasUnpriced) {
        cartSummaryNote.textContent = 'Termasuk roti/pia yang harganya dikonfirmasi tim Nadia via WhatsApp.';
      } else if (hasUnpriced) {
        cartSummaryNote.textContent = 'Harga roti, roti kering, dan pia diinformasikan tim Nadia via WhatsApp.';
      } else {
        cartSummaryNote.textContent = 'Harga sesuai kemasan resmi Brownis Nadia.';
      }
    }

    syncOrderLinks();
  }

  function addToCart(entry) {
    const existing = cart.find((item) => item.id === entry.id && item.variant === entry.variant);
    if (existing) existing.qty += 1;
    else cart.push({ ...entry, qty: 1 });
    renderCart();
    showToast(`${entry.name} (${entry.variant}) dicatat ke struk`);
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
  footerOpenCartBtn?.addEventListener('click', () => openDrawer(footerOpenCartBtn));
  drawerCloseBtn?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);
  drawerBrowseBtn?.addEventListener('click', () => {
    closeDrawer();
    document.querySelector('#rakit-kotak')?.scrollIntoView({ behavior: reducedMotionQuery.matches ? 'auto' : 'smooth' });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && orderDrawer && !orderDrawer.hidden) {
      closeDrawer();
    }
  });

  orderNameInput?.addEventListener('input', syncOrderLinks);
  orderNoteInput?.addEventListener('input', syncOrderLinks);

  copyOrderBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildOrderMessage());
      if (copyOrderStatus) copyOrderStatus.textContent = 'Struk pesanan berhasil disalin!';
    } catch {
      if (copyOrderStatus) copyOrderStatus.textContent = 'Salin otomatis tidak didukung. Gunakan tombol Kirim ke WhatsApp.';
    }
  });

  renderCart();

  // 3. Magazine Cover Hero Switcher & 3D Tilt
  const heroTabs = [...document.querySelectorAll('.ledger-tab[data-hero-item]')];
  const heroTiltWrap = document.querySelector('#hero-tilt-wrap');
  const heroFoodImg = document.querySelector('#hero-food-img');
  const heroWhisper = document.querySelector('#hero-whisper');
  const heroQuickAdd = document.querySelector('#hero-quick-add');
  let activeHeroKey = 'roti';

  function selectHeroItem(key) {
    const item = BAKERY_ITEMS[key];
    if (!item || !heroFoodImg) return;
    activeHeroKey = key;

    heroTabs.forEach((tab) => {
      const selected = tab.dataset.heroItem === key;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });

    if (heroWhisper) heroWhisper.textContent = item.whisper;
    if (heroQuickAdd) heroQuickAdd.textContent = item.quickLabel;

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
    const item = BAKERY_ITEMS[activeHeroKey];
    if (item) addToCart(item);
  });

  function bindTilt(el) {
    if (!el) return;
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
  }

  bindTilt(heroTiltWrap);

  // 4. Editorial Print Menu Sheet
  const menuRows = [...document.querySelectorAll('.menu-row[data-menu-key]')];
  const menuSelectBtns = [...document.querySelectorAll('[data-select-menu]')];
  const menuPreviewImg = document.querySelector('#menu-preview-img');
  const menuPreviewTitle = document.querySelector('#menu-preview-title');
  const menuPreviewPrice = document.querySelector('#menu-preview-price');
  const menuPreviewNote = document.querySelector('#menu-preview-note');
  const menuPreviewTexture = document.querySelector('#menu-preview-texture');
  const menuPreviewAdd = document.querySelector('#menu-preview-add');
  const menuWaLink = document.querySelector('#menu-wa-link');
  const menuTiltStage = document.querySelector('#menu-tilt-stage');
  let activeMenuKey = 'roti';

  bindTilt(menuTiltStage);

  function selectMenuRow(key) {
    const item = BAKERY_ITEMS[key];
    if (!item) return;
    activeMenuKey = key;

    menuRows.forEach((row) => {
      const active = row.dataset.menuKey === key;
      row.classList.toggle('active', active);
      const btn = row.querySelector('[data-select-menu]');
      if (btn) btn.setAttribute('aria-current', String(active));
    });

    if (menuPreviewImg) {
      menuPreviewImg.src = item.img;
      menuPreviewImg.alt = item.alt;
      menuPreviewImg.width = item.width;
      menuPreviewImg.height = item.height;
    }
    if (menuPreviewTitle) menuPreviewTitle.textContent = item.name;
    if (menuPreviewPrice) menuPreviewPrice.textContent = item.priceDisplay;
    if (menuPreviewNote) menuPreviewNote.textContent = item.menuNote;
    if (menuPreviewTexture) menuPreviewTexture.textContent = item.texture;
    if (menuWaLink) menuWaLink.href = `${WA_BASE}?text=${encodeURIComponent(item.waText)}`;
  }

  menuSelectBtns.forEach((btn) => {
    const key = btn.dataset.selectMenu;
    btn.addEventListener('click', () => selectMenuRow(key));
    btn.addEventListener('mouseenter', () => selectMenuRow(key));
    btn.addEventListener('focus', () => selectMenuRow(key));
  });

  document.querySelectorAll('[data-add-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = BAKERY_ITEMS[btn.dataset.addItem];
      if (item) addToCart(item);
    });
  });

  menuPreviewAdd?.addEventListener('click', () => {
    const item = BAKERY_ITEMS[activeMenuKey];
    if (item) addToCart(item);
  });

  // 5. Interactive Visual Brownies Tray Builder
  const FLAVOR_LABELS = { pandan: 'Pandan', mocca: 'Mocca', coklat: 'Coklat' };
  const FLAVOR_CODES = { pandan: 'P', mocca: 'M', coklat: 'C' };
  const PACK_META = {
    box: { count: 15, price: 27000, title: 'Kemasan Box · 15 Potong', short: 'Kemasan Box (15 potong)' },
    mika: { count: 4, price: 8000, title: 'Kemasan Mika · 4 Potong', short: 'Kemasan Mika (4 potong)' }
  };

  const brownieTrayEl = document.querySelector('#brownie-tray');
  const trayBoxLabel = document.querySelector('#tray-box-label');
  const trayBreakdown = document.querySelector('#tray-breakdown');
  const trayPriceEl = document.querySelector('#tray-price');
  const trayPackBtns = [...document.querySelectorAll('[data-tray-pack]')];
  const brushBtns = [...document.querySelectorAll('[data-brush]')];
  const presetBtns = [...document.querySelectorAll('[data-preset]')];
  const addCustomTrayBtn = document.querySelector('#add-custom-tray-btn');

  let trayPack = 'box';
  let activeBrush = 'pandan';
  let slices = [];

  function createPresetSlices(pack, preset) {
    const count = PACK_META[pack].count;
    if (preset !== 'mix') {
      return Array.from({ length: count }, () => preset);
    }
    if (pack === 'box') {
      return [
        ...Array(5).fill('pandan'),
        ...Array(5).fill('mocca'),
        ...Array(5).fill('coklat')
      ];
    }
    return ['pandan', 'mocca', 'coklat', 'pandan'];
  }

  function getFlavorCounts() {
    const counts = { pandan: 0, mocca: 0, coklat: 0 };
    slices.forEach((f) => {
      counts[f] = (counts[f] || 0) + 1;
    });
    return counts;
  }

  function getMixDescription() {
    const counts = getFlavorCounts();
    const parts = [];
    if (counts.pandan > 0) parts.push(`${counts.pandan} Pandan`);
    if (counts.mocca > 0) parts.push(`${counts.mocca} Mocca`);
    if (counts.coklat > 0) parts.push(`${counts.coklat} Coklat`);
    return parts.join(' · ');
  }

  function updateTraySummary() {
    const meta = PACK_META[trayPack];
    if (trayBoxLabel) trayBoxLabel.textContent = meta.title.toUpperCase();
    if (trayPriceEl) trayPriceEl.textContent = formatRupiah(meta.price);
    if (trayBreakdown) trayBreakdown.textContent = `${getMixDescription()} (${meta.count} potong)`;
  }

  function renderTray(focusIdx = -1, paintedIdx = -1) {
    if (!brownieTrayEl) return;
    brownieTrayEl.dataset.pack = trayPack;

    const nodes = slices.map((flavor, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `brownie-slice slice-${flavor}`;
      if (idx === paintedIdx) btn.classList.add('slice-painted');
      btn.textContent = trayPack === 'mika' ? FLAVOR_LABELS[flavor] : FLAVOR_CODES[flavor];
      btn.setAttribute(
        'aria-label',
        `Potongan ${idx + 1}: ${FLAVOR_LABELS[flavor]}. Ketuk untuk ubah ke ${FLAVOR_LABELS[activeBrush]}`
      );
      btn.addEventListener('click', () => {
        slices[idx] = activeBrush;
        renderTray(idx, idx);
      });
      return btn;
    });

    brownieTrayEl.replaceChildren(...nodes);
    updateTraySummary();

    if (focusIdx >= 0 && nodes[focusIdx]) {
      nodes[focusIdx].focus();
    }
  }

  trayPackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      trayPack = btn.dataset.trayPack;
      trayPackBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      slices = createPresetSlices(trayPack, 'mix');
      renderTray();
    });
  });

  brushBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeBrush = btn.dataset.brush;
      brushBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      renderTray();
    });
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      slices = createPresetSlices(trayPack, btn.dataset.preset);
      renderTray();
    });
  });

  addCustomTrayBtn?.addEventListener('click', () => {
    const meta = PACK_META[trayPack];
    const counts = getFlavorCounts();
    const mixText = getMixDescription();
    addToCart({
      id: `brownies-${trayPack}-${counts.pandan}p-${counts.mocca}m-${counts.coklat}c`,
      name: 'Brownis Nadia',
      variant: `${meta.short} · ${mixText}`,
      unitPrice: meta.price,
      img: './assets/render-brownies.png'
    });
  });

  slices = createPresetSlices('box', 'mix');
  renderTray();

  // 6. Lookbook Photo Lightbox
  const LOOKBOOK_PHOTOS = [
    {
      src: './assets/poster-brownies-1.png',
      alt: 'Poster foto asli Brownis Nadia rasa pandan dengan taburan wijen',
      caption: '01 / PANDAN WIJEN · Fresh, Soft & Premium Taste'
    },
    {
      src: './assets/poster-brownies-2.png',
      alt: 'Poster foto asli Brownis Nadia varian pandan, mocca, dan coklat',
      caption: '02 / TIGA RASA SEKOTAK · Pandan, Mocca & Coklat'
    },
    {
      src: './assets/brownies-nadia.jpg',
      alt: 'Foto asli Kemasan Box isi 15 potong Brownis Nadia Campur 3 Rasa',
      caption: '03 / KEMASAN BOX ISI 15 · Rp27.000 per box (Mika isi 4 Rp8.000)'
    }
  ];

  const lightboxEl = document.querySelector('#photo-lightbox');
  const lightboxBackdrop = document.querySelector('#lightbox-backdrop');
  const lightboxClose = document.querySelector('#lightbox-close');
  const lightboxImg = document.querySelector('#lightbox-img');
  const lightboxCaption = document.querySelector('#lightbox-caption');
  const lightboxPrev = document.querySelector('#lightbox-prev');
  const lightboxNext = document.querySelector('#lightbox-next');
  let lightboxIndex = 0;
  let lastPhotoTrigger = null;

  function updateLightbox(idx) {
    lightboxIndex = (idx + LOOKBOOK_PHOTOS.length) % LOOKBOOK_PHOTOS.length;
    const photo = LOOKBOOK_PHOTOS[lightboxIndex];
    if (lightboxImg) {
      lightboxImg.src = photo.src;
      lightboxImg.alt = photo.alt;
    }
    if (lightboxCaption) lightboxCaption.textContent = photo.caption;
  }

  function openLightbox(idx, triggerEl) {
    if (!lightboxEl) return;
    lastPhotoTrigger = triggerEl;
    updateLightbox(idx);
    lightboxEl.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightboxEl || lightboxEl.hidden) return;
    lightboxEl.hidden = true;
    document.body.style.overflow = '';
    lastPhotoTrigger?.focus();
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(Number(btn.dataset.lightboxIndex), btn));
  });

  lightboxPrev?.addEventListener('click', () => updateLightbox(lightboxIndex - 1));
  lightboxNext?.addEventListener('click', () => updateLightbox(lightboxIndex + 1));
  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (event) => {
    if (!lightboxEl || lightboxEl.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') updateLightbox(lightboxIndex - 1);
    if (event.key === 'ArrowRight') updateLightbox(lightboxIndex + 1);
  });

  // 7. Copy Address
  const copyAddressBtn = document.querySelector('#copy-address-btn');
  const copyAddressStatus = document.querySelector('#copy-address-status');
  const FULL_ADDRESS = 'Nadia Bakery (Ai Nurhayati) - Jl. H. Johari No. 85, Simpang Sebabi (Pabrik Roti Rumahan, patokan Pabrik Roti Zainal), Kec. Telawang, Kab. Kotawaringin Timur, Kalimantan Tengah 74352';

  copyAddressBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(FULL_ADDRESS);
      if (copyAddressStatus) copyAddressStatus.textContent = 'Alamat lengkap Nadia Bakery berhasil disalin!';
    } catch {
      if (copyAddressStatus) copyAddressStatus.textContent = 'Silakan salin alamat di atas atau buka Google Maps.';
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

  // 9. One-time Scroll Reveal & Year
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

  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
