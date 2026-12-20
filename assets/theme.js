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
      top.classList.toggle('is-scrolled', y > 30);
      top.classList.toggle('is-hidden', y > 320 && y > last);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.reveal, .reveal-img').forEach((el) => io.observe(el));

  const scrim = $('.drawer-scrim');
  const panels = $$('.mnav, .cart-drawer');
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
  };
  $$('[data-open]').forEach((b) => b.addEventListener('click', (e) => {
    const t = $(b.dataset.open);
    if (t) { e.preventDefault(); open(t); }
  }));
  $$('[data-close]').forEach((b) => b.addEventListener('click', closeAll));
  scrim && scrim.addEventListener('click', closeAll);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });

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
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => sio.observe(s));
  });

  $$('[data-rail]').forEach((wrap) => {
    const rail = $('.rail', wrap);
    const step = () => (rail.firstElementChild ? rail.firstElementChild.getBoundingClientRect().width + 24 : 300);
    $$('[data-rail-prev]', wrap).forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' })));
    $$('[data-rail-next]', wrap).forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' })));
  });

  const drawer = $('.cart-drawer');
  const localCart = { items: [], item_count: 0, total_price: 0 };
  const escapeHtml = (str) => String(str || '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const renderCart = (cart) => {
    if (!drawer) return;
    const body = $('.cart-drawer__body', drawer);
    const threshold = Number(drawer.dataset.freeShipping || 4900);
    const left = Math.max(threshold - cart.total_price, 0);
    $('[data-cart-total]', drawer).textContent = money(cart.total_price);
    $$('[data-cart-count]').forEach((n) => { n.textContent = cart.item_count; n.hidden = cart.item_count === 0; });
    const ship = $('[data-ship-msg]', drawer);
    if (ship) {
      ship.textContent = '';
      if (left > 0) {
        ship.append('Only ');
        const b = document.createElement('b');
        b.textContent = money(left);
        ship.append(b, ' away from free shipping');
      } else {
        const b = document.createElement('b');
        b.textContent = 'Complimentary!';
        ship.append(b, ' Free shipping unlocked.');
      }
    }
    const bar = $('.cart-drawer__bar span', drawer);
    if (bar) bar.style.setProperty('--p', `${Math.min(100, (cart.total_price / threshold) * 100)}%`);
    body.textContent = '';
    if (!cart.items.length) {
      const p = document.createElement('p');
      p.className = 'cart-drawer__empty';
      p.textContent = drawer.dataset.empty || 'Your bag is currently empty.';
      body.append(p);
      return;
    }
    cart.items.forEach((it) => {
      const line = document.createElement('div');
      line.className = 'cart-line';
      const img = document.createElement('img');
      img.src = it.image || '';
      img.alt = '';
      img.width = 88;
      img.height = 110;
      img.loading = 'lazy';
      const info = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'cart-line__title';
      title.textContent = it.product_title;
      const meta = document.createElement('div');
      meta.className = 'cart-line__meta';
      meta.textContent = `${it.variant_title && it.variant_title !== 'Default Title' ? escapeHtml(it.variant_title) + ' · ' : ''}Qty ${it.quantity}`;
      info.append(title, meta);
      const price = document.createElement('div');
      price.className = 'price';
      price.textContent = money(it.final_line_price);
      line.append(img, info, price);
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
      const key = `${id}`;
      const found = localCart.items.find((i) => i.key === key);
      if (found) { found.quantity += quantity; found.final_line_price = found.quantity * price; }
      else localCart.items.push({ key, product_title: title, variant_title: variant, quantity, final_line_price: price * quantity, image });
      localCart.item_count = localCart.items.reduce((a, i) => a + i.quantity, 0);
      localCart.total_price = localCart.items.reduce((a, i) => a + i.final_line_price, 0);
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

  const toastEl = $('.toast');
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => toastEl.classList.remove('is-on'), 3200);
  };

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
  const switchBtns = $$('.view-switcher__btn[data-switch-view]');
  const setView = (view, hashTarget = '') => {
    if (!homePanel || !prodPanel) return;
    const isProd = view === 'product';
    homePanel.hidden = isProd;
    prodPanel.hidden = !isProd;
    if (top) top.classList.toggle('is-solid', isProd);
    switchBtns.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.switchView === view));
    const activePanel = isProd ? prodPanel : homePanel;
    $$('.reveal, .reveal-img', activePanel).forEach((el) => { el.classList.add('is-in'); io.observe(el); });
    if (hashTarget && !isProd) {
      const targetEl = $(hashTarget, homePanel);
      if (targetEl) { targetEl.scrollIntoView({ behavior: 'smooth' }); return; }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (homePanel && prodPanel) {
    const startProd = document.body.classList.contains('tpl-product')
      || location.pathname.includes('/products/')
      || location.search.includes('view=product')
      || location.hash === '#product';
    setView(startProd ? 'product' : 'home');

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-switch-view]');
      if (!trigger) return;
      e.preventDefault();
      const targetView = trigger.dataset.switchView;
      const href = trigger.getAttribute('href') || '';
      const hash = href.startsWith('#') && href !== '#home' && href !== '#product' ? href : '';
      setView(targetView, hash);
    });
  }

  $$('[data-eta]').forEach((el) => {
    const cutoff = Number(el.dataset.cutoff || 14);
    const days = Number(el.dataset.days || 2);
    const tick = () => {
      const now = new Date();
      const end = new Date(now); end.setHours(cutoff, 0, 0, 0);
      const ship = new Date(now);
      if (now >= end || [0, 6].includes(now.getDay())) { end.setDate(end.getDate() + 1); ship.setDate(ship.getDate() + 1); }
      while ([0, 6].includes(end.getDay())) { end.setDate(end.getDate() + 1); ship.setDate(ship.getDate() + 1); }
      let added = 0;
      while (added < days) { ship.setDate(ship.getDate() + 1); if (![0, 6].includes(ship.getDay())) added++; }
      const diff = Math.max(0, end - now);
      const h = Math.floor(diff / 3.6e6);
      const m = Math.floor((diff % 3.6e6) / 6e4);
      $('[data-eta-time]', el).textContent = `${h}h ${m}m`;
      $('[data-eta-date]', el).textContent = ship.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
    };
    tick();
    setInterval(tick, 30000);
  });

  $$('.gallery').forEach((g) => {
    const c = $('.gallery__count', g.parentElement);
    if (!c) return;
    const n = g.children.length;
    g.addEventListener('scroll', () => { c.textContent = `${Math.round(g.scrollLeft / g.clientWidth) + 1} / ${n}`; }, { passive: true });
  });

  $$('[data-demo-form]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    toast(f.dataset.success || 'Thank you!');
    f.reset();
  }));
})();
