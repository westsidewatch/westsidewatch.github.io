# R20 全系統聯合驗收

Baseline R19: 86d781212177274ee6e3dc97a78714013a5f1f74. Both isolated preview workflows completed successfully (49538013725 / 49538013632).

## Automated acceptance
- Existing fee, postage, carrier, cart, pricing, tax, finance, hosted payment, SQLite API and release tests remain mandatory.
- Chromium, zh-Hant/en, 390/1280 px, built independent site: product selection, quantity/removal, ten-piece custom set, artwork entry, shipping, quote confirmation, Interac simulation, hosted checkout disabled, admin preview and overflow/JS errors.
- Browser fixture uses api(request,{}) only, no credentials, no live POSTs, no external requests. Preview only. No production deployment.
- Fixed shipping demo cash eligibility and added simulated fulfilment. All simulation prices and payment details stay blank.

## Pending evidence
Browser test result and exact deployed revision must be verified from CI before marking R20 accepted. Mobile visual review and additional payment permutations, real D1 concurrency, real provider Sandbox, accessibility audit, MFA/WAF, backup restore, approved policies and operating data remain pending. No launch gate is changed; no production or paid service enabled.
