import { devices, listed, type Device, type Listed } from "./data";
import { rules } from "./rules";

export interface Product {
  title: string;
  brand?: string;
  model?: string;
}
export type Match =
  | { kind: "reviewed"; device: Device; by: "model" | "title" }
  | { kind: "listed"; item: Listed }
  | { kind: "standard"; standard: "Zigbee" | "Z-Wave" | "Matter" }
  | { kind: "none" };

const squash = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const WIFI = /\bwi-?fi\b/i;
// Bulb shapes, resolutions and ratings look like model numbers but aren't.
const NOT_A_MODEL = /^(a19|a21|b1[0-2]|br\d+|par\d+|st\d+|gu10|e\d\d|\d+(p|w|k|a|v|ghz|hz|mah|gb|amp|ft|in|pack|count|series|lr|mp|lm|h|m))$/;
const ACCESSORY = /\b(mount|bracket|case|cover|skins?|solar panel|charger|charging|replacement(?! (smart )?(deadbolt|lock))|wall ?plate|wedge|battery pack|rechargeable battery|power adapter|cable|cord|yard signs?|stickers?|holder|protector|lens)\b/i;
const HUB = /\b(adapter|stick|dongle|gateway|controller)\b|\bhub\b(?! (is )?(required|needed))/i;

// Things that control or bridge Matter devices, and kinds where Matter covers little or nothing of what the product does.
const MATTER_BRIDGE = /\b(hub|bridge|gateway|controller|router|border router|speaker|display|tv|stick|dongle|adapter)\b/i;
// The product may only get Matter through a separate hub, or not have it yet.
const MATTER_UNCLEAR = /(?<!\bno (\w+ )?)\bhubs? (is |are )?(required|needed)|\b(requires?|needs?|via|through|with) (an? |the )?(\w+ )?(hub|bridge|gateway)\b|matter[- ](ready|upgrad\w+)|\b(coming soon|camera|cam|doorbell|vacuum|robot|refrigerator|washer|dryer)\b|(not|without|doesn't) (support |work with )?matter/i;

/** The part of a title that names the product, before the feature list starts. */
function head(title: string): string {
  const afterBrand = title.replace(/^([\w.& ]{2,20}?) - /, "$1 ");
  return afterBrand.split(/[,|(—–:+]| - | with /i)[0] ?? "";
}

/** Put the brand first when the store keeps it out of the product name. A later mention, as in "with eufy App", doesn't count. */
function fullTitle(p: Product): string {
  const title = p.title.replace(/[\u200e\u200f®™]/g, "").replace(/\s+/g, " ").trim();
  const brand = p.brand?.trim();
  return brand && !squash(head(title)).includes(squash(brand)) ? `${brand} ${title}` : title;
}

/** A short name for the product on the page, so the shopper can see what was read. */
export function shortName(p: Product): string {
  const name = fullTitle(p).replace(/^([\w.& ]{2,20}?) - /, "$1 ").split(/,\s|\s[|–—]\s|\s-\s/)[0]?.trim() ?? "";
  return name.length > 80 ? `${name.slice(0, 80).replace(/\s+\S*$/, "")}…` : name;
}

// Water ratings, video formats, Wi-Fi speeds and Amazon's own product codes also mix letters and numbers.
const ALSO_NOT_A_MODEL = /^(ip\d\d|h26\d|a[cx]\d+|usb\d+|b0[a-z0-9]{8})$/;

/**
 * The notes worth showing for the product on the page.
 * A note about certain models is left out only when the page clearly names a different one. If we can't tell, it stays.
 * A note with title words, such as "lock", is shown only when the title has one of them.
 */
export function notesFor(device: Device, p: Product): Device["history"] {
  const text = `${fullTitle(p)} ${p.model ?? ""}`;
  // Packs add a number on the end, as in EP25P4.
  const names = (model: string) =>
    new RegExp(`(^|[^a-z0-9])${model.replace(/[^a-z0-9]+/gi, "[ -]?")}(p\\d+)?($|[^a-z0-9])`, "i").test(text);
  const namesAModel = text
    .split(/[\s,()|/]+/)
    .map(squash)
    .some((w) => /^[a-z]{1,4}\d{2,4}[a-z0-9]*$/.test(w) && !NOT_A_MODEL.test(w) && !ALSO_NOT_A_MODEL.test(w));
  const title = fullTitle(p);
  const hasWord = (word: string) => new RegExp(`\\b${word}s?\\b`, "i").test(title);
  return device.history.filter(
    (h) => (!h.models || h.models.some(names) || !namesAModel) && (!h.title_words || h.title_words.some(hasWord)),
  );
}

function sharesBrand(brand: string, title: string): boolean {
  const words = new Set(title.toLowerCase().split(/[^\p{L}\p{N}]+/u));
  const first = brand.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1);
  return first.some((w) => words.has(w)) || (squash(brand).length > 4 && squash(title).includes(squash(brand)));
}

export function matchProduct(p: Product): Match {
  const title = fullTitle(p);
  if (!title || ACCESSORY.test(head(title))) return { kind: "none" };

  const codes = [p.model ?? "", ...title.split(/[\s,()|/]+/)]
    .map(squash)
    .filter((w) => w.length >= 4 && /\d/.test(w) && !NOT_A_MODEL.test(w));
  // Finish codes are often stuck on the end, as in BE469ZPVCAM716.
  const hasModel = (model: string, prefixFrom: number) => {
    const m = squash(model);
    return m.length >= 4 && /\d/.test(m) && codes.some((c) => c === m || (m.length >= prefixFrom && /[a-z]/.test(m) && c.startsWith(m)));
  };

  // 1. An exact model number, from a brand that agrees with the title.
  for (const device of devices) {
    if ([...device.models, ...(device.more_models ?? [])].some((m) => hasModel(m, 5)) && sharesBrand(device.brand, title)) {
      // Bluetooth and Wi-Fi versions of a lock have their own answer. So does the Z-Wave one.
      if (rules[device.id]?.not?.test(title)) continue;
      return { kind: "reviewed", device, by: "model" };
    }
  }
  const found = listed
    .filter((i) => hasModel(i.model, 6) && sharesBrand(i.brand, title))
    .sort((a, b) => b.model.length - a.model.length)[0];
  if (found) return { kind: "listed", item: found };

  // 2. Brand plus product words. Two possible entries means we don't know.
  const hits = devices.filter((d) => {
    const r = rules[d.id];
    return r && r.brand.test(title) && r.need.test(title) && !r.not?.test(title);
  });
  if (hits.length === 1 && hits[0]) return { kind: "reviewed", device: hits[0], by: "title" };

  // 3. The title names the standard. Skip hubs and radios, and anything that also uses Wi-Fi.
  if (/z-?wave|zigbee/i.test(title) && !WIFI.test(title) && !HUB.test(head(title))) {
    return { kind: "standard", standard: /z-?wave/i.test(title) ? "Z-Wave" : "Zigbee" };
  }
  // Matter works over Wi-Fi too. "No matter the weather" isn't a standard, so the capital letter counts.
  if (/\bM(atter|ATTER)\b/.test(title) && !MATTER_UNCLEAR.test(title) && !MATTER_BRIDGE.test(head(title))) {
    return { kind: "standard", standard: "Matter" };
  }
  return { kind: "none" };
}
