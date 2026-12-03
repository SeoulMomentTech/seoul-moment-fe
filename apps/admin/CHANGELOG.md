# Changelog

All notable changes to `@seoul-moment/admin` are documented here.

## 0.5.0 — 2026-12-02

### Features

- Add admin signup approval flow (`7a042ac6`)
- Add the admin role settings page (`8f5d88bc`)
- Allow deleting a shipment bundle from its drawer (`8be163be`)
- Group order, shipment, and refund pages under one order menu (`23319b54`)
- Add the cancel/refund history page (`567a6b07`)
- Add shipment management page and unify drawer form controls (`4ca088ff`)
- Enable delivery, refund, and event history tabs in the order drawer (`58d5c14b`)
- Add shipment, refund, and order fulfillment admin API services (`d3cda565`)
- Add shipping policy settings with international discount switch (`33b3d2b3`)
- Add order and purchase management page (`6813b622`)
- Add order, shipping policy, and member admin API services (`bf2355c9`)

### Fixes

- Hide cancel-request withdraw button once a refund exists (`0e9edc22`)
- Match Switch state styles to Radix data-state attributes (`b51a317c`)
- Let Button asChild style the child itself so the whole button is clickable (`7d8fba52`)

## 0.4.1 — 2026-10-20

### Fixes

- Send null discountPrice when cleared on product item edit (`c93cf76b`)
- Raise image upload timeout to 120s (`0dd90951`)

## 0.4.0 — 2026-10-07

### Features

- Duplicate product variants and block duplicate SKUs/options (`f2a5d499`)

### Other

- Split design tokens into tokens.css (`aa6ed6b4`)

## 0.3.0 — 2026-09-17

### Features

- Build dashboard home as a hub of management cards (`794ee23c`)

## 0.2.0 — 2026-09-16

### Features

- Add service member list and detail pages (`51f899f8`)
- Add member list and summary API services (`26e7793c`)

### Fixes

- Stop wide tables from overflowing the page (`8377f27a`)

## 0.1.1 — 2026-09-14

No functional changes in this release — no `apps/admin/src/**` path changed. The shared
pnpm catalog moved `@tanstack/react-query` from `^5.90.6` to `^5.102.8`, which admin
consumes via `catalog:stable`, so its build output changes even though its source does not.

## 0.1.0 — 2026-08-27

First tagged release. Establishes the versioning baseline for `@seoul-moment/admin`;
everything up to this point shipped through untagged `develop` → `main` promotions.

No functional changes in this release — no `apps/admin/src/**` path changed. The only
admin-scoped edit moves its dependency declarations onto the shared pnpm catalog.

### Other

- Centralize shared versions in a pnpm catalog (`1459e29`)
