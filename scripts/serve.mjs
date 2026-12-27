// Zero-dependency local server for development and the browser test.
//
//   npm run serve:node          # http://127.0.0.1:8000/
//   PORT=3000 npm run serve:node
//
// Reuses the desktop app's loopback static server (electron/static-server.cjs)
// instead of `npx serve`, so serving mlbox never downloads an unpinned package
// and behaves exactly like the packaged app. Loopback only: to expose it on
// your LAN deliberately, use `npm run serve:lan` (Python) instead.

import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { createStaticServer } = require("../electron/static-server.cjs");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT) || 8000;

createStaticServer(root).listen(port, "127.0.0.1", () => {
  console.log(`mlbox at http://127.0.0.1:${port}/  (Ctrl+C to stop)`);
});
