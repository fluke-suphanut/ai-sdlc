export function initNovaInteractions() {
  const root = document.querySelector<HTMLElement>(".nova-page");
  if (!root) return;

  const toast = root.querySelector<HTMLElement>(".toast");
  const cartCount = root.querySelector<HTMLElement>(".cart-count");
  const cartToggle = root.querySelector<HTMLButtonElement>(".cart-toggle");
  const searchToggle = root.querySelector<HTMLButtonElement>(".search-toggle");
  const searchForm = root.querySelector<HTMLFormElement>(".search-popover");
  const searchInput = root.querySelector<HTMLInputElement>("#site-search");
  const arrivalList = root.querySelector<HTMLElement>(".arrival-list");

  if (!toast || !cartCount || !cartToggle || !searchToggle || !searchForm || !searchInput || !arrivalList) return;

  let toastTimer: number | undefined;

  function showToast(message: string) {
    toast!.textContent = message;
    toast!.classList.add("visible");
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast!.classList.remove("visible"), 2600);
  }

  function addToCart(name: string) {
    const count = Number(cartCount!.textContent) + 1;
    cartCount!.textContent = String(count);
    cartToggle!.setAttribute("aria-label", `View cart, ${count} items`);
    showToast(`${name} added to cart`);
  }

  function onClick(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>("button");
    if (!button || button.disabled || !root!.contains(button)) return;

    if (button.matches(".add-cart, .cart-mini, .quick-add")) {
      const name = button.closest(".product-card, .seller-card")?.querySelector("h3")?.textContent?.trim();
      if (name) addToCart(name);
      return;
    }

    if (button.matches(".heart-button")) {
      const selected = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(selected));
      const name = button.closest(".product-card")?.querySelector("h3")?.textContent?.trim();
      if (name) showToast(`${name} ${selected ? "saved to" : "removed from"} favorites`);
      return;
    }

    if (button.matches(".favorite-toggle")) {
      const favorites = [...root!.querySelectorAll<HTMLButtonElement>('.heart-button[aria-pressed="true"]')];
      showToast(favorites.length ? `${favorites.length} favorite ${favorites.length === 1 ? "item" : "items"} saved` : "No favorites yet");
      favorites[0]?.closest(".product-card")?.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      return;
    }

    if (button.matches(".cart-toggle")) {
      showToast(`${cartCount!.textContent} items in your cart`);
      return;
    }

    if (button.matches(".account-toggle")) {
      showToast("Welcome to NovaTrend");
      return;
    }

    if (button.matches(".search-toggle")) {
      const opening = searchForm!.hidden;
      searchForm!.hidden = !opening;
      searchToggle!.setAttribute("aria-expanded", String(opening));
      if (opening) searchInput!.focus();
      return;
    }

    if (button.matches(".rail-prev, .rail-next")) {
      arrivalList!.scrollBy({ left: button.matches(".rail-next") ? 230 : -230, behavior: "smooth" });
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && !searchForm!.hidden) {
      searchForm!.hidden = true;
      searchToggle!.setAttribute("aria-expanded", "false");
      searchToggle!.focus();
    }
  }

  root.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeyDown);

  return () => {
    root.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKeyDown);
    if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  };
}
