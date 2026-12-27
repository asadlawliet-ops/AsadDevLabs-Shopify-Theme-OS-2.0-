<div align="center">

# AsadDevLabs Theme | Shopify OS 2.0 (Material Design 3)

**A luxury wellness Shopify Online Store 2.0 theme built on official Google Material Design 3 Light Cream and Dark Obsidian tokens, restrained Swiss-Bauhaus geometry, native Liquid sections, and a unified zero-dependency Ajax Cart Drawer.**

Built and maintained by **[AsadDevLabs](https://www.asaddevlabs.site/)** · MIT License

![Shopify OS 2.0](https://img.shields.io/badge/Shopify-OS%202.0-0e0e0e)
![Design System](https://img.shields.io/badge/Design-Material%203%20%C3%97%20Bauhaus-7e4d2d)
![Liquid](https://img.shields.io/badge/Liquid-23%20Sections-cf632a)
![Zero Dependencies](https://img.shields.io/badge/JS-Zero%20Dependencies-0e0e0e)
![Locales](https://img.shields.io/badge/Locales-EN%20%7C%20DE-7e4d2d)
![License](https://img.shields.io/badge/license-MIT-0e0e0e)

**[Live Demo →](https://asadlawliet-ops.github.io/AsadDevLabs-Shopify-Theme-OS-2.0-/)** · **[Product Page →](https://asadlawliet-ops.github.io/AsadDevLabs-Shopify-Theme-OS-2.0-/demo/product.html)** · **[About Page →](https://asadlawliet-ops.github.io/AsadDevLabs-Shopify-Theme-OS-2.0-/demo/about.html)** · **[AsadDevLabs](https://www.asaddevlabs.site/)**

</div>

<br/>

### Live Interaction Preview

![AsadDevLabs Shopify OS 2.0 Material Design 3 interactive walkthrough](preview/demo.gif)

> **Try it locally:** Open `demo/index.html` in any browser with zero build step and zero backend required.

---

## Visual Gallery

| Light Cream M3 Hero & Header | Dark Obsidian M3 3-Step Ritual |
| :---: | :---: |
| ![Light Cream M3 Hero](preview/01-home-hero.png) | ![Dark Obsidian M3 Ritual](preview/02-home-ritual.png) |
| **Material 3 Product Detail Page (PDP)** | **Unified Light M3 Ajax Cart Drawer** |
| ![Material 3 Product Detail Page](preview/03-product-pdp.png) | ![Unified Light M3 Ajax Cart Drawer](preview/04-cart-drawer.png) |

---

## What It Solves

- **Zero app bloat, instant paint:** Built entirely with native Shopify Liquid, compiled Google Material Design 3 CSS custom properties (`assets/asad-m3-tokens.css`), and a single deferred vanilla JS bundle (`assets/theme.js` with zero jQuery, zero React, and zero paid third-party slider or cart apps).
- **Light Cream primary polarity with Dark Obsidian accent bands:** Pairs Warm Cream (`#fffbf0`), Warm Sand (`#f2e5d0`), and Espresso Brown (`#7e4d2d`) surfaces with deliberate Dark Obsidian (`#0e0e0e` + `#de9662` Tan) sections for the announcement ticker, 3-step ritual scrollytelling band, accent review card, and footer, all WCAG AA/AAA contrast audited.
- **Viewport-disciplined above-the-fold framing:** Locked hero (`100svh`), compact 4-card product rows, and a laptop-tuned PDP keep the hero headline, primary CTAs, product cards, and PDP Add-to-Cart row cleanly visible above the fold on 1080p desktop viewports (`1536×705` at 125% scaling and `1440×900`) alongside a clean visible Material 3 scrollbar.
- **Unified Light M3 Ajax Cart Drawer:** Shares the Material 3 modal side-sheet architecture of [Shopify-OS-2.0-Ajax-Cart-Drawer](https://github.com/asadlawliet-ops/Shopify-OS-2.0-Ajax-Cart-Drawer), featuring a tonal free-shipping card that turns M3 green on unlock, interactive pill `- 1 +` steppers and `Remove` wired to `/cart/change.js`, and a sticky Warm Sand subtotal footer.
- **Dev-store resilient:** Ships with complete empty-catalog showcases (`home-showcase`, `product-showcase`), a Material 3 Single-Select Segmented switcher, a password-gate storefront (`templates/password.json`), and a graceful 404 fallback so fresh stores never hit dead-ends.

## Features

| Feature | Details |
| --- | --- |
| **Official Material 3 + Bauhaus System** | Compiled `asad-m3-tokens.css`, `Outfit` (600/700/800) headlines, `Roboto` UI copy, `JetBrains Mono` metrics/indices, pill buttons, expressive `28px 28px 28px 8px` cards, 4-tone structural hairlines, and ultra-muted flat-matte Bauhaus geometric accents |
| **Floating Pill Nav & M3 Search** | Flush top-left `A°` monogram corner tab paired with a unified top-right Material 3 segmented pill dock (pages + Search + Account + Cart) and a live Predictive Search overlay (`/search/suggest.json` + instant static demo search with quick-add) |
| **24 Modular OS 2.0 Sections** | Hero, marquee ticker, editorial manifesto, featured collection, sticky Dark Obsidian 3-step ritual, testimonial rail, digital spotlight, rotating guarantee seal, newsletter, full PDP, dedicated About page (`templates/page.about.json`), comparison matrix, FAQ accordion, password gate, search, cart, and 404 |
| **Unified Ajax Cart Drawer** | Live free-shipping progress bar with unlocked green state, header + drawer item counts, interactive `- 1 +` pill steppers and `Remove` via `/cart/change.js`, XSS-safe DOM rendering (`createElement` + `textContent`), plus offline local cart state for static demos |
| **High-Converting PDP** | Scroll-snap media gallery with counter, color swatches, bundle option cards with dynamic compare-at savings, live dispatch ETA countdown, sticky ATC bar, and collapsible detail tabs |
| **Multi-Language i18n** | English (`en.default.json`) default with full German (`de.json`) locale file ready for Shopify Markets |
| **SEO, Accessibility & Theme Check** | Open Graph, Twitter cards, JSON-LD `Organization`/`WebSite`/`Product` schemas, skip-to-content link, semantic `<details>` accordions, `fetchpriority="high"` LCP hero image, and 0 errors in `shopify theme check` |

## Architecture

```mermaid
flowchart LR
  Tokens["assets/asad-m3-tokens.css"] --> CSS["assets/theme.css"]
  Layout["layout/theme.liquid"] --> Header["sections/header.liquid"]
  Layout --> Main["templates/*.json (23 Sections)"]
  Layout --> Footer["sections/footer.liquid"]
  Layout --> Drawer["snippets/cart-drawer.liquid"]
  Main --> Snippets["snippets/ (product-card, seo-meta, logo, icon-sprite)"]
  Main --> Assets["assets/ (theme.css, theme.js, monograms, 13 JPEGs)"]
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
│   ├── asad-m3-tokens.css      # Compiled official AsadDevLabs Material Design 3 tokens
│   ├── theme.css               # Light Cream + Dark Obsidian M3 storefront & cart styles
│   ├── theme.js                # Zero-dependency storefront & /cart/change.js controller
│   ├── asad-logo-dark.png      # Official A° monogram for light surfaces
│   ├── asad-logo-light.png     # Official A° monogram for dark obsidian surfaces
│   └── adl-*.jpg               # 13 bespoke editorial & studio product photos
├── config/
│   ├── settings_data.json      # Default theme settings object
│   └── settings_schema.json    # Theme Editor settings definitions (v2.0.0)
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

### Option 1: Live Static Preview (Zero Setup)
```bash
git clone https://github.com/asadlawliet-ops/AsadDevLabs-Shopify-Theme-OS-2.0-.git
cd AsadDevLabs-Shopify-Theme-OS-2.0-
# Open demo/index.html in your browser
```

### Option 2: Deploy to a Shopify Store via Shopify CLI
```bash
shopify theme dev --store your-store.myshopify.com
```

To push directly to an unpublished theme slot:
```bash
shopify theme push --store your-store.myshopify.com --unpublished
```

### Option 3: Validate Theme Structure Locally
```bash
shopify theme check
```

## Customization Guide

| Setting | Where to Edit |
| :--- | :--- |
| Brand logo, favicon, contact email | Theme Editor → **Theme settings → Brand** (`config/settings_schema.json`) |
| Free-shipping threshold | Theme Editor → **Theme settings → Cart** |
| Official M3 palette & typography tokens | `assets/asad-m3-tokens.css` and `:root` bridge in `assets/theme.css` |
| Translations (EN / DE) | `locales/en.default.json` and `locales/de.json` |
| Empty-store showcase switcher | Theme Editor → **Theme settings → SEO & Storefront** |

## About AsadDevLabs

**[AsadDevLabs](https://www.asaddevlabs.site/)** builds fast, conversion-focused Shopify OS 2.0 themes and custom sections, Next.js web applications, custom client portals, and n8n commerce automations.

Need a bespoke Shopify theme, speed/CRO audit, or custom Liquid architecture for your brand? **[Get in touch →](https://www.asaddevlabs.site/)** · `asadlawliet@gmail.com`

## License

[MIT](LICENSE) © 2026 AsadDevLabs
