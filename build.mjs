import { cpSync, mkdirSync, rmSync, existsSync } from "node:fs";
const out = "dist";
rmSync(out, { recursive: true, force: true });
mkdirSync(out + "/vendor", { recursive: true });
mkdirSync(out + "/fonts", { recursive: true });
for (const p of ["index.html", "css", "js", "images"]) if (existsSync(p)) cpSync(p, out + "/" + p, { recursive: true });
const nm = "node_modules/";
const copy = {
  "vendor/gsap.min.js": "gsap/dist/gsap.min.js",
  "vendor/ScrollTrigger.min.js": "gsap/dist/ScrollTrigger.min.js",
  "vendor/lenis.min.js": "lenis/dist/lenis.min.js",
  "vendor/matter.min.js": "matter-js/build/matter.min.js",
  "fonts/schibsted-grotesk-wght.woff2": "@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2",
  "fonts/martian-mono-wght.woff2": "@fontsource-variable/martian-mono/files/martian-mono-latin-wght-normal.woff2",
};
for (const [to, from] of Object.entries(copy)) cpSync(nm + from, out + "/" + to);
console.log("built", Object.keys(copy).length, "npm files into dist/");
