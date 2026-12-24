// Firefox build: the same files as Chrome and Edge. Only the manifest differs.
// Firefox needs an add-on id and a statement about data collection.
import { cp, readFile, rm, writeFile } from "node:fs/promises";
import "./build.mjs";

await rm("dist-firefox", { recursive: true, force: true });
await cp("dist", "dist-firefox", { recursive: true });

const manifest = JSON.parse(await readFile("dist-firefox/manifest.json", "utf8"));
manifest.browser_specific_settings = {
  gecko: {
    id: "smart-device-checker@stoicpeaktech.com",
    strict_min_version: "140.0",
    data_collection_permissions: { required: ["none"] },
  },
};
await writeFile("dist-firefox/manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
console.log("Built to dist-firefox/. Load it at about:debugging (This Firefox > Load Temporary Add-on > manifest.json).");
