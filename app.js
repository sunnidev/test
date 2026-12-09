const products = [
  { id: "sienna-shoulder", name: "The Sienna Shoulder", category: "Shoulder Bags", price: 8490, image: "photo-1584917865442-de89df76afd3", description: "An easy, polished silhouette for days that ask a little more of you.", material: "Textured faux leather; fabric lining", color: "Warm caramel", stock: 8, newest: 3, popularity: 91, badge: "BEST LOVED" },
  { id: "everyday-tote", name: "The Everyday Tote", category: "Tote Bags", price: 10990, image: "photo-1544816155-12df9643f363", description: "Room for the little things and the whole day in between.", material: "Soft-grain faux leather; cotton lining", color: "Oat beige", stock: 6, newest: 2, popularity: 86, badge: "EVERYDAY" },
  { id: "mira-crossbody", name: "The Mira Crossbody", category: "Crossbody Bags", price: 7290, image: "photo-1566150905458-1bf1fc113f0d", description: "Hands-free, plans-ready, and lovely from every angle.", material: "Smooth faux leather; adjustable strap", color: "Classic black", stock: 11, newest: 5, popularity: 78, badge: "NEW" },
  { id: "noor-mini", name: "The Noor Mini", category: "Mini Bags", price: 5990, image: "photo-1591561954557-26941169b49e", description: "A little statement piece for plans that turn into stories.", material: "Structured faux leather; magnetic closure", color: "Soft ivory", stock: 5, newest: 6, popularity: 74, badge: "NEW" },
  { id: "elara-evening", name: "The Elara Evening", category: "Party & Evening Bags", price: 6790, image: "photo-1584917865442-de89df76afd3", description: "A refined finishing touch for evenings worth remembering.", material: "Satin-finish faux leather; detachable chain", color: "Champagne gold", stock: 4, newest: 1, popularity: 70, badge: "AFTER HOURS" },
  { id: "lina-handbag", name: "The Lina Handbag", category: "Handbags", price: 9490, image: "photo-1590874103328-eac38a683ce7", description: "A graceful top-handle shape with just the right amount of room.", material: "Pebbled faux leather; protective feet", color: "Mocha", stock: 7, newest: 4, popularity: 81, badge: "AM SHA ICON" },
  { id: "dune-everyday", name: "The Dune Daily", category: "Everyday Bags", price: 7890, image: "photo-1591561954557-26941169b49e", description: "An unfussy favourite that feels right, every single day.", material: "Textured faux leather; zip pocket inside", color: "Sandstone", stock: 9, newest: 7, popularity: 68, badge: "EVERYDAY" },
  { id: "cleo-shoulder", name: "The Cleo Shoulder", category: "Shoulder Bags", price: 8990, image: "photo-1584917865442-de89df76afd3", description: "A softly sculpted shoulder bag with an effortlessly dressed-up feel.", material: "Smooth faux leather; lined interior", color: "Deep espresso", stock: 3, newest: 8, popularity: 65, badge: "" }
];
const categories = ["Shoulder Bags", "Tote Bags", "Crossbody Bags", "Handbags", "Mini Bags", "Party & Evening Bags", "Everyday Bags", "New Arrivals", "Best Sellers"];
const DELIVERY_FEE = 350;
const FREE_DELIVERY_THRESHOLD = 10000;
const money = amount => `Rs. ${Number(amount).toLocaleString("en-PK")}`;
const imageUrl = (id, width = 720) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
const readStore = (key, fallback) => {
  try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; }
};
let cart = readStore("amsha-cart", []);
let wishlist = readStore("amsha-wishlist", []);
let couponApplied = readStore("amsha-coupon", false);
let activeCategory = "all";
let searchTerm = "";
let toastTimer;

const productGrid = document.getElementById("productGrid");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const categoryPills = document.getElementById("categoryPills");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const checkoutView = document.getElementById("checkout");

function saveCart() {
  localStorage.setItem("amsha-cart", JSON.stringify(cart));
  renderCart();
}
function openProduct(product) {
  const dialog = document.getElementById("productDialog");
  document.getElementById("dialogImage").src = imageUrl(product.image, 1000);
  document.getElementById("dialogImage").alt = `${product.name} in ${product.color}`;
  document.getElementById("dialogCategory").textContent = product.category;
  document.getElementById("dialogProductName").textContent = product.name;
  document.getElementById("dialogPrice").textContent = money(product.price);
  document.getElementById("dialogDescription").textContent = product.description;
  document.getElementById("dialogColor").textContent = product.color;
  document.getElementById("dialogMaterial").textContent = product.material;
  document.getElementById("dialogStock").textContent = product.stock > 0 ? `${product.stock} available` : "Currently unavailable";
  const quantitySelect = document.getElementById("dialogQuantity");
  quantitySelect.innerHTML = Array.from({ length: Math.min(product.stock, 10) }, (_, index) => `<option value="${index + 1}">${index + 1}</option>`).join("");
  quantitySelect.disabled = product.stock < 1;
  document.getElementById("dialogAdd").disabled = product.stock < 1;
  document.getElementById("dialogAdd").textContent = product.stock > 0 ? "Add to bag ↗" : "Sold out";
  document.getElementById("dialogAdd").dataset.add = product.id;
  const related = products.filter(item => item.id !== product.id && item.category === product.category).concat(products.filter(item => item.id !== product.id && item.category !== product.category)).slice(0, 4);
  document.getElementById("relatedProducts").innerHTML = related.map(item => `<button class="related-product" data-related="${item.id}"><img src="${imageUrl(item.image, 260)}" alt="${item.name}" loading="lazy"><span>${item.name}</span></button>`).join("");
  document.getElementById("dialogZoom").classList.remove("zoomed");
  dialog.showModal();
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}
function getProduct(id) { return products.find(product => product.id === id); }
function getSubtotal() {
  return cart.reduce((total, item) => {
    const product = getProduct(item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
}
function getDelivery(subtotal) {
  return subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
}
function discountAmount() { return couponApplied ? Math.round(getSubtotal() * .1) : 0; }
function renderCategories() {
  categoryFilter.innerHTML = '<option value="all">All bags</option>' + categories.map(category => `<option value="${category}">${category}</option>`).join("");
  categoryPills.innerHTML = ["All bags", ...categories].map((category, index) => {
    const value = index === 0 ? "all" : category;
    return `<button class="category-pill${activeCategory === value ? " active" : ""}" type="button" data-category="${value}">${category}</button>`;
  }).join("");
}
function filteredProducts() {
  let list = products.filter(product => {
    const categoryMatches = activeCategory === "all" ||
      (activeCategory === "New Arrivals" ? product.newest <= 4 :
        activeCategory === "Best Sellers" ? product.popularity >= 78 : product.category === activeCategory);
    const query = `${product.name} ${product.category} ${product.color}`.toLowerCase();
    return categoryMatches && query.includes(searchTerm.toLowerCase());
  });
  document.getElementById("relatedProducts").addEventListener("click", event => {
    const button = event.target.closest("[data-related]");
    if (button) openProduct(getProduct(button.dataset.related));
  });
  document.getElementById("productDialogClose").addEventListener("click", () => document.getElementById("productDialog").close());
  document.getElementById("dialogZoom").addEventListener("click", event => event.currentTarget.classList.toggle("zoomed"));
  document.getElementById("dialogAdd").addEventListener("click", event => {
    const product = getProduct(event.currentTarget.dataset.add);
    const amount = Number(document.getElementById("dialogQuantity").value);
    const existing = cart.find(item => item.id === product.id);
    if (amount + (existing?.quantity || 0) > product.stock) return showToast("That’s all the stock currently available.");
    if (existing) existing.quantity += amount;
    else cart.push({ id: product.id, quantity: amount });
    saveCart();
    document.getElementById("productDialog").close();
    showToast(`${product.name} added to your bag.`);
  });
  const sort = sortSelect.value;
  if (sort === "price-low") list.sort((a, b) => a.price - b.price);
  if (sort === "price-high") list.sort((a, b) => b.price - a.price);
  if (sort === "newest") list.sort((a, b) => a.newest - b.newest);
  if (sort === "popular") list.sort((a, b) => b.popularity - a.popularity);
  return list;
}
function renderProducts() {
  const list = filteredProducts();
  document.getElementById("emptyState").hidden = list.length > 0;
  document.getElementById("resultCount").textContent = `${list.length} considered ${list.length === 1 ? "piece" : "pieces"}`;
  productGrid.innerHTML = list.map(product => `
    <article class="product-card" itemscope itemtype="https://schema.org/Product">
      <div class="product-image-wrap">
        <img src="${imageUrl(product.image)}" alt="${product.name} in ${product.color}" loading="lazy" itemprop="image">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="wishlist-button${wishlist.includes(product.id) ? " is-saved" : ""}" data-wishlist="${product.id}" aria-label="${wishlist.includes(product.id) ? "Remove from" : "Add to"} wishlist" aria-pressed="${wishlist.includes(product.id)}">♡</button>
        <button class="quick-add" data-add="${product.id}" ${product.stock < 1 ? "disabled" : ""}>${product.stock > 0 ? "ADD TO BAG  +" : "SOLD OUT"}</button>
      </div>
      <div class="product-info">
        <div class="product-meta"><h3 class="product-name" itemprop="name"><button class="product-name-button" data-view="${product.id}">${product.name}</button></h3><p class="product-price" itemprop="offers" itemscope itemtype="https://schema.org/Offer"><meta itemprop="priceCurrency" content="PKR"><meta itemprop="price" content="${product.price}">${money(product.price)}</p></div>
        <p class="product-category">${product.category} · ${product.color}</p><p class="product-rating">Reviews coming soon · verified feedback only</p>
        <button class="details-link" data-view="${product.id}">View details ↗</button>
        <meta itemprop="availability" content="${product.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"}">
      </div>
    </article>`).join("");
}
function renderCart() {
  cart = cart.filter(item => getProduct(item.id) && item.quantity > 0);
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = quantity;
  document.getElementById("drawerCount").textContent = `(${quantity})`;
  const itemsContainer = document.getElementById("cartItems");
  if (!cart.length) {
    itemsContainer.innerHTML = '<p class="empty-cart">Your bag is waiting for something lovely.</p>';
  } else {
    itemsContainer.innerHTML = cart.map(item => {
      const product = getProduct(item.id);
      return `<article class="cart-line"><img src="${imageUrl(product.image, 240)}" alt="${product.name}" loading="lazy"><div><h3>${product.name}</h3><p>${product.color} · ${money(product.price)}</p><div class="quantity-control"><button type="button" data-quantity="-1" data-id="${product.id}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-quantity="1" data-id="${product.id}" aria-label="Increase quantity" ${item.quantity >= product.stock ? "disabled" : ""}>+</button></div></div><div><span class="line-price">${money(product.price * item.quantity)}</span><button class="remove-item" type="button" data-remove="${product.id}">Remove</button></div></article>`;
    }).join("");
  }
  const subtotal = getSubtotal();
  document.getElementById("cartSubtotal").textContent = money(subtotal);
  document.getElementById("cartDelivery").textContent = subtotal ? (getDelivery(subtotal) ? money(DELIVERY_FEE) : "Complimentary") : "Calculated at checkout";
  document.getElementById("discountRow").hidden = !couponApplied;
  document.getElementById("cartDiscount").textContent = `−${money(discountAmount())}`;
  document.getElementById("checkoutLink").setAttribute("aria-disabled", String(!cart.length));
  if (checkoutView && !checkoutView.hidden) renderCheckoutSummary();
}
function renderCheckoutSummary() {
  const target = document.getElementById("checkoutItems");
  target.innerHTML = cart.map(item => {
    const product = getProduct(item.id);
    return `<div class="summary-item"><img src="${imageUrl(product.image, 180)}" alt="" loading="lazy"><div><strong>${product.name}</strong><small>Qty ${item.quantity} · ${product.color}</small></div><span>${money(product.price * item.quantity)}</span></div>`;
  }).join("");
  const subtotal = getSubtotal();
  document.getElementById("checkoutSubtotal").textContent = money(subtotal);
  document.getElementById("checkoutDelivery").textContent = getDelivery(subtotal) ? money(DELIVERY_FEE) : (subtotal ? "Complimentary" : money(0));
  document.getElementById("checkoutDiscountRow").hidden = !couponApplied;
  document.getElementById("checkoutDiscount").textContent = `−${money(discountAmount())}`;
  document.getElementById("checkoutTotal").textContent = money(subtotal + getDelivery(subtotal) - discountAmount());
}
function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  overlay.hidden = false;
  document.body.classList.add("no-scroll");
  document.getElementById("cartClose").focus();
}
function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  overlay.hidden = true;
  document.body.classList.remove("no-scroll");
}
function setCategory(category) {
  activeCategory = category;
  categoryFilter.value = category;
  renderCategories();
  renderProducts();
  document.getElementById("shopTitle").innerHTML = category === "all" ? "Pieces to <em>keep close.</em>" : `${category} <em>edit.</em>`;
}
function handleRoute() {
  const hash = location.hash || "#home";
  const checkout = hash === "#checkout";
  checkoutView.hidden = !checkout;
  document.querySelectorAll("main > section:not(#checkout)").forEach(section => {
    section.hidden = checkout;
  });
  if (checkout) {
    closeCart();
    if (!cart.length) {
      location.hash = "#shop";
      showToast("Your bag is empty — find a favourite first.");
      return;
    }
    renderCheckoutSummary();
    document.getElementById("checkoutForm").querySelector("button[type=submit]").disabled = false;
    document.getElementById("checkoutMessage").textContent = "";
    window.scrollTo(0, 0);
  } else {
    document.querySelectorAll("main > section").forEach(section => { section.hidden = false; });
    const anchorId = hash.split("?")[0];
    const anchor = document.querySelector(anchorId);
    if (anchor) setTimeout(() => anchor.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
    if (hash.startsWith("#shop?")) {
      const params = new URLSearchParams(hash.slice(hash.indexOf("?") + 1));
      if (params.has("category")) setCategory(params.get("category"));
      if (params.has("sort")) sortSelect.value = params.get("sort");
      renderProducts();
      document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
    } else if (hash === "#shop" || hash === "#collections") {
      document.querySelectorAll("main > section").forEach(section => { section.hidden = false; });
    }
  }
}

renderCategories();
renderProducts();
renderCart();
document.getElementById("year").textContent = new Date().getFullYear();

categoryFilter.addEventListener("change", () => setCategory(categoryFilter.value));
sortSelect.addEventListener("change", renderProducts);
categoryPills.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (button) setCategory(button.dataset.category);
});
document.getElementById("clearFilters").addEventListener("click", () => {
  searchTerm = "";
  document.getElementById("searchInput").value = "";
  sortSelect.value = "featured";
  setCategory("all");
});
productGrid.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");
  const wishButton = event.target.closest("[data-wishlist]");
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) openProduct(getProduct(viewButton.dataset.view));
  if (addButton) {
    const product = getProduct(addButton.dataset.add);
    const existing = cart.find(item => item.id === product.id);
    if (existing && existing.quantity >= product.stock) return showToast("That’s all the stock currently available.");
    if (existing) existing.quantity += 1;
    else cart.push({ id: product.id, quantity: 1 });
    saveCart();
    showToast(`${product.name} added to your bag.`);
  }
  if (wishButton) {
    const id = wishButton.dataset.wishlist;
    wishlist = wishlist.includes(id) ? wishlist.filter(value => value !== id) : [...wishlist, id];
    localStorage.setItem("amsha-wishlist", JSON.stringify(wishlist));
    wishButton.classList.toggle("is-saved", wishlist.includes(id));
    wishButton.setAttribute("aria-pressed", String(wishlist.includes(id)));
    wishButton.setAttribute("aria-label", `${wishlist.includes(id) ? "Remove from" : "Add to"} wishlist`);
    showToast(wishlist.includes(id) ? "Saved to your wishlist." : "Removed from your wishlist.");
  }
});
document.getElementById("cartItems").addEventListener("click", event => {
  const change = event.target.closest("[data-quantity]");
  const remove = event.target.closest("[data-remove]");
  if (change) {
    const item = cart.find(entry => entry.id === change.dataset.id);
    const product = getProduct(change.dataset.id);
    if (!item) return;
    item.quantity += Number(change.dataset.quantity);
    if (item.quantity > product.stock) item.quantity = product.stock;
    if (item.quantity < 1) cart = cart.filter(entry => entry.id !== change.dataset.id);
    saveCart();
  }
  if (remove) {
    cart = cart.filter(entry => entry.id !== remove.dataset.remove);
    saveCart();
  }
});
document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", event => { if (event.key === "Escape") closeCart(); });
document.getElementById("couponForm").addEventListener("submit", event => {
  event.preventDefault();
  const code = document.getElementById("couponInput").value.trim().toUpperCase();
  const message = document.getElementById("couponMessage");
  if (code === "WELCOME10" && getSubtotal() > 0) {
    couponApplied = true;
    localStorage.setItem("amsha-coupon", "true");
    message.textContent = "WELCOME10 applied — 10% off your bag.";
    renderCart();
  } else {
    message.textContent = code === "WELCOME10" ? "Add a bag to apply this code." : "That code isn’t available in this preview.";
  }
});
document.getElementById("searchToggle").addEventListener("click", () => {
  const panel = document.getElementById("searchPanel");
  panel.hidden = !panel.hidden;
  if (!panel.hidden) document.getElementById("searchInput").focus();
});
document.getElementById("searchClose").addEventListener("click", () => {
  document.getElementById("searchPanel").hidden = true;
});
document.getElementById("searchInput").addEventListener("input", event => {
  searchTerm = event.target.value.trim();
  setCategory("all");
  if (!location.hash.startsWith("#shop")) location.hash = "#shop";
});
document.getElementById("menuToggle").addEventListener("click", event => {
  const nav = document.getElementById("mainNav");
  const open = nav.classList.toggle("is-open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});
document.getElementById("mainNav").addEventListener("click", event => {
  if (event.target.closest("a")) {
    document.getElementById("mainNav").classList.remove("is-open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
  }
});
document.getElementById("checkoutLink").addEventListener("click", event => {
  if (!cart.length) {
    event.preventDefault();
    showToast("Your bag is empty — find a favourite first.");
  }
});
document.getElementById("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!cart.length) return;
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const orderId = `AMS-${Math.random().toString(10).slice(2, 8)}`;
  const order = {
    id: orderId,
    status: "Demo order recorded in this browser only — not sent to AmSha",
    items: cart.map(item => ({ ...item })),
    total: getSubtotal() + getDelivery(getSubtotal()) - discountAmount(),
    customer: `${formData.get("firstName")} ${formData.get("lastName")}`,
    createdAt: new Date().toISOString()
  };
  const orders = readStore("amsha-demo-orders", []);
  orders.push(order);
  localStorage.setItem("amsha-demo-orders", JSON.stringify(orders));
  cart = [];
  couponApplied = false;
  localStorage.removeItem("amsha-coupon");
  saveCart();
  form.reset();
  document.getElementById("checkoutMessage").textContent = `Preview only: ${orderId} was saved in this browser. No order was sent, payment was taken, or delivery booked.`;
  document.getElementById("checkoutMessage").scrollIntoView({ behavior: "smooth", block: "center" });
  form.querySelector("button[type=submit]").disabled = true;
});
document.getElementById("trackingForm").addEventListener("submit", event => {
  event.preventDefault();
  const id = document.getElementById("trackingCode").value.trim().toUpperCase();
  const orders = readStore("amsha-demo-orders", []);
  const order = orders.find(item => item.id === id);
  document.getElementById("trackingResult").textContent = order ? `${order.id}: ${order.status}. Total ${money(order.total)}.` : "No matching demo order was found in this browser. Live carrier tracking is not connected.";
});
document.getElementById("newsletterForm").addEventListener("submit", event => {
  event.preventDefault();
  document.getElementById("newsletterMessage").textContent = "Thanks for your interest. Newsletter sign-ups aren’t connected in this preview.";
  event.currentTarget.reset();
});
window.addEventListener("hashchange", handleRoute);
handleRoute();
