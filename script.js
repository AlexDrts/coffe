// ===== Menu data =====
const menuItems = [
  { name: "Espresso",          category: "coffee", price: 2.5, icon: "☕", desc: "Rich, bold shot of our house blend." },
  { name: "Cappuccino",        category: "coffee", price: 3.8, icon: "☕", desc: "Espresso with steamed milk and velvety foam." },
  { name: "Caramel Latte",     category: "coffee", price: 4.5, icon: "🥛", desc: "Smooth latte with homemade caramel syrup." },
  { name: "Cold Brew",         category: "coffee", price: 4.2, icon: "🧊", desc: "Steeped for 18 hours, served over ice." },
  { name: "Ethiopian Pour-Over", category: "coffee", price: 5.0, icon: "🫖", desc: "Floral and fruity single-origin filter coffee." },
  { name: "Matcha Latte",      category: "tea",    price: 4.6, icon: "🍵", desc: "Ceremonial grade matcha with oat milk." },
  { name: "Chai Latte",        category: "tea",    price: 4.2, icon: "🧡", desc: "Spiced black tea with cinnamon and cardamom." },
  { name: "Hot Chocolate",     category: "tea",    price: 3.9, icon: "🍫", desc: "Belgian chocolate topped with whipped cream." },
  { name: "Butter Croissant",  category: "food",   price: 3.2, icon: "🥐", desc: "Flaky, golden and baked every morning." },
  { name: "Cinnamon Roll",     category: "food",   price: 3.6, icon: "🌀", desc: "Soft roll with cinnamon sugar and icing." },
  { name: "Avocado Toast",     category: "food",   price: 6.5, icon: "🥑", desc: "Sourdough, smashed avocado, chili flakes." },
  { name: "Cheesecake",        category: "food",   price: 4.8, icon: "🍰", desc: "Classic New York style with berry sauce." },
];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ===== Render menu =====
const menuGrid = $("#menuGrid");

function renderMenu(filter = "all") {
  const list = filter === "all" ? menuItems : menuItems.filter((i) => i.category === filter);
  menuGrid.innerHTML = list
    .map((item) => `
      <article class="item">
        <div class="item__icon">${item.icon}</div>
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="item__footer">
          <span class="item__price">$${item.price.toFixed(2)}</span>
          <button class="item__add" data-name="${item.name}" aria-label="Add ${item.name} to order">+</button>
        </div>
      </article>`)
    .join("");
}
renderMenu();

$$(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    $$(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    renderMenu(tab.dataset.filter);
  });
});

// ===== Simple order (cart) =====
const order = [];
const orderBox = $("#order");

function updateOrder() {
  const total = order.reduce((sum, i) => sum + i.price, 0);
  $("#orderCount").textContent = `${order.length} item${order.length === 1 ? "" : "s"}`;
  $("#orderTotal").textContent = `$${total.toFixed(2)}`;
  orderBox.classList.remove("bump");
  void orderBox.offsetWidth; // restart animation
  orderBox.classList.add("bump");
}

menuGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".item__add");
  if (!btn) return;
  const item = menuItems.find((i) => i.name === btn.dataset.name);
  order.push(item);
  updateOrder();
});

$("#orderClear").addEventListener("click", () => {
  order.length = 0;
  updateOrder();
});

// ===== Mobile navigation =====
const burger = $("#burger");
const nav = $("#nav");

burger.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  burger.classList.toggle("open", isOpen);
  burger.setAttribute("aria-expanded", isOpen);
});

nav.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", false);
  })
);

// ===== Header on scroll, active link, back-to-top =====
const header = $("#header");
const toTop = $("#toTop");
const sections = $$("section[id]");

window.addEventListener("scroll", () => {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 50);
  toTop.classList.toggle("show", y > 500);

  sections.forEach((sec) => {
    const top = sec.offsetTop - 120;
    const link = document.querySelector(`.nav__link[href="#${sec.id}"]`);
    if (link) link.classList.toggle("active", y >= top && y < top + sec.offsetHeight);
  });
});

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ===== Scroll reveal + counters =====
function animateCounter(el) {
  const target = +el.dataset.target;
  const duration = 1500;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(progress * target).toLocaleString("en-US") + (progress === 1 ? "+" : "");
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      const counter = entry.target.querySelector(".stat__num");
      if (counter) animateCounter(counter);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);
$$(".reveal").forEach((el) => observer.observe(el));

// ===== Open / closed status =====
function updateStatus() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const hour = now.getHours() + now.getMinutes() / 60;
  const hours = day === 0 ? [9, 20] : day === 6 ? [8, 22] : [7, 21];
  const isOpen = hour >= hours[0] && hour < hours[1];
  const status = $("#openStatus");
  status.className = "hero__status " + (isOpen ? "open" : "closed");
  status.textContent = isOpen
    ? `Open now · until ${hours[1]}:00`
    : `Closed now · opens at ${hours[0]}:00`;
}
updateStatus();
setInterval(updateStatus, 60000);

// ===== Reviews slider =====
const reviews = $$(".review");
const dotsBox = $("#dots");
let current = 0;
let autoplay;

reviews.forEach((_, i) => {
  const dot = document.createElement("button");
  dot.className = "dot" + (i === 0 ? " active" : "");
  dot.setAttribute("aria-label", `Go to review ${i + 1}`);
  dot.addEventListener("click", () => { showReview(i); restartAutoplay(); });
  dotsBox.appendChild(dot);
});
const dots = $$(".dot");

function showReview(index) {
  current = (index + reviews.length) % reviews.length;
  reviews.forEach((r, i) => r.classList.toggle("active", i === current));
  dots.forEach((d, i) => d.classList.toggle("active", i === current));
}

function restartAutoplay() {
  clearInterval(autoplay);
  autoplay = setInterval(() => showReview(current + 1), 5000);
}

$("#prev").addEventListener("click", () => { showReview(current - 1); restartAutoplay(); });
$("#next").addEventListener("click", () => { showReview(current + 1); restartAutoplay(); });
restartAutoplay();

// ===== Booking form validation =====
const form = $("#bookingForm");
const dateInput = $("#date");
dateInput.min = new Date().toISOString().split("T")[0];

function setError(input, message) {
  input.classList.toggle("invalid", !!message);
  input.parentElement.querySelector(".error").textContent = message;
  return !message;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#name");
  const email = $("#email");

  const okName = setError(name, name.value.trim().length < 2 ? "Please enter your name." : "");
  const okEmail = setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Please enter a valid email.");
  const okDate = setError(dateInput, dateInput.value ? "" : "Please choose a date.");

  const success = $("#formSuccess");
  if (okName && okEmail && okDate) {
    success.textContent = `Thank you, ${name.value.trim()}! Your table for ${$("#guests").value} on ${dateInput.value} is reserved. ☕`;
    form.reset();
  } else {
    success.textContent = "";
  }
});

// ===== Footer year =====
$("#year").textContent = new Date().getFullYear();
