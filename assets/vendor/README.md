# Vendored libraries

Copied from npm by `node tools/vendor.mjs`. Do not edit these files by hand.

| File | Package | Licence |
|---|---|---|
| gsap.min.js, ScrollTrigger.min.js | gsap 3.15.1 | GSAP Standard License, free to use and redistribute (https://gsap.com/standard-license) |
| aos.min.js, aos.min.css | aos 2.3.4 | MIT (https://github.com/michalsnik/aos) |

`assets/js/main.js` loads them after the page has finished loading, and not at all when the
visitor asks for reduced motion.
