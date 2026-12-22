const $ = (s, r = document) => r.querySelector(s);
const rub = n => n.toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
const find = id => PRODUCTS.find(p => p.id === id);

/* Рисунки товаров */
const ART = {
  coat: c => `<path d="M160 92q40-44 80 0l46 34 34 110-38 12-18-52 14 134H122l14-134-18 52-38-12 34-110z" fill="${c}"/><path d="M160 92q40-44 80 0-8 42-40 46-32-4-40-46z" fill="#0003"/><path d="M200 138v192" stroke="#0004" stroke-width="4"/><path d="M144 244h36m40 0h36" stroke="#0004" stroke-width="8" stroke-linecap="round"/><g fill="#fff"><circle cx="211" cy="170" r="5"/><circle cx="211" cy="214" r="5"/><circle cx="211" cy="284" r="5"/></g>`,
  boots: c => { const b = `<path d="M0 0h70v138q56 8 58 48H0z" fill="${c}"/><path d="M0 0h70v24H0z" fill="#fff5"/><path d="M-4 184h136v18H-4z" fill="#0006"/>`; return `<g transform="translate(74 94)">${b}</g><g transform="translate(200 116)">${b}</g>`; },
  umbrella: c => `<path d="M200 84v210q0 34 30 34t30-30" fill="none" stroke="#6b4a32" stroke-width="10" stroke-linecap="round"/><path d="M60 208Q74 88 200 82q126 6 140 126-24-24-47 0-23-24-46 0-23-24-47 0-24-24-47 0-23-24-46 0-23-24-47 0z" fill="${c}"/><path d="M200 82q-46 40-47 126 23-24 47 0 24-24 47 0-1-86-47-126z" fill="#fff3"/>`,
  hat: c => `<path d="M126 206q6-92 74-92t74 92z" fill="${c}"/><path d="M126 202h148l54 58q-128 44-256 0z" fill="${c}"/><path d="M126 202h148l54 58q-128 44-256 0z" fill="#0002"/><path d="M126 200h148" stroke="#fff8" stroke-width="8"/>`,
  bag: c => `<path d="M160 104q0-40 40-40t40 40" fill="none" stroke="#0006" stroke-width="10"/><rect x="112" y="96" width="176" height="236" rx="34" fill="${c}"/><rect x="104" y="92" width="192" height="50" rx="20" fill="${c}"/><rect x="104" y="92" width="192" height="50" rx="20" fill="#fff3"/><rect x="136" y="222" width="128" height="84" rx="18" fill="#0003"/><path d="M200 100v88" stroke="#0005" stroke-width="12"/><rect x="184" y="168" width="32" height="26" rx="6" fill="#fff"/>`
};
const picture = p => p.photo
  ? `<img src="${p.photo}" alt="${p.name}">`
  : `<svg viewBox="0 0 400 400" role="img" aria-label="${p.name}"><rect width="400" height="400" fill="${p.bg}"/><ellipse cx="200" cy="338" rx="130" ry="14" fill="#0001"/>${ART[p.art](p.color)}</svg>`;

/* Корзина хранится в браузере покупателя */
const readCart = () => { try { return JSON.parse(localStorage.getItem("cart")) || []; } catch { return []; } };
function saveCart(c) { try { localStorage.setItem("cart", JSON.stringify(c)); } catch {} badge(); }
function addToCart(id, size) {
  const c = readCart(), row = c.find(x => x.id === id && x.size === size);
  row ? row.qty++ : c.push({ id, size, qty: 1 });
  saveCart(c);
}
const cartRows = () => readCart().filter(x => find(x.id));
const total = () => cartRows().reduce((s, x) => s + find(x.id).price * x.qty, 0);
const badge = () => { const n = cartRows().reduce((s, x) => s + x.qty, 0); $("#badge").textContent = n; $("#badge").hidden = !n; };

/* Равные части в рублях; остаток от деления входит в первый платёж */
function split(sum, n) { const part = Math.floor(sum / n); return { part, first: sum - part * (n - 1) }; }

function header() {
  document.body.insertAdjacentHTML("afterbegin", `<header><a class="logo" href="index.html">${SHOP.name}</a><nav><a href="index.html#catalog">Каталог</a><a class="btn small dark" href="checkout.html">Корзина <b id="badge" hidden></b></a></nav></header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer><span>${SHOP.name}</span><span>Вещи для мокрой погоды</span></footer>`);
  badge();
}

function home() {
  $("#hero-art").innerHTML = picture(PRODUCTS[0]);
  const cats = ["Все", ...new Set(PRODUCTS.map(p => p.cat))];
  const draw = cat => {
    $("#filters").innerHTML = cats.map(c => `<button class="btn small ${c === cat ? "dark" : "soft"}" aria-pressed="${c === cat}">${c}</button>`).join("");
    $("#grid").innerHTML = PRODUCTS.filter(p => cat === "Все" || p.cat === cat).map(p => `<a class="card" href="product.html?id=${p.id}"><div class="pic">${picture(p)}</div><h3>${p.name}</h3><p><b>${rub(p.price)}</b></p></a>`).join("");
  };
  $("#filters").onclick = e => { if (e.target.matches("button")) draw(e.target.textContent); };
  draw("Все");
}

function product() {
  const p = find(new URLSearchParams(location.search).get("id")) || PRODUCTS[0];
  document.title = `${p.name} — ${SHOP.name}`;
  let size = p.sizes[0], n = SHOP.months.at(-1);
  $("main").innerHTML = `<a class="back" href="index.html#catalog">← В каталог</a><div class="product"><div class="pic">${picture(p)}</div><div><h1>${p.name}</h1><p>${p.text}</p><h2>Размер</h2><div class="row" id="sizes"></div><section class="buy" aria-label="Покупка"></section><dl>${Object.entries(p.specs).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></div></div>`;
  const draw = () => {
    const s = split(p.price, n);
    $("#sizes").innerHTML = p.sizes.map(x => `<button class="btn small ${x === size ? "dark" : "soft"}" aria-pressed="${x === size}" data-size="${x}">${x}</button>`).join("");
    $(".buy").innerHTML = `<div class="price">${rub(p.price)}</div>
      <div class="split"><div><b>${rub(s.first)} сегодня</b><br><span>и ещё ${n - 1} × ${rub(s.part)}, без переплаты</span></div><div class="row">${SHOP.months.map(m => `<button class="round" aria-label="${m} платежей" aria-pressed="${m === n}" data-n="${m}">${m}</button>`).join("")}</div></div>
      <div class="bar"><i></i><i></i></div><div class="legend"><span>Сегодня</span><span>Дальше раз в месяц</span></div>
      <div class="actions"><button class="btn ghost" id="now">Купить сейчас</button><button class="btn main" id="add">В корзину</button></div>`;
  };
  $("main").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.size) { size = b.dataset.size; draw(); }
    else if (b.dataset.n) { n = +b.dataset.n; draw(); }
    else if (b.id === "now") { addToCart(p.id, size); location.href = "checkout.html?split=" + n; }
    else if (b.id === "add") { addToCart(p.id, size); b.textContent = "Добавлено"; setTimeout(() => b.textContent = "В корзину", 1400); }
  };
  draw();
}

function checkout() {
  const asked = +new URLSearchParams(location.search).get("split");
  const n = SHOP.months.includes(asked) ? asked : 4;
  const sums = () => {
    const t = total(), way = $("[name=pay]:checked").value, s = split(t, n);
    $("#sum").textContent = rub(t);
    $("#today").textContent = way === "split" ? `Сегодня ${rub(s.first)}, затем ${n - 1} × ${rub(s.part)}` : "";
  };
  const draw = () => {
    const c = cartRows();
    $("#empty").hidden = c.length > 0; $("#order").hidden = !c.length;
    $("#items").innerHTML = c.map((x, i) => { const p = find(x.id); return `<li><div class="thumb">${picture(p)}</div><div><b>${p.name}</b><br><span>${x.size}</span></div><div class="qty"><button class="round" data-i="${i}" data-d="-1" aria-label="Убрать одну штуку">−</button>${x.qty}<button class="round" data-i="${i}" data-d="1" aria-label="Добавить ещё одну">+</button></div><b>${rub(p.price * x.qty)}</b></li>`; }).join("");
    sums();
  };
  $("#split-label").textContent = `Частями, ${n} платежей`;
  if (asked) $("[value=split]").checked = true;
  $("#items").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const c = cartRows(), i = +b.dataset.i; c[i].qty += +b.dataset.d;
    if (c[i].qty < 1) c.splice(i, 1);
    saveCart(c); draw();
  };
  $("#pay").onchange = sums;
  $("#order").onsubmit = e => {
    e.preventDefault();
    // Здесь подключается платёжный сервис: создайте платёж на своём сервере
    // и отправьте покупателя на страницу оплаты. Данные карты на сайте не собираются.
    $("#done").showModal();
  };
  draw();
}

header();
({ home, product, checkout })[document.body.dataset.page]();
