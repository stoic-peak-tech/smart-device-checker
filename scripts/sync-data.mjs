// Copies the device data from the website repo. The website is the only place to edit it.
// Usage: npm run sync-data            (from the site's main branch on GitHub)
//        npm run sync-data -- ../site (from a local copy)
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const files = {
  "src/data/devices.json": "src/data/devices.json",
  "public/data/device-index.json": "src/data/device-index.json",
  "public/data/LICENSES.txt": "public/LICENSES.txt",
};
const local = process.argv[2];
const remote = "https://raw.githubusercontent.com/stoic-peak-tech/stoicpeaktech-site/main/";

for (const [from, to] of Object.entries(files)) {
  let text;
  if (local) text = await readFile(path.join(local, from), "utf8");
  else {
    const res = await fetch(remote + from);
    if (!res.ok) throw new Error(`${from}: ${res.status}`);
    text = await res.text();
  }
  if (to.endsWith(".json")) JSON.parse(text);
  await mkdir(path.dirname(to), { recursive: true });
  await writeFile(to, text);
  console.log(`${to} (${Math.round(text.length / 1024)} KB)`);
}
