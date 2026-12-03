'use strict';

import {
    initHeader, fetchProperties, formatPrice, formatArea,
    isFavourite, favouriteCount, toggleFavourite, showFavouriteState, filterProperties
} from "./common.js";

initHeader();

const $ = selector => document.querySelector(selector);

const /**{NodeElement} */ $propertyList = $("[data-property-list]");
const /**{NodeElement} */ $propertyTemplate = $("[data-property-template]");
const /**{NodeElement} */ $searchForm = $("[data-search-form]");
const /**{NodeElement} */ $maxPrice = $("[data-max-price]");
const /**{NodeElement} */ $sort = $("[data-sort]");
const /**{NodeElement} */ $savedToggle = $("[data-saved-toggle]");
const /**{NodeElement} */ $resultCount = $("[data-result-count]");

const PRICE_LIMITS = {
    buy: [500000, 1000000, 2000000],
    rent: [2000, 2500, 3000]
};

const DEFAULT_FILTERS = {
    status: "any",
    type: "any",
    location: "",
    maxPrice: "",
    sort: "featured",
    savedOnly: false
};

/** Names used for each filter in the page address */
const PARAMS = {
    status: "want-to",
    type: "property-type",
    location: "location",
    maxPrice: "max-price",
    sort: "sort",
    savedOnly: "saved"
};

let properties = [];
let filters = { ...DEFAULT_FILTERS };

/**
 * Filters <-> page address, so a search can be shared or bookmarked
 */

const readFiltersFromAddress = () => {
    const params = new URLSearchParams(location.search);
    const result = { ...DEFAULT_FILTERS };

    for (const [key, name] of Object.entries(PARAMS)) {
        if (!params.has(name)) continue;
        result[key] = key === "savedOnly" ? params.get(name) === "1" : params.get(name);
    }

    return result;
};

const writeFiltersToAddress = () => {
    const params = new URLSearchParams();

    for (const [key, name] of Object.entries(PARAMS)) {
        if (filters[key] === DEFAULT_FILTERS[key]) continue;
        params.set(name, key === "savedOnly" ? "1" : filters[key]);
    }

    const query = params.toString();
    history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
};

/** Price limits only make sense once "Buy" or "Rent" is chosen */
const updatePriceOptions = () => {
    const limits = PRICE_LIMITS[filters.status] ?? [];
    if (!limits.includes(Number(filters.maxPrice))) filters.maxPrice = "";

    const placeholder = limits.length ? "Any price" : "Choose buy or rent first";

    $maxPrice.replaceChildren(
        new Option(placeholder, ""),
        ...limits.map(limit => new Option(`Up to ${formatPrice(limit, filters.status)}`, limit))
    );
    $maxPrice.disabled = !limits.length;
    $maxPrice.value = filters.maxPrice;
};

/** Make every control show the current filters */
const syncControls = () => {
    const fields = $searchForm.elements;

    fields["want-to"].value = filters.status;
    fields["property-type"].value = filters.type;
    fields["location"].value = filters.location;
    updatePriceOptions();
    $sort.value = filters.sort;
    $savedToggle.setAttribute("aria-pressed", filters.savedOnly);
};

/**
 * Property cards
 */

const createPropertyCard = property => {
    const $card = $propertyTemplate.content.firstElementChild.cloneNode(true);
    const part = name => $card.querySelector(`[data-${name}]`);

    $card.dataset.id = property.id;
    part("image").src = property.image;
    part("image").alt = property.title;
    part("price").textContent = formatPrice(property.price, property.status);
    part("title").textContent = property.title;
    part("title").href = `./property.html?id=${property.id}`;
    part("address").textContent = property.address;
    part("beds").textContent = `${property.beds} Bed`;
    part("baths").textContent = `${property.baths} Bath`;
    part("area").textContent = formatArea(property.area);
    showFavouriteState(part("toggle-btn"), isFavourite(property.id));

    if (!property.isNew) part("badge").remove();

    return $card;
};

const showMessage = text => {
    const $message = document.createElement("p");
    $message.className = "body-large property-message";
    $message.textContent = text;
    $propertyList.replaceChildren($message);
};

const updateSavedCount = () => {
    $("[data-saved-count]").textContent = favouriteCount(properties);
};

const render = () => {
    const results = filterProperties(properties, filters);

    $resultCount.textContent = `${results.length} ${results.length === 1 ? "home" : "homes"} found`;
    updateSavedCount();

    if (results.length) {
        $propertyList.replaceChildren(...results.map(createPropertyCard));
    } else if (filters.savedOnly && !favouriteCount(properties)) {
        showMessage("You haven't saved any homes yet. Tap the heart on a home to save it.");
    } else {
        showMessage("No homes match your search. Try changing or clearing the filters.");
    }
};

const applyFilters = changes => {
    filters = { ...filters, ...changes };
    syncControls();
    writeFiltersToAddress();
    render();
};

const showResults = () => $("#properties").scrollIntoView();

/**
 * Events
 */

$searchForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData($searchForm);

    applyFilters({
        status: data.get("want-to"),
        type: data.get("property-type"),
        location: data.get("location").trim(),
        savedOnly: false
    });
    showResults();
});

$maxPrice.addEventListener("change", () => applyFilters({ maxPrice: $maxPrice.value }));
$sort.addEventListener("change", () => applyFilters({ sort: $sort.value }));
$savedToggle.addEventListener("click", () => applyFilters({ savedOnly: !filters.savedOnly }));
$("[data-clear-filters]").addEventListener("click", () => applyFilters(DEFAULT_FILTERS));

/** "Buy" and "Rent" links filter the list without reloading the page */
document.querySelectorAll("[data-status-link]").forEach($link => {
    $link.addEventListener("click", event => {
        event.preventDefault();
        applyFilters({ ...DEFAULT_FILTERS, status: $link.dataset.statusLink });
        showResults();
    });
});

/** One listener on the list, so it also works for cards added later */
$propertyList.addEventListener("click", event => {
    const $button = event.target.closest("[data-toggle-btn]");
    if (!$button) return;

    const id = Number($button.closest("[data-id]").dataset.id);
    showFavouriteState($button, toggleFavourite(id));

    if (filters.savedOnly) {
        render();
        $savedToggle.focus();
    } else {
        updateSavedCount();
    }
});

/**
 * Photo tour
 */

const /**{NodeElement} */ $tour = $("[data-tour]");
let slide = 0;

const showSlide = index => {
    slide = (index + properties.length) % properties.length;
    const property = properties[slide];

    $("[data-tour-image]").src = property.image;
    $("[data-tour-image]").alt = property.title;
    $("[data-tour-caption]").textContent = `${property.title} (${slide + 1} of ${properties.length})`;
    $("[data-tour-link]").href = `./property.html?id=${property.id}`;
};

$("[data-tour-open]").addEventListener("click", () => {
    if (!properties.length) return;
    showSlide(0);
    $tour.showModal();
});

$("[data-tour-previous]").addEventListener("click", () => showSlide(slide - 1));
$("[data-tour-next]").addEventListener("click", () => showSlide(slide + 1));
$("[data-tour-close]").addEventListener("click", () => $tour.close());

$tour.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") showSlide(slide - 1);
    if (event.key === "ArrowRight") showSlide(slide + 1);
});

/**
 * Contact form
 */

const /**{NodeElement} */ $contactForm = $("[data-contact-form]");
const /**{NodeElement} */ $formStatus = $("[data-form-status]");

const getError = $field => {
    const value = $field.value.trim();

    if (!value) return "Please fill in this field.";
    if ($field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Please enter a valid email address.";
    }
    if ($field.name === "message" && value.length < 10) {
        return "Please write at least 10 characters.";
    }
    return "";
};

const validateField = $field => {
    const error = getError($field);
    $field.setAttribute("aria-invalid", Boolean(error));
    $field.closest("label").querySelector("[data-error]").textContent = error;
    return !error;
};

const formFields = [...$contactForm.querySelectorAll("input, textarea")];

formFields.forEach($field => {
    $field.addEventListener("input", () => {
        if ($field.getAttribute("aria-invalid") === "true") validateField($field);
    });
});

$contactForm.addEventListener("submit", event => {
    event.preventDefault();
    $formStatus.textContent = "";

    const invalid = formFields.filter($field => !validateField($field));
    if (invalid.length) {
        invalid[0].focus();
        return;
    }

    const name = $contactForm.elements["name"].value.trim();
    $contactForm.reset();
    $formStatus.textContent = `Thanks, ${name}! This is a demo site, so your message wasn't actually sent.`;
});

const chooseTopic = topic => {
    $contactForm.elements["topic"].value = topic;
};

document.querySelectorAll("[data-topic-link]").forEach($link => {
    $link.addEventListener("click", () => chooseTopic($link.dataset.topicLink));
});

/** Fill in the form when arriving from "Book a viewing" */
const prefillContactForm = () => {
    const params = new URLSearchParams(location.search);
    if (params.get("topic") !== "viewing") return;

    const property = properties.find(({ id }) => id === Number(params.get("property")));
    if (!property) return;

    chooseTopic("viewing");
    $contactForm.elements["message"].value = `I would like to book a viewing for ${property.title}, ${property.address}.`;
    $("#contact").scrollIntoView({ behavior: "instant" });
};

/**
 * Start
 */

const start = async () => {
    try {
        properties = await fetchProperties();
    } catch (error) {
        console.error(error);
        showMessage("Sorry, we couldn't load the homes. Please try again later.");
        return;
    }

    filters = readFiltersFromAddress();
    syncControls();
    render();

    // the cards change the page height, so jump to the linked section again
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    prefillContactForm();
};

start();
