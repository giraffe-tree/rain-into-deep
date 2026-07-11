import { cp, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(process.cwd());
const dist = resolve(root, "dist");

await rm(dist, { recursive: true, force: true });
await mkdir(resolve(dist, "server"), { recursive: true });
await mkdir(resolve(dist, "assets"), { recursive: true });

await Promise.all([
  cp(resolve(root, "index.html"), resolve(dist, "index.html")),
  cp(resolve(root, "styles.css"), resolve(dist, "styles.css")),
  cp(resolve(root, "app.js"), resolve(dist, "app.js")),
  cp(resolve(root, "assets", "rain-campus.png"), resolve(dist, "assets", "rain-campus.png")),
  cp(resolve(root, "assets", "act-one"), resolve(dist, "assets", "act-one"), { recursive: true }),
  cp(resolve(root, "assets", "act-two"), resolve(dist, "assets", "act-two"), { recursive: true }),
  cp(resolve(root, "assets", "act-three"), resolve(dist, "assets", "act-three"), { recursive: true }),
  cp(resolve(root, "worker.js"), resolve(dist, "server", "index.js")),
]);

console.log("Static site build complete: dist/");
