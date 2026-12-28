const $ = s => document.querySelector(s);
const money = n => "₹" + n.toLocaleString("en-IN");
let products = [], category = "All", user = null;
let cart = JSON.parse(localStorage.getItem("cart") || "{}"); // {productId: qty}

async function api(url, data) {
  const res = await fetch(url, data && {method: "POST",
    headers: {"Content-Type": "application/json"}, body: JSON.stringify(data)});
  const out = await res.json();
  if (!res.ok) throw new Error(out.error);
  return out;
}
function toast(msg) {
  // show inside the open dialog so it isn't hidden behind it
  (document.querySelector("dialog[open]") || document.body).append($("#toast"));
  $("#toast").textContent = msg;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $("#toast").textContent = "", 2500);
}

function renderProducts() {
  const q = $("#search").value.toLowerCase();
  const cats = ["All", ...new Set(products.map(p => p.category))];
  $("#cats").innerHTML = cats.map(c =>
    `<button data-cat="${c}" class="${c === category ? "on" : ""}">${c}</button>`).join("");
  const list = products.filter(p =>
    (category === "All" || p.category === category) && p.name.toLowerCase().includes(q));
  $("#grid").innerHTML = list.map(p => `<article>
    <img class="icon" src="/static/images/${p.id}.png" alt="${p.name}"><h3>${p.name}</h3>
    <span>${money(p.price)}</span><small>${p.stock} in stock</small>
    <button data-add="${p.id}" ${p.stock ? "" : "disabled"}>${p.stock ? "Add to cart" : "Sold out"}</button>
  </article>`).join("") || "<p>No products match. Try another search.</p>";
}

function renderCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  let total = 0, count = 0;
  $("#lines").innerHTML = Object.entries(cart).map(([id, qty]) => {
    const p = products.find(x => x.id == id);
    if (!p) return "";
    total += p.price * qty; count += qty;
    return `<div class="line"><span><img src="/static/images/${p.id}.png" alt="" width="32" height="32"> ${p.name}</span>
      <span><button data-dec="${id}" aria-label="Remove one">−</button> ${qty}
      <button data-add="${id}" aria-label="Add one">+</button></span></div>`;
  }).join("") || "<p>Your cart is empty. Add something from the shop.</p>";
  $("#total").textContent = money(total);
  $("#count").textContent = count;
}

async function load() {
  products = await api("/api/products");
  user = (await api("/api/me")).email;
  $("#accountBtn").textContent = user ? "My orders" : "Log in";
  renderProducts(); renderCart();
}

async function showAccount() {
  $("#authForm").hidden = !!user;
  $("#profile").hidden = !user;
  if (user) {
    const orders = await api("/api/orders");
    $("#orders").innerHTML = orders.map(o =>
      `<p>Order #${o.id}: ${money(o.total)}<br><small>${o.created} UTC</small></p>`).join("")
      || "<p>No orders yet.</p>";
  }
  if (!$("#accountBox").open) $("#accountBox").showModal();
}

document.addEventListener("click", async e => {
  const b = e.target.closest("button");
  if (!b) return;
  const {add, dec, cat, auth} = b.dataset;
  try {
    if (add) {
      const p = products.find(x => x.id == add);
      if ((cart[add] || 0) >= p.stock) return toast("No more stock available.");
      cart[add] = (cart[add] || 0) + 1; renderCart(); toast("Added to cart");
    } else if (dec) {
      if (--cart[dec] < 1) delete cart[dec];
      renderCart();
    } else if (cat) { category = cat; renderProducts(); }
    else if (b.id === "cartBtn") $("#cartBox").showModal();
    else if (b.id === "accountBtn") await showAccount();
    else if (auth) {
      await api("/api/" + auth, {email: $("#email").value, password: $("#password").value});
      $("#password").value = "";
      await load(); $("#accountBox").close(); toast("Logged in");
    } else if (b.id === "logout") {
      await api("/api/logout", {});
      await load(); $("#accountBox").close(); toast("Logged out");
    } else if (b.id === "order") {
      if (!user) { $("#cartBox").close(); return showAccount(); }
      const items = Object.entries(cart).map(([id, qty]) => ({id: +id, qty}));
      const r = await api("/api/orders", {address: $("#address").value, items});
      cart = {}; await load(); $("#cartBox").close(); toast(`Order #${r.order_id} placed`);
    }
  } catch (err) { toast(err.message); }
});
$("#search").addEventListener("input", renderProducts);
load().catch(() => toast("Could not load the shop. Is the server running?"));
