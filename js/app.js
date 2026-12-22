const $ = (s, r = document) => r.querySelector(s);
const rub = n => n.toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
const find = id => PRODUCTS.find(p => p.id === id);

/* Рисунки курток: спереди и сзади */
const ART = {
  // длинный дождевик с капюшоном
  long: (c, back) => `<path d="M150 104 104 130 66 256l36 14 28-66-20 160h180l-20-160 28 66 36-14-38-126-46-26z" fill="${c}"/><path d="M130 204q8-26 6-48M270 204q-8-26-6-48" stroke="#0004" stroke-width="3" fill="none"/><path d="M148 112q-10-78 52-80 62 2 52 80-52 30-104 0z" fill="${c}"/>` + (back
    ? `<path d="M148 112q-10-78 52-80 62 2 52 80-52 30-104 0z" fill="#0002"/><path d="M200 32v92" stroke="#0004" stroke-width="3"/><path d="M122 178q78 26 156 0" stroke="#0004" stroke-width="3" fill="none"/><path d="M200 300v64" stroke="#0005" stroke-width="4"/>`
    : `<path d="M166 108q-8-52 34-54 42 2 34 54-34 22-68 0z" fill="#0007"/><path d="M200 122v242" stroke="#0004" stroke-width="3"/><path d="m134 262 44 8v14l-44-8zM266 262l-44 8v14l44-8z" fill="#0003"/><path d="M182 118v40M218 118v40" stroke="#fff" stroke-width="4" stroke-linecap="round"/><g fill="#fff"><circle cx="210" cy="180" r="5"/><circle cx="210" cy="222" r="5"/><circle cx="210" cy="264" r="5"/><circle cx="210" cy="306" r="5"/></g>`),
  // короткая куртка со стойкой и молнией
  short: (c, back) => `<path d="M150 98q-46 6-62 40L50 280l44 14 28-84v96h156v-96l28 84 44-14-38-142q-16-34-62-40z" fill="${c}"/><path d="M154 74q46-16 92 0l6 32q-52 24-104 0z" fill="${c}"/><path d="M154 74q46-16 92 0l6 32q-52 24-104 0z" fill="#0003"/><path d="M122 290h156v26H122zM48 274l48 16-6 18-48-16zM352 274l-48 16 6 18 48-16z" fill="#0b0c0e"/>` + (back
    ? `<path d="M100 150q100 44 200 0" stroke="#fff" stroke-width="10" fill="none"/>`
    : `<path d="M96 160 200 188l104-28-6-22-98 26-98-26z" fill="#fff"/><path d="M200 72v244" stroke="#0b0c0e" stroke-width="5"/><rect x="195" y="112" width="10" height="22" rx="5" fill="#fff"/><path d="m140 226 18 40M260 226l-18 40" stroke="#0b0c0e" stroke-width="5" stroke-linecap="round"/>`)
};
const picture = (p, back) => {
  const photo = back ? p.photoBack : p.photo;
  return photo ? `<img src="${photo}" alt="${p.name}">`
    : `<svg viewBox="0 0 400 400" role="img" aria-label="${p.name}${back ? ", сзади" : ""}">${ART[p.art](p.color, back)}</svg>`;
};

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
  document.body.insertAdjacentHTML("afterbegin", `<header><a class="logo" href="index.html">${SHOP.name}</a><nav><a href="index.html#catalog">Каталог</a><a href="checkout.html">Корзина <b id="badge" hidden></b></a></nav></header>`);
  document.body.insertAdjacentHTML("beforeend", `<footer><span>${SHOP.name}</span><span>Куртки для мокрой погоды</span></footer>`);
  badge();
}

function home() {
  const cats = ["Все", ...new Set(PRODUCTS.map(p => p.cat))];
  $("#filters").hidden = cats.length < 3; // один раздел — фильтр не нужен
  const draw = cat => {
    $("#filters").innerHTML = cats.map(c => `<button class="btn small" aria-pressed="${c === cat}">${c}</button>`).join("");
    $("#grid").innerHTML = PRODUCTS.filter(p => cat === "Все" || p.cat === cat).map(p => `<a class="card" style="--tint:${p.bg}" href="product.html?id=${p.id}"><div class="pic">${picture(p)}</div><div><h3>${p.name}</h3><span>${rub(p.price)}</span></div></a>`).join("");
  };
  $("#filters").onclick = e => { if (e.target.matches("button")) draw(e.target.textContent); };
  draw("Все");

  const skies = PRODUCTS.flatMap(p => (p.weather || []).map(w => [w, p]));
  const advise = i => {
    const p = skies[i][1];
    $("#skies").innerHTML = skies.map(([w], j) => `<button class="sky" aria-pressed="${i === j}" data-i="${j}">${w}</button>`).join("");
    $("#advice").innerHTML = `<div class="pic">${picture(p)}</div><p>${p.name}, ${rub(p.price)}</p><a class="btn" href="product.html?id=${p.id}">Посмотреть</a>`;
  };
  $("#skies").onclick = e => { const b = e.target.closest("button"); if (!b) return; advise(+b.dataset.i); $(`[data-i="${b.dataset.i}"]`).focus(); };
  if (skies.length) advise(0); else $(".forecast").hidden = true;
}

function product() {
  const p = find(new URLSearchParams(location.search).get("id")) || PRODUCTS[0];
  document.title = `${p.name} — ${SHOP.name}`;
  let size = p.sizes[0], n = SHOP.months.at(-1);
  let back = false;
  $("main").innerHTML = `<a class="back" href="index.html#catalog">← Все куртки</a><div class="product" style="--tint:${p.bg}">
    <div class="stage"><div class="pic" id="view"></div><div class="row" id="sides"></div></div>
    <div><h1>${p.name}</h1><p class="about">${p.text}</p><div class="h3">Размер</div><div class="row" id="sizes"></div><section class="buy" aria-label="Покупка"></section>
    <details open><summary>Характеристики</summary><dl>${Object.entries(p.specs).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></details></div></div>`;
  const draw = () => {
    const s = split(p.price, n);
    $("#view").innerHTML = picture(p, back);
    $("#sides").innerHTML = p.photo && !p.photoBack ? "" : ["Спереди", "Сзади"].map((t, i) => `<button class="btn small" aria-pressed="${back === !!i}" data-side="${i}">${t}</button>`).join("");
    $("#sizes").innerHTML = p.sizes.map(x => `<button class="btn small" aria-pressed="${x === size}" data-size="${x}">${x}</button>`).join("");
    $(".buy").innerHTML = `<div class="price">${rub(p.price)}</div>
      <div class="split"><div><b>${rub(s.first)} сегодня</b><br><span>и ещё ${n - 1} × ${rub(s.part)}, без переплаты</span></div><div class="row">${SHOP.months.map(m => `<button class="round" aria-label="${m} платежей" aria-pressed="${m === n}" data-n="${m}">${m}</button>`).join("")}</div></div>
      <div class="bar" style="--n:${n}">${"<i></i>".repeat(n)}</div><div class="legend"><span>Сегодня</span><span>Дальше раз в месяц</span></div>
      <div class="actions"><button class="btn ghost" id="now">Купить сейчас</button><button class="btn main" id="add">В корзину</button></div>`;
  };
  $("main").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.side) { back = b.dataset.side === "1"; draw(); }
    else if (b.dataset.size) { size = b.dataset.size; draw(); }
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
    $("#items").innerHTML = c.map((x, i) => { const p = find(x.id); return `<li><div class="thumb">${picture(p)}</div><div><b>${p.name}</b><br><span>Размер ${x.size}</span><div class="qty"><button class="round" data-i="${i}" data-d="-1" aria-label="Убрать одну штуку">−</button>${x.qty}<button class="round" data-i="${i}" data-d="1" aria-label="Добавить ещё одну">+</button></div></div><b>${rub(p.price * x.qty)}</b></li>`; }).join("");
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
