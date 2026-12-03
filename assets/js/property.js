'use strict';

import {
    initHeader, fetchProperties, formatPrice, formatArea,
    isFavourite, toggleFavourite, showFavouriteState
} from "./common.js";

initHeader();

const part = name => document.querySelector(`[data-${name}]`);

const showError = text => {
    part("title").textContent = text;
    part("status").textContent = "";
};

const showProperty = property => {
    const forRent = property.status === "rent";

    document.title = `${property.title} | Wealthome`;
    part("status").textContent = forRent ? "For rent" : "For sale";
    part("title").textContent = property.title;
    part("address").textContent = property.address;
    part("image").src = property.image;
    part("image").alt = property.title;
    part("price").textContent = formatPrice(property.price, property.status);
    part("beds").textContent = `${property.beds} Bed`;
    part("baths").textContent = `${property.baths} Bath`;
    part("area").textContent = formatArea(property.area);
    part("description").textContent = property.description;
    part("viewing").href = `./?topic=viewing&property=${property.id}#contact`;

    const $itemTemplate = part("feature-template");
    part("features").replaceChildren(...property.features.map(feature => {
        const $item = $itemTemplate.content.firstElementChild.cloneNode(true);
        $item.querySelector("[data-feature]").textContent = feature;
        return $item;
    }));

    const $save = part("save");
    const showSaved = isSaved => {
        showFavouriteState($save, isSaved);
        part("save-label").textContent = isSaved ? "Saved" : "Save home";
    };
    showSaved(isFavourite(property.id));
    $save.addEventListener("click", () => showSaved(toggleFavourite(property.id)));

    part("details").hidden = false;
};

const start = async () => {
    const id = Number(new URLSearchParams(location.search).get("id"));

    try {
        const property = (await fetchProperties()).find(item => item.id === id);
        if (property) showProperty(property);
        else showError("We couldn't find that home.");
    } catch (error) {
        console.error(error);
        showError("Sorry, we couldn't load this home.");
    }
};

start();
