# Wealthome

A responsive real estate website for browsing homes to buy or rent, built with HTML, CSS and vanilla JavaScript.

**[View the live site](https://shaknarizath.github.io/Real-Estate-Website/)**

![Wealthome home page](assets/images/screenshot.jpg)

## Features

- Property listings loaded from a JSON file and rendered with an HTML `<template>`
- Search by buy or rent, property type and location, with a price limit and sorting
- Shareable searches: filters are stored in the page address
- Saved homes that persist after a refresh (`localStorage`)
- A details page for each property
- Photo tour built with the native `<dialog>` element, with arrow key support
- Contact and viewing request form with validation (demo only, nothing is sent)
- Responsive layout for mobile, tablet and desktop

## Run it locally

The listings are loaded with `fetch`, so the site needs a local server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Home page |
| `property.html` | Property details page |
| `assets/data/properties.json` | Listing data |
| `assets/js/common.js` | Shared code: header, data, favourites, filtering |
| `assets/js/script.js` | Home page behaviour |
| `assets/js/property.js` | Details page behaviour |
| `assets/css/style.css` | Styles |

## Credits

The original design and stylesheet are based on work by [codewithsadee](https://github.com/codewithsadee). The JSON-driven listings, search and filters, saved homes, property page, photo tour and contact form were added on top of it.

All listings, prices and addresses are made up for demonstration.
