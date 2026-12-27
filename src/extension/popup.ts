import { readProduct, type PageInfo } from "../core/extract";
import { alternativesTo, updated } from "../core/data";
import { matchProduct, notesFor, shortName, type Match } from "../core/match";
import { reportLink } from "../core/report";

// The part after # stays in the browser, so the site is not told which device was looked up.
const SITE = "https://stoicpeaktech.com/smart-home/device-checker/";
const main = document.getElementById("main") as HTMLElement;

function el(tag: string, content = "", className = ""): HTMLElement {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className) node.className = className;
  return node;
}

/** Color backs up the words. It never replaces them. */
function tone(answer: string): string {
  if (/^(yes|low|locally)/i.test(answer)) return "good";
  if (/^(no$|high|through the cloud)/i.test(answer)) return "bad";
  return /^not/i.test(answer) ? "" : "mid";
}

function answers(rows: [string, string, string?][]): HTMLElement {
  const dl = el("dl");
  for (const [label, answer, extra] of rows) {
    const row = el("div");
    row.append(el("dt", label), el("dd", extra ? `${answer} ${extra}` : answer, tone(answer)));
    dl.append(row);
  }
  return dl;
}

function link(label: string, hash = "", className = "more"): HTMLElement {
  const a = el("a", label, className) as HTMLAnchorElement;
  a.href = SITE + hash;
  a.target = "_blank";
  a.rel = "noopener";
  return a;
}

function report(page: PageInfo, answer: string): HTMLElement {
  const p = el("p", "Something wrong or missing? ", "report");
  const a = el("a", "Email support") as HTMLAnchorElement;
  a.href = reportLink(page, answer);
  a.target = "_blank";
  a.rel = "noopener";
  p.append(a);
  return p;
}

export function render(match: Match, page: PageInfo | null): Node[] {
  if (!page?.isProduct) {
    return [el("h2", "Open a product page"), el("p", "Go to a smart home product in an online store, then click this button again."), link("Search the full checker")];
  }
  const looking = el("p", `You're looking at: ${shortName(page)}`, "looking");
  switch (match.kind) {
    case "reviewed": {
      const d = match.device;
      const out: Node[] = [
        looking,
        el("p", d.brand, "brand"),
        el("h2", d.name),
        answers([
          ...(d.video_at_home ? [["Video stays at home?", d.video_at_home.verdict] as [string, string]] : []),
          ["Works offline?", d.verdicts.offline],
          ["Lock-in", d.verdicts.lock_in, `(${d.lock_in_points} of 10)`],
          ["Home Assistant", d.verdicts.home_assistant],
        ]),
        el("p", d.summary),
      ];
      for (const h of notesFor(d, page)) out.push(el("p", `Worth knowing: ${h.text}`));
      const others = alternativesTo(d);
      if (others.length) {
        const box = el("div", "", "instead");
        box.append(el("h3", "Similar, with less lock-in"));
        for (const o of others) box.append(link(`${o.brand} ${o.name}`, `#${o.id}`, "other"));
        if (d.alternatives?.note) box.append(el("p", d.alternatives.note, "note"));
        out.push(box);
      }
      if (match.by === "title") out.push(el("p", "Matched by brand and product name. Make sure this is the product you're looking at.", "note"));
      out.push(link("See why, with sources and setup help", `#${d.id}`), report(page, `${d.brand} ${d.name}`));
      return out;
    }
    case "listed":
    case "standard": {
      const standard = match.kind === "listed" ? match.item.standard : match.standard;
      const out: Node[] = [looking];
      if (match.kind === "listed") out.push(el("p", match.item.brand, "brand"), el("h2", `${match.item.model} ${match.item.description}`));
      else out.push(el("h2", `This looks like a ${standard} device`));
      out.push(
        answers([["Works offline?", "Yes"], ["Lock-in", "Low"], ["Home Assistant", "Locally"]]),
        el("p", standard === "Matter"
          ? "Matter devices can connect to Home Assistant without the company's cloud. Some need the maker's app for setup or extra features. If it uses Thread, you also need a Thread border router."
          : `You need a ${standard} radio to connect it to Home Assistant. If you use the maker's own hub or app, its rules apply.`),
        el("p", match.kind === "listed" ? `From the open ${standard} device list, not checked by hand.` : `Based on the listing saying ${standard}, not checked by hand.`, "note"),
      );
      if (standard === "Z-Wave") out.push(el("p", "Z-Wave devices are made for one region. Make sure you buy the US version.", "note"));
      // Steps for this exact model when the site has them. Otherwise the general advice.
      if (match.kind === "listed" && match.item.hasPairingHelp) {
        out.push(link("Pairing help", `#find=${encodeURIComponent(`${match.item.brand} ${match.item.model}`)}`));
      } else {
        out.push(link(`How to pair a ${standard} device`, "#moving"));
      }
      out.push(link("How these answers work", "", "alt"), report(page, match.kind === "listed" ? `${match.item.brand} ${match.item.model}` : `${standard} device`));
      return out;
    }
    default: {
      const read = [page.title.slice(0, 110), page.model && `Model: ${page.model}`].filter(Boolean).join(". ");
      return [
        el("h2", "Not sure about this one"),
        el("p", "It isn't in the checker yet, or the listing doesn't say enough to match it."),
        ...(read ? [el("p", `Read from the page: ${read}`, "note")] : []),
        link("Search the full checker"),
        report(page, "Not sure about this one"),
      ];
    }
  }
}

const GIVE_UP_AFTER = 6000;
const wait = (ms: number) => new Promise<null>((done) => setTimeout(() => done(null), ms));

/**
 * Reads the page as soon as the product is there.
 * Waiting for the whole page can take very long in Firefox, because stores keep loading ads after the product shows.
 */
async function readPage(tabId: number): Promise<PageInfo | null> {
  const end = Date.now() + GIVE_UP_AFTER;
  let latest: PageInfo | null = null;
  while (Date.now() < end) {
    const read = chrome.scripting
      .executeScript({ target: { tabId }, func: readProduct, injectImmediately: true })
      .then(([r]) => r?.result ?? null);
    const page = await Promise.race([read, wait(end - Date.now())]);
    if (page) latest = page;
    if (page?.loaded === "complete" || (page?.isProduct && page.loaded === "interactive")) return page;
    await wait(200);
  }
  return latest;
}

async function init(): Promise<void> {
  let page: PageInfo | null = null;
  let tooSlow = false;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id !== undefined) {
      page = await readPage(tab.id);
      tooSlow = !page?.isProduct && page?.loaded !== "complete";
    }
  } catch {
    // Pages like chrome:// can't be read.
  }
  if (tooSlow) {
    main.replaceChildren(el("h2", "This page is still loading"), el("p", "Wait for it to finish, then click this button again."), link("Search the full checker"));
    return;
  }
  const day = new Date(`${updated}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  main.replaceChildren(...render(page ? matchProduct(page) : { kind: "none" }, page), el("p", `Device data from ${day}`, "data-date"));
}

init().catch((error: unknown) => {
  console.error(error);
  main.replaceChildren(el("h2", "Something went wrong"), el("p", "Close this and try again. If it keeps happening, search the full checker instead."), link("Search the full checker"));
});
