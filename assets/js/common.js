/**
 * Code shared by the home page and the property page
 */

/**
 * Header: mobile menu and scroll state
 */

export const initHeader = () => {
    const /**{NodeElement} */ $header = document.querySelector("[data-header]");
    const /**{NodeElement} */ $navbar = document.querySelector("[data-navbar]");
    const /**{NodeElement} */ $navToggler = document.querySelector("[data-nav-toggler]");

    const setMenu = isOpen => {
        $navbar.classList.toggle("active", isOpen);
        $navToggler.classList.toggle("active", isOpen);
        $navToggler.setAttribute("aria-expanded", isOpen);
    };

    $navToggler.addEventListener("click", () => setMenu(!$navbar.classList.contains("active")));

    $navbar.addEventListener("click", event => {
        if (event.target.closest("a")) setMenu(false);
    });

    const updateHeader = () => $header.classList.toggle("active", window.scrollY > 50);
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
};

/**
 * Data
 */

export const fetchProperties = async () => {
    const response = await fetch("./assets/data/properties.json");
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    return response.json();
};

const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
});

export const formatPrice = (price, status) =>
    currency.format(price) + (status === "rent" ? " /month" : "");

export const formatArea = area => `${area.toLocaleString("en-US")} sqft`;

/**
 * Favourites, saved in the browser
 */

const STORAGE_KEY = "wealthome:favourites";

const readFavourites = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return new Set(Array.isArray(saved) ? saved : []);
    } catch {
        return new Set();
    }
};

let favourites = readFavourites();

export const isFavourite = id => favourites.has(id);

export const favouriteCount = properties => properties.filter(({ id }) => isFavourite(id)).length;

export const toggleFavourite = id => {
    favourites = readFavourites();
    if (!favourites.delete(id)) favourites.add(id);

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...favourites]));
    } catch (error) {
        console.warn("Favourites could not be saved", error);
    }

    return isFavourite(id);
};

export const showFavouriteState = ($button, isActive) => {
    $button.classList.toggle("active", isActive);
    $button.setAttribute("aria-pressed", isActive);
};

/**
 * Search, filter and sort
 */

export const filterProperties = (properties, filters) => {
    const location = filters.location.trim().toLowerCase();
    const maxPrice = Number(filters.maxPrice) || Infinity;

    const results = properties.filter(property =>
        (filters.status === "any" || property.status === filters.status) &&
        (filters.type === "any" || property.type === filters.type) &&
        `${property.title} ${property.address}`.toLowerCase().includes(location) &&
        property.price <= maxPrice &&
        (!filters.savedOnly || isFavourite(property.id))
    );

    if (filters.sort === "price-low") results.sort((a, b) => a.price - b.price);
    if (filters.sort === "price-high") results.sort((a, b) => b.price - a.price);
    if (filters.sort === "area") results.sort((a, b) => b.area - a.area);

    return results;
};
