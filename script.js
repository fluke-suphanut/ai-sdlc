const toast = document.querySelector('.toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

const cartCount = document.querySelector('.cart-count');
function addToCart(name) {
  const count = Number(cartCount.textContent) + 1;
  cartCount.textContent = String(count);
  document.querySelector('.cart-toggle').setAttribute('aria-label', `View cart, ${count} items`);
  showToast(`${name} added to cart`);
}

document.querySelectorAll('.add-cart, .cart-mini, .quick-add').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.product-card, .seller-card');
    addToCart(card.querySelector('h3').textContent.trim());
  });
});

document.querySelectorAll('.heart-button').forEach((button) => {
  button.addEventListener('click', () => {
    const selected = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(selected));
    const name = button.closest('.product-card').querySelector('h3').textContent.trim();
    showToast(`${name} ${selected ? 'saved to' : 'removed from'} favorites`);
  });
});

document.querySelector('.favorite-toggle').addEventListener('click', () => {
  const favorites = [...document.querySelectorAll('.heart-button[aria-pressed="true"]')];
  showToast(favorites.length ? `${favorites.length} favorite ${favorites.length === 1 ? 'item' : 'items'} saved` : 'No favorites yet');
  if (favorites.length) favorites[0].closest('.product-card').scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
});

document.querySelector('.cart-toggle').addEventListener('click', () => {
  showToast(`${cartCount.textContent} items in your cart`);
});
document.querySelector('.account-toggle').addEventListener('click', () => {
  showToast('Welcome to NovaTrend');
});

const searchToggle = document.querySelector('.search-toggle');
const searchForm = document.querySelector('.search-popover');
const searchInput = document.querySelector('#site-search');
searchToggle.addEventListener('click', () => {
  const opening = searchForm.hidden;
  searchForm.hidden = !opening;
  searchToggle.setAttribute('aria-expanded', String(opening));
  if (opening) searchInput.focus();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !searchForm.hidden) {
    searchForm.hidden = true;
    searchToggle.setAttribute('aria-expanded', 'false');
    searchToggle.focus();
  }
});
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return;
  const match = [...document.querySelectorAll('.product-card, .seller-card, .category-card')]
    .find((card) => card.textContent.toLowerCase().includes(query));
  if (match) {
    match.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    showToast(`Showing result for “${searchInput.value.trim()}”`);
    searchForm.hidden = true;
    searchToggle.setAttribute('aria-expanded', 'false');
  } else {
    showToast('No matching products found');
  }
});

const arrivalList = document.querySelector('.arrival-list');
document.querySelector('.rail-prev').addEventListener('click', () => {
  arrivalList.scrollBy({ left: -230, behavior: 'smooth' });
});
document.querySelector('.rail-next').addEventListener('click', () => {
  arrivalList.scrollBy({ left: 230, behavior: 'smooth' });
});

const countdownValues = [...document.querySelectorAll('.countdown b')];
let remaining = 2 * 86400 + 15 * 3600 + 45 * 60 + 30;
setInterval(() => {
  remaining = Math.max(0, remaining - 1);
  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  values.forEach((value, index) => { countdownValues[index].textContent = String(value).padStart(2, '0'); });
}, 1000);
