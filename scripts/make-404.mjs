// Hosts such as GitHub Pages serve `404.html` for unknown paths, while
// Cloudflare Pages serves it for a direct `/404` request. Making it an exact
// copy of the built SPA shell lets the router render the real 404 page (and
// keeps deep links like `/projects/foo` working on GitHub Pages too).
import { copyFileSync } from "node:fs";
import { resolve } from "node:path";

const dist = resolve(process.cwd(), "dist");
copyFileSync(resolve(dist, "index.html"), resolve(dist, "404.html"));
console.log("created dist/404.html from dist/index.html");
