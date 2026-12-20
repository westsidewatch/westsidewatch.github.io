'use strict';
// Compatibility for readers with cached 2026 HTML. New documents contain no promotion.
document.querySelectorAll('.editorial-order,[data-hs-christmas],#festive-order-ended').forEach(el=>el.remove());
