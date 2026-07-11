import { cp, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(process.cwd());
const dist = resolve(root, "dist");

await rm(dist, { recursive: true, force: true });
await mkdir(resolve(dist, "server"), { recursive: true });
await mkdir(resolve(dist, "client", "assets"), { recursive: true });

await Promise.all([
  cp(resolve(root, "index.html"), resolve(dist, "client", "index.html")),
  cp(resolve(root, "styles.css"), resolve(dist, "client", "styles.css")),
  cp(resolve(root, "app.js"), resolve(dist, "client", "app.js")),
  cp(resolve(root, "audio.js"), resolve(dist, "client", "audio.js")),
  cp(resolve(root, "acts-four-seven.css"), resolve(dist, "client", "acts-four-seven.css")),
  cp(resolve(root, "acts-four-seven.js"), resolve(dist, "client", "acts-four-seven.js")),
  cp(resolve(root, "assets", "rain-campus.png"), resolve(dist, "client", "assets", "rain-campus.png")),
  cp(resolve(root, "assets", "act-one"), resolve(dist, "client", "assets", "act-one"), { recursive: true }),
  cp(resolve(root, "assets", "act-two"), resolve(dist, "client", "assets", "act-two"), { recursive: true }),
  cp(resolve(root, "assets", "act-three"), resolve(dist, "client", "assets", "act-three"), { recursive: true }),
  cp(resolve(root, "assets", "act-four"), resolve(dist, "client", "assets", "act-four"), { recursive: true }),
  cp(resolve(root, "assets", "act-five"), resolve(dist, "client", "assets", "act-five"), { recursive: true }),
  cp(resolve(root, "assets", "act-six"), resolve(dist, "client", "assets", "act-six"), { recursive: true }),
  cp(resolve(root, "assets", "act-seven"), resolve(dist, "client", "assets", "act-seven"), { recursive: true }),
  cp(resolve(root, "worker.js"), resolve(dist, "server", "index.js")),
]);

console.log("Static site build complete: dist/");
