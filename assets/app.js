'use strict';
// แพร่คราฟต์ • หน้าเว็บ Static ใช้ JavaScript และ localStorage เท่านั้น
const $ = (s, parent = document) => parent.querySelector(s);
const $$ = (s, parent = document) => Array.from(parent.querySelectorAll(s));
const money = number => '฿' + number.toLocaleString('th-TH');
const productById = id => products.find(item => item.id === id);
const escapeText = text => String(text).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const imagePath = name => `assets/photos/${name}.webp`;
const main = $('#main'), modal = $('#modal'), notification = $('#notification');
const pageNames = { index: 'งานฝีมือจากชุมชนเมืองแพร่', products: 'สินค้าทั้งหมด', product: 'รายละเอียดสินค้า', favorites: 'สินค้าที่ถูกใจ', cart: 'ตะกร้าสินค้า', story: 'เรื่องราวของเรา' };
let storageOK = true;
try { localStorage.getItem('phrae-craft.cart'); } catch { storageOK = false; }
const offline = !storageOK || location.protocol === 'file:' || document.body.hasAttribute('data-portable');
let current, params, currentQty, selectedShipping = 'delivery', toastTimer;
const MAX_QTY = 99;

// ออนไลน์ใช้ไฟล์ HTML แยกหน้า เปิดจากเครื่องใช้แฮชเพื่อให้ทุกหน้าอ่านตะกร้าเดียวกัน
function url(page, query = {}) {
  const search = new URLSearchParams(query).toString();
  return (offline ? '#/' + page : page + '.html') + (search ? '?' + search : '');
}
function getLocation() {
  if (offline && location.hash.startsWith('#/')) {
    const [page, query] = location.hash.slice(2).split('?');
    current = Object.hasOwn(pageNames, page) ? page : 'index';
    params = new URLSearchParams(query);
  } else {
    current = document.body.dataset.page;
    params = new URLSearchParams(location.search);
  }
}
const productURL = p => url('product', {id:p.id});
function loadList(key) {
  try {
    const value = JSON.parse(localStorage.getItem('phrae-craft.'+key));
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
function readCart() {
  return loadList('cart').filter(line => {
    const p = productById(line?.id);
    return p && Number.isInteger(line.qty) && line.qty > 0 && line.qty <= MAX_QTY &&
      (p.sizes ? p.sizes.includes(line.size) : line.size === '');
  });
}
function readFavorites() { return new Set(loadList('favorites').filter(id => productById(id))); }
let cart = readCart(), favorites = readFavorites();
function saveState() {
  try {
    localStorage.setItem('phrae-craft.cart', JSON.stringify(cart));
    localStorage.setItem('phrae-craft.favorites', JSON.stringify([...favorites]));
  } catch { storageOK = false; }
  syncCounts();
}
const itemCount = () => cart.reduce((sum, line) => sum + line.qty, 0);
const subtotal = () => cart.reduce((sum, line) => sum + productById(line.id).price * line.qty, 0);
const shippingFee = () => selectedShipping === 'delivery' && subtotal() < 1000 && cart.length ? 50 : 0;
function syncCounts() {
  $('#bag-count').textContent = itemCount();
  $('#bag-link').setAttribute('aria-label', `ตะกร้าสินค้า ${itemCount()} ชิ้น`);
  $('#wish-link').classList.toggle('has-wishes', favorites.size > 0);
  $('#wish-link').setAttribute('aria-label', `สินค้าที่ถูกใจ ${favorites.size} รายการ`);
}
function brand() {
  return `<a class="brand" href="${url('index')}" aria-label="แพร่คราฟต์ หน้าแรก">
    <img width="47" height="47" src="assets/mark.svg" alt="">
    <span>แพร่คราฟต์<small lang="en">PHRAE CRAFT</small></span>
  </a>`;
}
const motif = '<img class="motif" src="assets/motif.svg" width="62" height="18" alt="">';
const categoryMenu = () => Object.entries(categories).map(([key,cat]) =>
  `<a href="${url('products',{category:key})}">${icon(cat.icon,20)}${cat.title}</a>`).join('');
function buildFrame() {
  const link = (page, text) => `<a href="${url(page)}" ${page === current ? 'aria-current="page"' : ''}>${text}</a>`;
  $('#header').innerHTML = `<div class="wrap nav-inner">
    <button class="icon-button mobile-menu" data-action="menu" aria-label="เปิดเมนู">${icon('menu',24)}</button>
    ${brand()}
    <nav class="nav-links" aria-label="เมนูหลัก">
      ${link('index','หน้าแรก')}${link('products','สินค้าทั้งหมด')}
      <div class="category-nav">
        <button type="button" aria-expanded="false" aria-controls="category-menu" data-action="categories">หมวดหมู่ ${icon('down',16)}</button>
        <div id="category-menu" hidden>${categoryMenu()}</div>
      </div>
      ${link('story','เรื่องราวของเรา')}
    </nav>
    <div class="actions">
      <button class="icon-button" data-action="search" aria-label="ค้นหาสินค้า">${icon('search',24)}</button>
      <a id="wish-link" class="icon-button" href="${url('favorites')}" aria-label="สินค้าที่ถูกใจ">${icon('heart',23)}</a>
      <span class="divider"></span>
      <a id="bag-link" class="icon-button" href="${url('cart')}" aria-label="ตะกร้าสินค้า">${icon('bag',25)}<span id="bag-count">0</span></a>
    </div>
  </div>`;
  syncCounts();
  $('#footer').innerHTML = `<div class="wrap foot">
    ${brand()}
    <div class="foot-nav">${link('products','สินค้าทั้งหมด')}${link('story','เรื่องราวของเรา')}${link('cart','ตะกร้าสินค้า')}</div>
    <p>เว็บไซต์สาธิตเพื่อการศึกษา<br>สินค้าและราคาเป็นข้อมูลตัวอย่าง</p>
  </div>`;
}
function breadcrumbs(title, middle) {
  return `<nav aria-label="เส้นทางหน้าเว็บ" class="breadcrumb">
    <a href="${url('index')}">หน้าแรก</a>${icon('chevron',15)}
    ${middle ? `<a href="${url('products')}">สินค้าทั้งหมด</a>${icon('chevron',15)}` : ''}
    <span aria-current="page">${title}</span></nav>`;
}
function favoriteButton(p) {
  const isSaved = favorites.has(p.id);
  return `<button class="heart icon-button" data-action="favorite" data-id="${p.id}" aria-pressed="${isSaved}" aria-label="${isSaved?'เลิกถูกใจ':'ถูกใจ'} ${p.name}">${icon('heart',20)}</button>`;
}
function card(p) {
  return `<article class="card">
    <div class="card-image">
      <a href="${productURL(p)}" tabindex="-1"><img width="621" height="621" loading="lazy" src="${imagePath(p.id)}" alt="${p.alt}"></a>
      ${p.tag ? `<span class="tag ${p.tag==='มาใหม่'?'tag-warm':''}">${p.tag}</span>` : ''}
      ${favoriteButton(p)}
    </div>
    <div class="card-body"><div>
      <h3><a href="${productURL(p)}">${p.name}</a></h3>
      <strong class="price">${money(p.price)}</strong>
    </div>
    <button type="button" class="quick-add icon-button" data-action="quick" data-id="${p.id}" aria-label="${p.sizes?'เลือกขนาด':'เพิ่มลงตะกร้า'} ${p.name}">${icon('addbag',21)}</button></div>
  </article>`;
}
const viewAll = () => `<a class="text-link" href="${url('products')}">ดูสินค้าทั้งหมด ${icon('chevron',17)}</a>`;
function section(title, items) {
  return `<section class="collection wrap"><div class="section-head"><h2>${title}</h2>${viewAll()}</div>
    <div class="grid">${items.map(card).join('')}</div></section>`;
}
function shopSpot(id) {
  const p = productById(id);
  return `<a class="spot spot-${id}" href="${productURL(p)}" aria-label="ดู ${p.name} ราคา ${p.price} บาท">${icon('plus',18)}<span>${p.name} · ${money(p.price)}</span></a>`;
}
function homePage() {
  return `<section class="hero">
    <div class="hero-picture">
      <img class="hero-photo" src="${imagePath('craft')}" alt="ผ้าหม้อห้อมสีน้ำเงิน ผ้าทอ ชามไม้สัก และกระติบข้าวไม้ไผ่" fetchpriority="high" width="2172" height="724">
      ${['mohom','scarf','bowl'].map(shopSpot).join('')}
    </div>
    <div class="wrap intro">
      <div class="eyebrow">${motif}<span>งานฝีมือจากชุมชน</span></div>
      <h1>เสน่ห์เมืองแพร่</h1>
      <p>คัดสรรผ้าหม้อห้อม งานไม้สัก และเครื่องจักสาน<br>จากมือช่างท้องถิ่น สู่บ้านของคุณ</p>
      <a class="primary" href="${url('products')}">${icon('bag',21)}เลือกซื้อสินค้า</a>
    </div>
  </section>
  ${section('สินค้าแนะนำ',products.slice(0,4))}
  <section class="story-teaser wrap">
    <img src="${imagePath('dye')}" width="1320" height="880" loading="lazy" alt="มือช่างกำลังบิดผ้าสีน้ำเงินเหนือหม้อย้อม">
    <div>${motif}<h2>จากหม้อย้อมสู่ผืนผ้า</h2>
      <p>เมื่อคลี่ผ้าที่มัดไว้ออก เส้นสีขาวจะค่อย ๆ ปรากฏบนพื้นสีน้ำเงิน แต่ละรอยบอกถึงวิธีพับและน้ำหนักมือของคนมัดผ้า</p>
      <a class="text-link" href="${url('story')}">อ่านเรื่องราวของเรา ${icon('chevron',17)}</a>
    </div>
  </section>`;
}
function emptyState(symbol, title, note, button, target) {
  return `<div class="empty"><span>${icon(symbol,35)}</span><h2>${title}</h2>
    <p>${note}</p><a class="primary" href="${target}">${button}</a></div>`;
}
function matchingProducts(query, list = products) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return list.filter(p => {
    const text = [p.name,p.keywords,categories[p.category].title,p.material,p.description].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}
function catalogue() {
  const category = params.get('category');
  const query = (params.get('q') || '').slice(0,80);
  const activeCategory = Object.hasOwn(categories, category) ? category : '';
  return `<div class="wrap content catalogue">
    ${breadcrumbs('สินค้าทั้งหมด')}
    <div class="catalogue-top"><h1>สินค้าทั้งหมด</h1>
    <label class="input-search">${icon('search',21)}<input id="catalogue-search" type="search" maxlength="80" aria-label="ค้นหาจากชื่อหรือประเภท" placeholder="ค้นหาสินค้า" value="${escapeText(query)}"></label></div>
    <div class="toolbar">
      <div class="filters" aria-label="เลือกหมวดสินค้า" role="group">
        ${Object.entries({'':{title:'ทั้งหมด',icon:'grid'}, ...categories}).map(([key,cat]) =>
        `<button type="button" data-action="filter" data-category="${key}" aria-pressed="${key===activeCategory}">${icon(cat.icon,18)}${cat.title}</button>`).join('')}
      </div>
      <label class="sort">
        <select aria-label="เรียงลำดับสินค้า" id="sorting"><option value="default">เรียงตามแนะนำ</option><option value="low">ราคา ต่ำไปสูง</option><option value="high">ราคา สูงไปต่ำ</option></select>
        ${icon('down',16)}
      </label>
    </div>
    <p class="result-count" aria-live="polite"></p><div id="results"></div>
  </div>`;
}
function filterProducts(updateURL = true) {
  const category = $('.filters [aria-pressed="true"]').dataset.category;
  const search = $('#catalogue-search').value.trim();
  const sorting = $('#sorting').value;
  let list = matchingProducts(search);
  if (category) list = list.filter(p => p.category === category);
  if (sorting === 'low') list.sort((a,b) => a.price-b.price);
  if (sorting === 'high') list.sort((a,b) => b.price-a.price);
  $('.result-count').textContent = `พบ ${list.length} รายการ`;
  $('#results').innerHTML = list.length
    ? `<div class="grid">${list.map(card).join('')}</div>`
    : `<div class="empty"><span>${icon('search',32)}</span><h2>ไม่พบสินค้าที่ค้นหา</h2><p>ลองใช้คำสั้นลง หรือเลือกดูหมวดอื่น</p><button class="secondary" data-action="reset">ล้างตัวกรอง</button></div>`;
  if (updateURL) {
    const query = {};
    if (category) query.category = category;
    if (search) query.q = search;
    if (sorting !== 'default') query.sort = sorting;
    try { history.replaceState(null, '', url('products',query)); } catch { /* เบราว์เซอร์ปิดการแก้ URL */ }
  }
}
function favoritesPage() {
  const list = products.filter(p => favorites.has(p.id));
  return `<div class="wrap content">${breadcrumbs('สินค้าที่ถูกใจ')}
    <div class="section-head"><h1>สินค้าที่ถูกใจ</h1>${list.length?viewAll():''}</div>
    ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` :
    emptyState('heart','ยังไม่มีสินค้าที่ถูกใจ','กดรูปหัวใจบนสินค้าที่ชอบเพื่อเก็บไว้ดูที่นี่','เลือกดูสินค้า',url('products'))}
  </div>`;
}

// รายละเอียดและตะกร้า
function stepper(qty, i = '', name = 'สินค้า') {
  return `<div class="stepper">
    <button data-action="decrease" data-index="${i}" aria-label="ลดจำนวน ${name}" ${qty <= 1 ? 'disabled' : ''}>${icon('minus',16)}</button>
    <output aria-label="จำนวน ${name}">${qty}</output>
    <button data-action="increase" data-index="${i}" aria-label="เพิ่มจำนวน ${name}" ${qty >= MAX_QTY ? 'disabled' : ''}>${icon('plus',16)}</button>
  </div>`;
}
function sizes(p) {
  return p.sizes ? `<fieldset class="sizes"><legend>เลือกขนาด</legend>
    <div class="sizes-row">${p.sizes.map((size,i) => `<label><input type="radio" name="size" value="${size}" ${!i?'checked':''}><span>${size}</span></label>`).join('')}</div>
    <p>${p.dimensions}</p></fieldset>` : '';
}
function productPage() {
  const p = productById(params.get('id') || 'mohom');
  if (!p) return `<div class="wrap content">${emptyState('search','ไม่พบสินค้านี้','กรุณาเลือกสินค้าจากรายการในร้าน','ดูสินค้าทั้งหมด',url('products'))}</div>`;
  currentQty = 1;
  document.title = p.name + ' | แพร่คราฟต์';
  const related = products.filter(x => p.id !== x.id).sort((a,b) =>
    Number(b.category === p.category) - Number(a.category === p.category)).slice(0,4);
  return `<div class="wrap">
    ${breadcrumbs(p.name,true)}
    <div class="product-view">
      <button class="product-image" data-id="${p.id}" data-action="zoom" aria-label="ขยายภาพ ${p.name}">
        <img src="${imagePath(p.id)}" alt="${p.alt}" width="621" height="621"><span>${icon('expand',20)}</span>
      </button>
      <article class="detail">
        <a class="category-name" href="${url('products',{category:p.category})}">${categories[p.category].title}</a>
        <h1>${p.name}</h1><strong class="detail-price">${money(p.price)}</strong>
        <p class="description">${p.description}</p>
        ${sizes(p)}
        <div class="qty-line"><strong>จำนวน</strong>${stepper(currentQty,'',p.name)}</div>
        <div class="buy-row"><button class="primary" data-action="add" data-id="${p.id}">${icon('bag',21)}เพิ่มลงตะกร้า</button>${favoriteButton(p)}</div>
        <p class="shipping-note">${icon('truck',20)}ส่งฟรีเมื่อซื้อครบ 1,000 บาท</p>
        <details><summary>วัสดุและขนาด ${icon('down',18)}</summary><p>${p.material}<br>${p.dimensions}</p></details>
        <details><summary>วิธีดูแลรักษา ${icon('down',18)}</summary><p>${p.care}</p></details>
      </article>
    </div></div>
    ${section('สินค้าที่คุณอาจชอบ',related)}`;
}
function cartLine(line,i) {
  const p = productById(line.id);
  return `<article class="cart-line">
    <a href="${productURL(p)}"><img src="${imagePath(p.id)}" alt="${p.alt}" width="136" height="136"></a>
    <div class="line-data">
      <h2><a href="${productURL(p)}">${p.name}</a></h2>
      <p>${line.size ? 'ขนาด '+line.size+' · ': ''}${money(p.price)} / ชิ้น</p>
      ${stepper(line.qty,i,p.name+' '+line.size)}
    </div>
    <div class="line-end"><strong>${money(p.price*line.qty)}</strong>
      <button class="icon-button" data-action="remove" data-index="${i}" aria-label="ลบ ${p.name} ${line.size} ออกจากตะกร้า">${icon('remove',20)}</button>
    </div></article>`;
}
function orderTotals() {
  return `<dl class="totals">
    <div><dt>ค่าสินค้า (${itemCount()} ชิ้น)</dt><dd>${money(subtotal())}</dd></div>
    <div><dt>ค่าจัดส่ง</dt><dd>${shippingFee() ? money(shippingFee()) : 'ฟรี'}</dd></div>
    <div class="total"><dt>ยอดรวม</dt><dd>${money(subtotal()+shippingFee())}</dd></div></dl>`;
}
function cartPage() {
  const contents = !cart.length ? emptyState('bag','ตะกร้ายังว่างอยู่','ลองเลือกงานฝีมือจากเมืองแพร่สักชิ้น','เลือกซื้อสินค้า',url('products')) :
    `<div class="cart-layout">
      <div class="cart-list">${cart.map(cartLine).join('')}<a class="text-link" href="${url('products')}">เลือกสินค้าเพิ่ม ${icon('chevron',16)}</a></div>
      <aside class="order">
        <h2>สรุปคำสั่งซื้อ</h2>
        <fieldset class="delivery"><legend>วิธีรับสินค้า</legend>
          <label><input type="radio" name="shipping" value="delivery" ${selectedShipping==='delivery'?'checked':''}>จัดส่งถึงบ้าน</label>
          <label><input type="radio" name="shipping" value="pickup" ${selectedShipping==='pickup'?'checked':''}>รับที่ร้านในเมืองแพร่</label>
        </fieldset>
        <p class="fee-hint">${selectedShipping==='pickup'?'รับที่ร้านโดยไม่มีค่าใช้จ่าย':shippingFee()?'ซื้อเพิ่มอีก '+money(1000-subtotal())+' เพื่อรับสิทธิ์ส่งฟรี':'ได้รับสิทธิ์จัดส่งฟรีแล้ว'}</p>
        ${orderTotals()}
        <button class="primary wide" data-action="checkout">ตรวจสอบคำสั่งซื้อ</button>
        <p class="small">สั่งซื้อจำลอง ไม่มีการชำระเงินหรือจัดส่งจริง</p>
      </aside>
    </div>`;
  return `<div class="wrap content cart">${breadcrumbs('ตะกร้าสินค้า')}<h1>ตะกร้าสินค้า</h1>${contents}</div>`;
}
function storyPage() {
  const stories = [
    ['textile','scarf','สีน้ำเงินบนผืนผ้า','มองหาเส้นด้ายสีขาวที่เดินไปตามขอบคอเสื้อหม้อห้อม หรือจังหวะของลายทอสีขาวบนผ้าพันคอ สองวิธีที่ทำให้สีน้ำเงินเข้มดูมีมิติขึ้น'],
    ['teak','bowl','ลายวงของไม้สัก','เมื่อช่างกลึงไม้ให้เป็นชามขอบมน แนวเสี้ยนไม้จะปรากฏเป็นเส้นโค้งไล่สีจากน้ำผึ้งไปจนถึงน้ำตาลเข้ม'],
    ['bamboo','handbag','ทีละเส้นตอก','เส้นตอกบาง ๆ สอดขัดกันเป็นลายทแยง จากแผ่นสานเรียบตรงฐาน ค่อย ๆ โค้งขึ้นเป็นตัวกระเป๋าที่จับถือได้ถนัดมือ']
  ];
  return `<article class="wrap content story">
    ${breadcrumbs('เรื่องราวของเรา')}
    <div class="story-lead">
      <div>${motif}<h1>เรื่องราวของเรา</h1>
        <p>แพร่คราฟต์รวบรวมของใช้ที่บอกเล่าเรื่องเมืองแพร่ผ่านเนื้อผ้า ลายไม้ และเส้นตอก เราเลือกชิ้นงานที่หยิบใช้ได้ทุกวัน ตั้งแต่เสื้อที่ใส่ออกไปทำงาน จนถึงชามบนโต๊ะอาหาร</p>
        <p>ลองมองใกล้ ๆ จะเห็นรายละเอียดที่ต่างกันไปในแต่ละชิ้น ทั้งระยะห่างของฝีเข็มและแนวเส้นใยที่สานเข้าหากัน</p>
      </div>
      <img width="1320" height="880" src="${imagePath('dye')}" alt="ช่างย้อมผ้าบิดผ้าฝ้ายสีน้ำเงินเข้มเหนือหม้อย้อม">
    </div>
    <div class="story-grid">
      ${stories.map(([key,id,title,copy])=>`<section><img loading="lazy" src="${imagePath(id)}" alt="${productById(id).alt}" width="621" height="621"><h2>${title}</h2><p>${copy}</p><a class="text-link" href="${url('products',{category:key})}">ดู${categories[key].title} ${icon('chevron',16)}</a></section>`).join('')}
    </div>
    <p class="demo-note">แพร่คราฟต์เป็นร้านสมมติสำหรับโครงงานออกแบบเว็บไซต์ ภาพสร้างด้วย AI ข้อมูลสินค้า ราคา และบริการจัดส่งเป็นตัวอย่างสำหรับทดลองใช้งาน</p>
  </article>`;
}

// การแจ้งสถานะและหน้าต่างโต้ตอบ
function closeModal() { if (modal.open) modal.close(); modal.innerHTML=''; }
function openModal(title, content, kind='') {
  modal.className = kind;
  modal.innerHTML = `<div class="dialog-inner"><div class="dialog-head"><h2 id="modal-title">${title}</h2>
    <button class="icon-button" data-action="close" aria-label="ปิดหน้าต่าง">${icon('close')}</button></div>${content}</div>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop=0;
  ($('[autofocus]',modal)||$('#modal-title + button')).focus({preventScroll:true});
}
function hideToast() { notification.classList.remove('visible'); notification.innerHTML=''; }
function announce(message, cartLink = false) {
  clearTimeout(toastTimer);
  const link = cartLink ? `<a href="${url('cart')}">ดูตะกร้า</a>` : '';
  notification.innerHTML=`${icon('check',19)}<span>${message}${storageOK?'':' (เก็บชั่วคราวในหน้านี้)'}</span>${link}`;
  notification.classList.add('visible');
  toastTimer = setTimeout(hideToast,4200);
}
function changeFavorite(p) {
  const removing = favorites.has(p.id);
  if (removing) favorites.delete(p.id); else favorites.add(p.id);
  saveState();
  if (current === 'favorites') main.innerHTML = favoritesPage();
  else $$('.heart[data-id="'+p.id+'"]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(!removing));
    btn.setAttribute('aria-label',(removing?'ถูกใจ ':'เลิกถูกใจ ')+p.name);
  });
  announce(removing?'นำออกจากสินค้าที่ถูกใจแล้ว':'เก็บไว้ในสินค้าที่ถูกใจแล้ว');
}
function addItem(p, size, qty) {
  const line = cart.find(x=>x.id===p.id && x.size===size);
  if ((line?.qty || 0)+qty > MAX_QTY) { announce('เพิ่มได้สูงสุด 99 ชิ้นต่อแบบ'); return; }
  if (line) line.qty += qty;
  else cart.push({id:p.id,size,qty});
  saveState();
  announce(`เพิ่มลงตะกร้าแล้ว ${qty} ชิ้น`,true);
}
function quickAdd(p) {
  if (!p.sizes) return addItem(p,'',1);
  openModal('เลือกขนาดสินค้า',`<div class="preview-item"><img src="${imagePath(p.id)}" width="86" height="86" alt="${p.alt}">
    <div><strong>${p.name}</strong><p>${money(p.price)}</p></div></div>
    ${sizes(p)}<button class="primary wide" data-id="${p.id}" data-action="quick-confirm">${icon('bag',20)}เพิ่มลงตะกร้า</button>`);
}
function updateSearchDialog() {
  const query = $('#site-search').value.trim();
  const list = matchingProducts(query);
  $('#search-list').innerHTML = `<p>${query?'ผลการค้นหา '+list.length+' รายการ':'สินค้าแนะนำ'}</p>
    ${(query?list:list.slice(0,4)).map(p=>`<a class="search-item" href="${productURL(p)}"><img width="55" height="55" src="${imagePath(p.id)}" alt=""><span>${p.name}</span><strong>${money(p.price)}</strong></a>`).join('')}
    ${list.length?'':'<p>ไม่พบสินค้า ลองค้นหา “ผ้า” หรือ “ไม้สัก”</p>'}`;
}
function searchDialog() {
  openModal('ค้นหาสินค้า',`<form id="search-form" class="input-search">${icon('search',21)}<input type="search" aria-label="พิมพ์ชื่อสินค้า" id="site-search" placeholder="ค้นหาเสื้อหม้อห้อม ชามไม้สัก..." maxlength="80" autofocus></form>
    <div id="search-list" aria-live="polite"></div><button type="submit" form="search-form" class="secondary wide">ดูผลการค้นหาทั้งหมด</button>`,'search-modal');
  updateSearchDialog();
  $('#site-search').addEventListener('input', updateSearchDialog);
  $('#search-form').addEventListener('submit',e=>{
    e.preventDefault();
    const q = $('#site-search').value.trim();
    closeModal();
    location.href=url('products',q?{q}:{});
  });
}
function checkout() {
  if (!cart.length) return;
  openModal('ตรวจสอบคำสั่งซื้อ',`<div class="confirmation">${cart.map(line=>{
    const p = productById(line.id);
    return `<div><span>${p.name} ${line.size} × ${line.qty}</span><strong>${money(p.price*line.qty)}</strong></div>`;
  }).join('')}</div>
  <p>${selectedShipping==='delivery'?'จัดส่งถึงบ้าน':'รับที่ร้านในเมืองแพร่'}</p>
  ${orderTotals()}<p class="small">เมื่อยืนยัน ระบบจะล้างตะกร้าจำลอง ไม่มีการเรียกเก็บเงินหรือส่งข้อมูลให้ร้านค้า</p>
  <button class="primary wide" data-action="confirm">ยืนยันการสั่งซื้อจำลอง</button>
  <button class="subtle wide" data-action="close">กลับไปแก้ไขตะกร้า</button>`);
}
function completeOrder() {
  const count = itemCount(), sum = subtotal()+shippingFee();
  if (!count) return closeModal();
  cart = [];
  selectedShipping='delivery';
  saveState();
  main.innerHTML = cartPage();
  openModal('สั่งซื้อจำลองสำเร็จ',`<div class="success"><span>${icon('check',32)}</span>
    <h3>ขอบคุณที่แวะมาเยือนแพร่คราฟต์</h3><p>สินค้า ${count} ชิ้น ยอดรวม ${money(sum)}</p>
    <p class="small">การทดลองสิ้นสุดแล้ว ไม่มีการชำระเงินหรือจัดส่งจริง</p>
    <a class="primary wide" href="${url('index')}">กลับหน้าแรก</a></div>`);
}
function updateQty(btn, delta) {
  const index = btn.dataset.index;
  if (index === '') {
    currentQty = Math.min(MAX_QTY,Math.max(1,currentQty+delta));
    const control = btn.closest('.stepper');
    $('output',control).textContent = currentQty;
    $('[data-action="decrease"]',control).disabled = currentQty <= 1;
    $('[data-action="increase"]',control).disabled = currentQty >= MAX_QTY;
  } else if (cart[index]) {
    cart[index].qty=Math.min(MAX_QTY,Math.max(1,cart[index].qty+delta));
    saveState();
    main.innerHTML=cartPage();
    const next = $('.cart-line [data-action="'+btn.dataset.action+'"][data-index="'+index+'"]');
    next?.focus({preventScroll:true});
  }
}
function categoriesOpen(open) {
  $('#category-menu').hidden=!open;
  $('[data-action="categories"]').setAttribute('aria-expanded', String(open));
}
function showMenu() {
  openModal('เมนู',`<nav class="menu-list"><a href="${url('index')}">หน้าแรก</a>
    <a href="${url('products')}">สินค้าทั้งหมด</a>${categoryMenu()}
    <a href="${url('favorites')}">สินค้าที่ถูกใจ</a>
    <a href="${url('story')}">เรื่องราวของเรา</a></nav>`,'nav-modal');
}

// จัดการปุ่มจากทุกหน้าด้วย event delegation
document.addEventListener('click', event => {
  const anchor = event.target.closest('a');
  if (anchor?.classList.contains('skip')) { event.preventDefault(); main.focus(); return; }
  if (anchor && modal.open) modal.close();
  if (anchor && offline && anchor.hash===location.hash) window.scrollTo(0,0);
  if (!event.target.closest('.category-nav') || anchor) categoriesOpen(false);
  if (event.target===modal) { closeModal(); return; }
  const btn = event.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  const p = productById(btn.dataset.id);
  switch (btn.dataset.action) {
    case 'categories': categoriesOpen($('#category-menu').hidden); break;
    case 'menu': showMenu(); break;
    case 'close': closeModal(); break;
    case 'search': searchDialog(); break;
    case 'favorite': changeFavorite(p); break;
    case 'quick': quickAdd(p); break;
    case 'quick-confirm': {
      const size = $('[name="size"]:checked',modal).value;
      closeModal(); addItem(p,size,1); break;
    }
    case 'add': addItem(p,$('[name="size"]:checked',main)?.value||'',currentQty); break;
    case 'increase': updateQty(btn,1); break;
    case 'decrease': updateQty(btn,-1); break;
    case 'remove': cart.splice(Number(btn.dataset.index),1); saveState(); main.innerHTML=cartPage(); announce('ลบสินค้าออกจากตะกร้าแล้ว'); break;
    case 'zoom': openModal(p.name,`<img class="zoom-img" alt="${p.alt}" src="${imagePath(p.id)}">`,'zoom-modal'); break;
    case 'checkout': checkout(); break;
    case 'confirm': completeOrder(); break;
    case 'filter':
    case 'reset': {
      const category = btn.dataset.category || '';
      if (btn.dataset.action==='reset') { $('#catalogue-search').value=''; $('#sorting').value='default'; }
      $$('.filters button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category===category)));
      filterProducts();
      break;
    }
  }
});
document.addEventListener('change',event => {
  if (event.target.name==='shipping') {
    selectedShipping=event.target.value;
    main.innerHTML=cartPage();
    $('[name="shipping"]:checked').focus({preventScroll:true});
  }
  if (event.target.id==='sorting') filterProducts();
});
document.addEventListener('input',event => {
  if (event.target.id==='catalogue-search') filterProducts();
});
document.addEventListener('keydown',event => {
  if (event.key==='Escape' && !$('#category-menu').hidden) {
    categoriesOpen(false);
    $('[data-action="categories"]').focus();
  }
});
document.addEventListener('focusin',event=>{
  if (!event.target.closest('.category-nav')) categoriesOpen(false);
});
function render() {
  getLocation();
  closeModal();
  hideToast();
  buildFrame();
  document.title = pageNames[current]+' | แพร่คราฟต์';
  const views = { index:homePage, products:catalogue, product:productPage, cart:cartPage, favorites:favoritesPage, story:storyPage };
  main.innerHTML = views[current]();
  if (current==='products') {
    const sort = params.get('sort');
    if (['low','high'].includes(sort)) $('#sorting').value = sort;
    filterProducts(false);
  }
}
if (offline) window.addEventListener('hashchange',()=>{render(); window.scrollTo(0,0); main.focus({preventScroll:true});});
function syncFromStorage() {
  if (!storageOK) return;
  cart = readCart();
  favorites = readFavorites();
  render();
}
window.addEventListener('pageshow',event=>{ if (event.persisted) syncFromStorage(); });
window.addEventListener('storage',event=>{ if (event.key?.startsWith('phrae-craft.')) syncFromStorage(); });
render();
