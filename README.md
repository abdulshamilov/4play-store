# 4PLAY Store

React / TypeScript / Vite storefront. The live catalogue is served by the existing Django backend, from a safe retail export of the read-only MoySklad cache. This repository contains no MoySklad credentials or customer database.

Features: live stock and size options, retail prices per variant, category/brand/size search, favorites, stock-limited cart, WhatsApp enquiry, original 4PLAY identity, accessible contact dialogs and installable PWA. Checkout prepares an enquiry for the customer to send; it does not charge a card or create documents in MoySklad.

## Local development

Use Node 22+ and `npm ci`, then `npm run dev`. The Vite development proxy expects Django at `http://127.0.0.1:18797`; `/api/store/*` is forwarded to `/store/api/store/*`.

## Vercel

`npm run build` produces `dist/`. `vercel.json` proxies the public catalogue and original images through the existing HTTPS Django service; all account credentials stay on that server. Client application links use the backend's canonical absolute URL.

## Existing 4PLAY server

Run `npm run build -- --base /club-preview/store/` and publish `dist/` as `/opt/4play-django/store_dist/`. Django serves deep links and the public API at `/club-preview/store/`. Preserve the existing CRM and stock-search deployments.

The companion Django repository is `abdulshamilov/4play-club-django`. Its `sync_store_catalog` command publishes only stocked models, available sizes and the retail price type. Source stocks refresh hourly; the export timer checks for a new snapshot every minute. Product photos are cached as their original bytes.

The manifest and service worker use the deployment base path, including `/club-preview/store/`. Supported Android browsers offer their native installation prompt. iOS presents the normal Share → Add to Home Screen steps; websites cannot bypass that system confirmation.
