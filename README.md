<div align="center">

# AsadDevLabs Theme — Shopify OS 2.0

**An editorial luxury wellness Shopify Online Store 2.0 theme built with native Liquid sections, zero-bloat vanilla JS, an Ajax cart drawer, and an interactive live demo.**

Built and maintained by **[AsadDevLabs](https://www.asaddevlabs.site/)** · MIT License

![Shopify OS 2.0](https://img.shields.io/badge/Shopify-OS%202.0-141414)
![Liquid](https://img.shields.io/badge/Liquid-23%20Sections-a8834f)
![Zero Dependencies](https://img.shields.io/badge/JS-Zero%20Dependencies-141414)
![i18n](https://img.shields.io/badge/Locales-EN%20%7C%20DE-4a3328)
![License](https://img.shields.io/badge/license-MIT-141414)

**[Live Demo →](https://asadlawliet-ops.github.io/AsadDevLabs-Shopify-Theme-OS-2.0-/)** · **[Product Page Demo →](https://asadlawliet-ops.github.io/AsadDevLabs-Shopify-Theme-OS-2.0-/demo/product.html)** · **[AsadDevLabs](https://www.asaddevlabs.site/)**

</div>

<br/>

### Live Interaction Preview

![AsadDevLabs Shopify OS 2.0 interactive walkthrough](preview/demo.gif)

> **Try it locally:** Open `demo/index.html` in any browser — zero build step, zero backend required.

---

## Visual Gallery

| Editorial Hero & Header | Sticky 3-Step Ritual |
| :---: | :---: |
| ![Editorial Hero](preview/01-home-hero.png) | ![Sticky 3-Step Ritual](preview/02-home-ritual.png) |
| **Product Detail Page (PDP)** | **Slide-Out Ajax Cart Drawer** |
| ![Product Detail Page](preview/03-product-pdp.png) | ![Slide-Out Cart Drawer](preview/04-cart-drawer.png) |

---

## What It Solves

- **Zero app bloat, instant paint:** Built entirely with native Shopify Liquid, modern CSS custom properties, and a single deferred vanilla JS bundle (`theme.js` — zero jQuery, zero React, zero third-party sliders).
- **Editorial brand elevation:** Combines `Cormorant Garamond` display typography, `Manrope` body copy, warm travertine/ivory palette tokens, subtle film grain, and `cubic-bezier(0.22, 1, 0.36, 1)` motion curves for a magazine-grade storefront out of the box.
- **Dev-store resilient:** Ships with complete empty-catalog showcases (`home-showcase`, `product-showcase`), a password-gate storefront (`templates/password.json`), and a graceful 404 fallback so client preview stores never render dead-ends.
- **Safe, merchant-friendly customization:** Every section exposes clean OS 2.0 Theme Editor schemas, supports drag-and-drop blocks, and separates translations cleanly into `locales/en.default.json` and `locales/de.json`.

## Features

| Feature | Details |
| --- | --- |
| **23 Modular OS 2.0 Sections** | Hero, marquee ticker, editorial manifesto, featured collection, sticky 3-step ritual, testimonial rail, digital spotlight, rotating guarantee seal, newsletter, full PDP, comparison matrix, FAQ accordion, password gate, search, cart, and 404 |
| **Ajax Slide-Out Cart Drawer** | Live free-shipping progress bar, dynamic cart count badges, XSS-safe DOM rendering (`createElement` + `textContent`), plus offline local cart simulation for static demos |
| **High-Converting PDP** | Scroll-snap media gallery with counter, color swatches, bundle option cards with dynamic compare-at savings, live dispatch ETA countdown, sticky mobile/desktop ATC bar, and collapsible detail tabs |
| **Multi-Language i18n** | English (`en.default.json`) default with full German (`de.json`) locale file ready for Shopify Markets |
| **SEO & Structured Data** | Open Graph, Twitter cards, canonical URLs, Google Search Console verification setting, plus JSON-LD `Organization`, `WebSite`, and `Product` schemas |
| **Accessibility & Performance** | Skip-to-content link, semantic `<details>`/`<summary>` accordions, ARIA labels, `fetchpriority="high"` LCP hero image, responsive `widths`/`sizes`, and deferred JS |

## Architecture

```mermaid
flowchart LR
  Layout["layout/theme.liquid"] --> Header["sections/header.liquid"]
  Layout --> Main["templates/*.json (23 Sections)"]
  Layout --> Footer["sections/footer.liquid"]
  Layout --> Drawer["snippets/cart-drawer.liquid"]
  Main --> Snippets["snippets/ (product-card, seo-meta, logo, icon-sprite)"]
  Main --> Assets["assets/ (theme.css, theme.js, 13 editorial JPEGs)"]
  Locales["locales/ (en.default.json, de.json)"] --> Layout
  Config["config/ (settings_schema.json, settings_data.json)"] --> Layout
  Demo["demo/ (index.html, product.html)"] --> Assets
```

## File Structure

```text
AsadDevLabs-Shopify-Theme-OS-2.0-/
├── .nojekyll                   # Disables Jekyll on GitHub Pages for .liquid files
├── index.html                  # Redirects GitHub Pages root to ./demo/
├── assets/
│   ├── theme.css               # Complete editorial design system & tokens
│   ├── theme.js                # Zero-dependency storefront & Ajax cart controller
│   └── adl-*.jpg               # 13 bespoke editorial & studio product photos
├── config/
│   ├── settings_data.json      # Default theme settings object
│   └── settings_schema.json    # Theme Editor settings definitions
├── demo/
│   ├── index.html              # Interactive static homepage preview
│   └── product.html            # Interactive static PDP preview
├── layout/
│   ├── password.liquid         # Dev-store password layout
│   └── theme.liquid            # Core storefront layout
├── locales/
│   ├── de.json                 # German translations
│   └── en.default.json         # English default translations
├── preview/
│   ├── demo.gif                # Auto-playing interaction walkthrough
│   └── 01..04-*.png            # High-res showcase gallery stills
├── sections/                   # 23 customizable OS 2.0 sections
├── snippets/                   # 8 LiquidDoc-annotated reusable snippets
├── templates/                  # 9 JSON templates (index, product, password, etc.)
├── LICENSE                     # MIT License
└── README.md
```

## Quick Start / Installation

### Option 1 — Live Static Preview (Zero Setup)
```bash
git clone https://github.com/asadlawliet-ops/AsadDevLabs-Shopify-Theme-OS-2.0-.git
cd AsadDevLabs-Shopify-Theme-OS-2.0-
# Open demo/index.html in your browser
```

### Option 2 — Deploy to a Shopify Store via Shopify CLI
```bash
shopify theme dev --store your-store.myshopify.com
```

To push directly to an unpublished theme slot:
```bash
shopify theme push --store your-store.myshopify.com --unpublished
```

### Option 3 — Validate Theme Structure Locally
```bash
shopify theme check
```

## Customization Guide

| Setting | Where to Edit |
| :--- | :--- |
| Brand logo, favicon, contact email | Theme Editor → **Theme settings → Brand** (`config/settings_schema.json`) |
| Free-shipping threshold | Theme Editor → **Theme settings → Cart** |
| Storefront color & typography tokens | `:root` block in `assets/theme.css` |
| Translations (EN / DE) | `locales/en.default.json` and `locales/de.json` |
| Empty-store showcase switcher | Theme Editor → **Theme settings → SEO & Storefront** |

## About AsadDevLabs

**[AsadDevLabs](https://www.asaddevlabs.site/)** builds fast, conversion-focused Shopify OS 2.0 themes & custom sections, Next.js web applications, custom portals/dashboards, and n8n automations.

Need a bespoke Shopify theme, speed/CRO audit, or custom Liquid architecture for your brand? **[Get in touch →](https://www.asaddevlabs.site/)** · `asadlawliet@gmail.com`

## License

[MIT](LICENSE) © 2026 AsadDevLabs
