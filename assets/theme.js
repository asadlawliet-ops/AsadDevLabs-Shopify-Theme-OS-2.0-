(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const isShopify = typeof window.Shopify === 'object' && !!window.Shopify.shop;
  const locale = document.documentElement.lang || 'en';
  const currency = (window.Shopify && window.Shopify.currency && window.Shopify.currency.active) || 'USD';
  const money = (cents) => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100);

  const top = $('.site-top');
  if (top) {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      top.classList.toggle('is-scrolled', y > 24);
      top.classList.toggle('is-hidden', y > 280 && y > last);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  $$('.reveal, .reveal-img').forEach((el) => io.observe(el));

  const scrim = $('.drawer-scrim');
  const panels = $$('.mnav, .cart-drawer, .search-modal');
  const closeAll = () => {
    panels.forEach((p) => p.classList.remove('is-open'));
    scrim && scrim.classList.remove('is-open');
    document.body.style.overflow = '';
  };
  const open = (el) => {
    closeAll();
    el.classList.add('is-open');
    scrim && scrim.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (el.classList.contains('search-modal')) {
      const inp = $('[data-search-input]', el);
      if (inp) setTimeout(() => inp.focus(), 80);
    }
  };
  $$('[data-open]').forEach((b) => b.addEventListener('click', (e) => {
    const t = $(b.dataset.open);
    if (t) { e.preventDefault(); open(t); }
  }));
  $$('[data-close]').forEach((b) => b.addEventListener('click', closeAll));
  scrim && scrim.addEventListener('click', closeAll);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || ''))) {
      const sm = $('.search-modal');
      if (sm) { e.preventDefault(); open(sm); }
    }
  });

  $$('.ritual').forEach((ritual) => {
    const steps = $$('.step', ritual);
    const stepImgs = $$('.ritual__sticky img', ritual);
    const counter = $('.ritual__counter', ritual);
    if (!steps.length) return;
    const sio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = steps.indexOf(e.target);
        steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
        stepImgs.forEach((img, k) => img.classList.toggle('is-active', k === i));
        if (counter) counter.textContent = `0${i + 1} / 0${steps.length}`;
      });
    }, { rootMargin: '-40% 0px -40% 0px' });
    steps.forEach((s) => sio.observe(s));
  });

  $$('[data-rail]').forEach((wrap) => {
    const rail = $('.rail', wrap);
    const step = () => (rail && rail.firstElementChild ? rail.firstElementChild.getBoundingClientRect().width + 20 : 300);
    $$('[data-rail-prev]', wrap).forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' })));
    $$('[data-rail-next]', wrap).forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' })));
  });

  const toastEl = $('.toast');
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => toastEl.classList.remove('is-on'), 3000);
  };

  /* Unified Material 3 Ajax Cart Drawer Controller (Shopify /cart/change.js + Offline Demo) */
  const drawer = $('.cart-drawer');
  const localCart = { items: [], item_count: 0, total_price: 0 };

  const syncLocalTotals = () => {
    localCart.items = localCart.items.filter((i) => i.quantity > 0);
    localCart.items.forEach((i) => { i.final_line_price = i.unit_price * i.quantity; });
    localCart.item_count = localCart.items.reduce((a, i) => a + i.quantity, 0);
    localCart.total_price = localCart.items.reduce((a, i) => a + i.final_line_price, 0);
  };

  const changeCartQty = async (key, quantity, lineEl) => {
    if (lineEl) lineEl.classList.add('is-busy');
    if (isShopify) {
      try {
        const r = await fetch(`${(window.Shopify.routes && window.Shopify.routes.root) || '/'}cart/change.js`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ id: key, quantity: Math.max(0, quantity) })
        });
        if (!r.ok) {
          toast((await r.json()).description || 'Could not update cart');
          if (lineEl) lineEl.classList.remove('is-busy');
          return;
        }
        renderCart(await r.json());
      } catch {
        toast('Connection error. Please try again.');
        if (lineEl) lineEl.classList.remove('is-busy');
      }
      return;
    }
    const found = localCart.items.find((i) => i.key === key);
    if (found) found.quantity = Math.max(0, quantity);
    syncLocalTotals();
    renderCart(localCart);
  };

  const renderCart = (cart) => {
    if (!drawer) return;
    const body = $('.cart-drawer__body', drawer);
    const shipBox = $('.cart-drawer__ship', drawer);
    const foot = $('.cart-drawer__foot', drawer);
    const threshold = Number(drawer.dataset.freeShipping || 4900);
    const left = Math.max(threshold - cart.total_price, 0);
    const unlocked = cart.item_count > 0 && left === 0;

    const totalEl = $('[data-cart-total]', drawer);
    if (totalEl) totalEl.textContent = money(cart.total_price);

    const drawerCountEl = $('[data-cart-drawer-count]', drawer);
    if (drawerCountEl) drawerCountEl.textContent = `(${cart.item_count})`;

    $$('[data-cart-count]').forEach((n) => {
      n.textContent = cart.item_count;
      n.hidden = cart.item_count === 0;
    });

    if (shipBox) {
      shipBox.hidden = cart.item_count === 0;
      shipBox.classList.toggle('is-unlocked', unlocked);
      const ship = $('[data-ship-msg]', shipBox);
      if (ship) {
        ship.className = `cart-drawer__ship-msg${unlocked ? ' is-unlocked' : ''}`;
        ship.textContent = '';
        if (left > 0) {
          ship.append('You are ');
          const b = document.createElement('b');
          b.textContent = money(left);
          ship.append(b, ' away from free shipping.');
        } else {
          ship.textContent = "You've unlocked free shipping!";
        }
      }
      const bar = $('.cart-drawer__bar span', shipBox);
      if (bar) bar.style.setProperty('--p', `${Math.min(100, (cart.total_price / threshold) * 100)}%`);
    }

    if (foot) foot.hidden = cart.item_count === 0;

    body.textContent = '';
    if (!cart.items.length) {
      const empty = document.createElement('div');
      empty.className = 'cart-drawer__empty';
      const p = document.createElement('p');
      p.textContent = drawer.dataset.empty || 'Your cart is currently empty.';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--ghost';
      btn.textContent = 'Continue shopping';
      btn.addEventListener('click', closeAll);
      empty.append(p, btn);
      body.append(empty);
      return;
    }

    cart.items.forEach((it) => {
      const line = document.createElement('div');
      line.className = 'cart-line';

      const media = document.createElement('div');
      media.className = 'cart-line__media';
      const img = document.createElement('img');
      img.src = it.image || '';
      img.alt = it.product_title || '';
      img.width = 74;
      img.height = 92;
      img.loading = 'lazy';
      media.append(img);

      const info = document.createElement('div');
      info.className = 'cart-line__info';

      const title = document.createElement('div');
      title.className = 'cart-line__title';
      title.textContent = it.product_title;
      info.append(title);

      if (it.variant_title && it.variant_title !== 'Default Title') {
        const meta = document.createElement('div');
        meta.className = 'cart-line__meta';
        meta.textContent = it.variant_title;
        info.append(meta);
      }

      const controls = document.createElement('div');
      controls.className = 'cart-line__controls';

      const qtyWrap = document.createElement('div');
      qtyWrap.className = 'adl-qty';

      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'adl-qty__btn';
      minus.dataset.qtyDelta = '-1';
      minus.setAttribute('aria-label', 'Decrease quantity');
      minus.textContent = '−';
      minus.addEventListener('click', () => changeCartQty(it.key, it.quantity - 1, line));

      const val = document.createElement('span');
      val.className = 'adl-qty__val';
      val.textContent = String(it.quantity);

      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'adl-qty__btn';
      plus.dataset.qtyDelta = '1';
      plus.setAttribute('aria-label', 'Increase quantity');
      plus.textContent = '+';
      plus.addEventListener('click', () => changeCartQty(it.key, it.quantity + 1, line));

      qtyWrap.append(minus, val, plus);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'cart-line__remove';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => changeCartQty(it.key, 0, line));

      controls.append(qtyWrap, remove);
      info.append(controls);

      const price = document.createElement('div');
      price.className = 'cart-line__price';
      price.textContent = money(it.final_line_price);

      line.append(media, info, price);
      body.append(line);
    });
  };

  const refreshCart = async () => {
    if (!isShopify) return renderCart(localCart);
    const r = await fetch(`${(window.Shopify.routes && window.Shopify.routes.root) || '/'}cart.js`);
    renderCart(await r.json());
  };

  const addToCart = async ({ id, quantity = 1, title, variant, price, image }) => {
    if (isShopify && /^\d+$/.test(String(id))) {
      const r = await fetch(`${(window.Shopify.routes && window.Shopify.routes.root) || '/'}cart/add.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items: [{ id: Number(id), quantity: Number(quantity) }] })
      });
      if (!r.ok) { toast((await r.json()).description || 'Error adding item'); return; }
      await refreshCart();
    } else {
      const key = `${id}:${variant || 'default'}`;
      const found = localCart.items.find((i) => i.key === key);
      if (found) {
        found.quantity += quantity;
      } else {
        localCart.items.push({
          key,
          product_title: title,
          variant_title: variant,
          quantity,
          unit_price: price,
          final_line_price: price * quantity,
          image
        });
      }
      syncLocalTotals();
      renderCart(localCart);
    }
    if (drawer) open(drawer);
  };
  if (drawer) refreshCart();

  $$('[data-quick-add]').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    const d = b.dataset;
    addToCart({ id: d.id, quantity: 1, title: d.title, variant: d.variant || '', price: Number(d.price), image: d.image });
  }));

  $$('[data-product-form]').forEach((pform) => {
    const scope = pform.closest('[data-view-panel]') || document;
    const variantsEl = $('[data-variants]', scope);
    const variants = variantsEl ? JSON.parse(variantsEl.textContent) : null;
    const idInput = $('input[name="id"]', pform);
    const qtyInput = $('[data-qty]', pform);
    const priceEls = $$('[data-price-now]', scope);
    const compareEls = $$('[data-price-compare]', scope);
    const saveEl = $('[data-price-save]', scope);
    const atc = $('[data-atc]', pform);
    const atcLabel = $('[data-atc-label]', pform);
    let current = { price: Number(pform.dataset.price), compare: Number(pform.dataset.compare || 0), available: true };

    const paint = () => {
      const q = Number(qtyInput ? qtyInput.value : 1) || 1;
      priceEls.forEach((el) => { el.textContent = money(current.price); });
      compareEls.forEach((el) => { el.textContent = current.compare > current.price ? money(current.compare) : ''; el.hidden = !(current.compare > current.price); });
      if (saveEl) {
        const pct = current.compare > current.price ? Math.round((1 - current.price / current.compare) * 100) : 0;
        saveEl.hidden = !pct;
        saveEl.textContent = `Save ${pct}%`;
      }
      const tot = $('[data-atc-total]', pform);
      if (tot) tot.textContent = money(current.price * q);
      if (atc) atc.disabled = !current.available;
      if (atcLabel) atcLabel.textContent = current.available ? atcLabel.dataset.label : atcLabel.dataset.soldout;
    };

    const onChange = () => {
      const fieldsets = $$('.opt', pform.closest('.pinfo') || scope);
      const selected = fieldsets.map((fs) => { const c = $('input:checked', fs); return c ? c.value : null; });
      fieldsets.forEach((fs, i) => { const v = $('[data-opt-value]', fs); if (v) v.textContent = selected[i] || ''; });
      if (variants && variants.length > 1) {
        const v = variants.find((x) => x.options.every((o, i) => o === selected[i]));
        if (v) {
          idInput.value = v.id;
          current = { price: v.price, compare: v.compare_at_price || 0, available: v.available };
          const url = new URL(location.href);
          url.searchParams.set('variant', v.id);
          history.replaceState({}, '', url);
        } else current.available = false;
      } else {
        const c = $('.opt input:checked[data-price]', pform.closest('.pinfo') || scope);
        if (c) { current.price = Number(c.dataset.price); current.compare = Number(c.dataset.compare || 0); idInput.value = c.dataset.id || idInput.value; }
      }
      paint();
    };
    $$('.opt input', scope).forEach((i) => i.addEventListener('change', onChange));
    $$('[data-qty-step]', pform).forEach((b) => b.addEventListener('click', () => {
      qtyInput.value = Math.max(1, (Number(qtyInput.value) || 1) + Number(b.dataset.qtyStep));
      paint();
    }));
    qtyInput && qtyInput.addEventListener('input', paint);
    onChange();

    pform.addEventListener('submit', (e) => {
      e.preventDefault();
      const fieldsets = $$('.opt', pform.closest('.pinfo') || scope);
      const variantTitle = fieldsets.map((fs) => { const c = $('input:checked', fs); return c ? c.value : ''; }).filter(Boolean).join(' / ');
      addToCart({ id: idInput.value, quantity: Number(qtyInput ? qtyInput.value : 1) || 1, title: pform.dataset.title, variant: variantTitle, price: current.price, image: pform.dataset.image });
    });

    const sticky = $('.sticky-atc', scope);
    if (sticky && atc) {
      const so = new IntersectionObserver(([e]) => {
        sticky.classList.toggle('is-visible', !e.isIntersecting && e.boundingClientRect.top < 0);
      });
      so.observe(atc);
      $$('[data-sticky-buy]', sticky).forEach((b) => b.addEventListener('click', () => pform.requestSubmit()));
    }
  });

  const homePanel = $('[data-view-panel="home"]');
  const prodPanel = $('[data-view-panel="product"]');
  const aboutPanel = $('[data-view-panel="about"]');
  const switchBtns = $$('.view-switcher__btn[data-switch-view]');
  const setView = (view, hashTarget = '') => {
    if (!homePanel || !prodPanel) return;
    const targetView = view === 'about' && aboutPanel ? 'about' : (view === 'product' ? 'product' : 'home');
    homePanel.hidden = targetView !== 'home';
    prodPanel.hidden = targetView !== 'product';
    if (aboutPanel) aboutPanel.hidden = targetView !== 'about';
    if (top) top.classList.toggle('is-solid', targetView !== 'home');
    switchBtns.forEach((btn) => {
      const active = btn.dataset.switchView === targetView;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
    const activePanel = targetView === 'about' ? aboutPanel : (targetView === 'product' ? prodPanel : homePanel);
    $$('.reveal, .reveal-img', activePanel).forEach((el) => { el.classList.add('is-in'); io.observe(el); });
    if (hashTarget && targetView === 'home') {
      const targetEl = $(hashTarget, homePanel);
      if (targetEl) { targetEl.scrollIntoView({ behavior: 'smooth' }); return; }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  $$('[data-switch-view]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (!homePanel || !prodPanel) return;
      e.preventDefault();
      const href = el.getAttribute('href') || '';
      const hash = href.startsWith('#') && href !== '#product' && href !== '#home' && href !== '#about' ? href : '';
      setView(el.dataset.switchView, hash);
    });
  });

  /* Material 3 Live Predictive Search Modal (Shopify Predictive Search API + Static Demo Catalog) */
  const searchModal = $('.search-modal');
  if (searchModal) {
    const input = $('[data-search-input]', searchModal);
    const clearBtn = $('[data-search-clear]', searchModal);
    const resultsWrap = $('[data-search-results]', searchModal);
    const statusEl = $('[data-search-status]', searchModal);
    const catalogEl = $('[data-search-catalog]', searchModal);
    let catalog = [];
    try { catalog = catalogEl ? JSON.parse(catalogEl.textContent) : []; } catch { catalog = []; }

    const renderSearchItems = (items, query) => {
      if (!resultsWrap) return;
      resultsWrap.textContent = '';
      if (statusEl) {
        statusEl.textContent = query
          ? `${items.length} result${items.length === 1 ? '' : 's'} for "${query}"`
          : `Recommended Rituals (${items.length})`;
      }
      if (!items.length) {
        const empty = document.createElement('div');
        empty.className = 'search-empty';
        empty.textContent = `No rituals matched "${query}". Try searching for wrap, brush, oil, or guide.`;
        resultsWrap.append(empty);
        return;
      }
      items.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'search-item';

        const mediaLink = document.createElement('a');
        mediaLink.className = 'search-item__media';
        mediaLink.href = item.url || '#product';
        if (item.view) mediaLink.dataset.switchView = item.view;
        const img = document.createElement('img');
        img.src = item.image || '';
        img.alt = item.title || '';
        img.width = 58;
        img.height = 58;
        img.loading = 'lazy';
        mediaLink.append(img);

        const info = document.createElement('div');
        info.className = 'search-item__info';
        const titleLink = document.createElement('a');
        titleLink.className = 'search-item__title';
        titleLink.href = item.url || '#product';
        titleLink.textContent = item.title;
        if (item.view) {
          titleLink.addEventListener('click', (e) => {
            if (homePanel && prodPanel) { e.preventDefault(); closeAll(); setView(item.view); }
          });
        }
        const sub = document.createElement('div');
        sub.className = 'search-item__sub';
        sub.textContent = item.subtitle || '';
        info.append(titleLink, sub);

        const actions = document.createElement('div');
        actions.className = 'search-item__actions';
        const priceEl = document.createElement('span');
        priceEl.className = 'search-item__price';
        priceEl.textContent = money(item.price);

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'search-item__add';
        addBtn.textContent = '+ Add';
        addBtn.addEventListener('click', () => {
          closeAll();
          addToCart({
            id: item.id,
            quantity: 1,
            title: item.title,
            variant: item.variant || '',
            price: Number(item.price),
            image: item.image
          });
        });

        actions.append(priceEl, addBtn);
        row.append(mediaLink, info, actions);
        resultsWrap.append(row);
      });
    };

    let searchTimer = null;
    const runSearch = async (raw) => {
      const q = (raw || '').trim();
      if (clearBtn) clearBtn.hidden = !q;
      if (!q) { renderSearchItems(catalog, ''); return; }

      if (isShopify) {
        try {
          const root = (window.Shopify.routes && window.Shopify.routes.root) || '/';
          const r = await fetch(`${root}search/suggest.json?q=${encodeURIComponent(q)}&resources[type]=product&resources[limit]=6`);
          if (r.ok) {
            const data = await r.json();
            const prods = (data.resources && data.resources.results && data.resources.results.products) || [];
            if (prods.length) {
              renderSearchItems(prods.map((p) => ({
                id: p.id,
                title: p.title,
                subtitle: p.type || 'AsadDevLabs Ritual',
                price: Math.round(Number(p.price) * 100),
                image: p.image || '',
                url: p.url
              })), q);
              return;
            }
          }
        } catch {}
      }

      const low = q.toLowerCase();
      const hits = catalog.filter((item) =>
        `${item.title} ${item.subtitle || ''} ${item.tags || ''}`.toLowerCase().includes(low)
      );
      renderSearchItems(hits, q);
    };

    if (input) {
      input.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => runSearch(input.value), 120);
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (input) { input.value = ''; input.focus(); }
        runSearch('');
      });
    }
    $$('[data-search-chip]', searchModal).forEach((chip) => {
      chip.addEventListener('click', () => {
        if (input) { input.value = chip.dataset.searchChip || ''; input.focus(); }
        runSearch(chip.dataset.searchChip || '');
      });
    });
    runSearch('');
  }

  $$('[data-demo-account]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      toast('Customer accounts are active on live Shopify stores.');
    });
  });

  /* Floating Trackless Material 3 Scrollbar Thumb (Draggable, Zero Native Track Container) */
  if (window.matchMedia && !window.matchMedia('(pointer: coarse)').matches) {
    const thumb = document.createElement('div');
    thumb.className = 'm3-scroll-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    document.body.appendChild(thumb);

    const PAD = 8;
    let rafId = 0;
    let dragging = false;
    let dragStartY = 0;
    let dragStartScroll = 0;

    const syncThumb = () => {
      rafId = 0;
      const vh = window.innerHeight;
      const sh = document.documentElement.scrollHeight;
      const maxScroll = sh - vh;
      if (maxScroll <= 10) { thumb.hidden = true; return; }
      thumb.hidden = false;
      const trackH = vh - PAD * 2;
      const thumbH = Math.max(54, Math.min(180, (vh / sh) * trackH));
      const ratio = window.scrollY / maxScroll;
      const topY = PAD + ratio * (trackH - thumbH);
      thumb.style.height = `${thumbH.toFixed(1)}px`;
      thumb.style.transform = `translate3d(0, ${topY.toFixed(1)}px, 0)`;
    };

    const scheduleSync = () => { if (!rafId) rafId = requestAnimationFrame(syncThumb); };
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    window.addEventListener('load', scheduleSync);

    thumb.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragging = true;
      dragStartY = e.clientY;
      dragStartScroll = window.scrollY;
      thumb.classList.add('is-dragging');
      thumb.setPointerCapture(e.pointerId);
    });
    thumb.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const vh = window.innerHeight;
      const sh = document.documentElement.scrollHeight;
      const maxScroll = sh - vh;
      const trackH = vh - PAD * 2;
      const thumbH = thumb.getBoundingClientRect().height;
      const usable = Math.max(1, trackH - thumbH);
      const deltaY = e.clientY - dragStartY;
      const nextScroll = dragStartScroll + (deltaY / usable) * maxScroll;
      window.scrollTo({ top: Math.max(0, Math.min(maxScroll, nextScroll)), behavior: 'instant' });
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      thumb.classList.remove('is-dragging');
    };
    thumb.addEventListener('pointerup', endDrag);
    thumb.addEventListener('pointercancel', endDrag);
    syncThumb();
  }

  $$('[data-eta]').forEach((eta) => {
    const cutoff = Number(eta.dataset.cutoff || 14);
    const days = Number(eta.dataset.days || 2);
    const timeEl = $('[data-eta-time]', eta);
    const dateEl = $('[data-eta-date]', eta);
    const now = new Date();
    const target = new Date(now);
    target.setHours(cutoff, 0, 0, 0);
    if (now >= target) target.setDate(target.getDate() + 1);
    const diff = Math.max(0, Math.floor((target - now) / 60000));
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    if (timeEl) timeEl.textContent = `${h}h ${m}m`;
    const arrive = new Date(target);
    let added = 0;
    while (added < days) {
      arrive.setDate(arrive.getDate() + 1);
      if (arrive.getDay() !== 0 && arrive.getDay() !== 6) added++;
    }
    if (dateEl) dateEl.textContent = new Intl.DateTimeFormat(locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(arrive);
  });

  $$('.gallery').forEach((gal) => {
    const count = gal.parentElement && $('.gallery__count', gal.parentElement);
    if (!count) return;
    const total = gal.children.length;
    gal.addEventListener('scroll', () => {
      const i = Math.min(total, Math.max(1, Math.round(gal.scrollLeft / gal.clientWidth) + 1));
      count.textContent = `${i} / ${total}`;
    }, { passive: true });
  });

  $$('[data-demo-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.reset();
      toast(form.dataset.success || 'Subscribed.');
    });
  });
})();
