export interface PageInfo {
  title: string;
  brand: string;
  model: string;
  isProduct: boolean;
  /** How far the page has loaded when it was read. */
  loaded: DocumentReadyState;
}

/** Runs inside the store page, so it must be fully self-contained. It only reads. */
export function readProduct(): PageInfo {
  const text = (el: Element | null | undefined) => (el?.textContent ?? "").replace(/[\u200e\u200f]/g, "").replace(/\s+/g, " ").trim();
  const asText = (v: unknown): string =>
    typeof v === "string" || typeof v === "number" ? String(v).trim()
    : Array.isArray(v) ? asText(v[0])
    : v && typeof v === "object" ? asText((v as { name?: unknown }).name)
    : "";

  // Most stores describe the product in a standard block meant for search engines.
  type Node = Record<string, unknown>;
  const products: Node[] = [];
  const walk = (v: unknown, depth: number): void => {
    if (depth > 4 || !v || typeof v !== "object") return;
    if (Array.isArray(v)) return v.forEach((x) => walk(x, depth + 1));
    const n = v as Node;
    const types = ([] as unknown[]).concat(n["@type"] ?? []);
    if (types.some((t) => t === "Product" || t === "ProductGroup")) products.push(n);
    walk(n["@graph"], depth + 1);
    walk(n["mainEntity"], depth + 1);
  };
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    try {
      walk(JSON.parse(s.textContent ?? ""), 0);
    } catch {
      // A broken block on the page is not our problem.
    }
  });
  const product = products[0];

  // Amazon keeps the details in tables and bullet lists.
  const labelled = (labels: RegExp): string => {
    for (const row of Array.from(document.querySelectorAll("#prodDetails tr, #productOverview_feature_div tr, #technicalSpecifications_feature_div tr"))) {
      const cells = row.querySelectorAll("th, td");
      if (cells.length >= 2 && labels.test(text(cells[0]))) return text(cells[1]);
    }
    for (const li of Array.from(document.querySelectorAll("#detailBullets_feature_div li"))) {
      const [label = "", ...rest] = text(li).split(":");
      if (rest.length && labels.test(label.trim())) return rest.join(":").trim();
    }
    return "";
  };
  const byline = text(document.querySelector("#bylineInfo")).replace(/^(visit the|brand:)\s*/i, "").replace(/\s*store$/i, "");

  const amazonTitle = text(document.querySelector("#productTitle"));
  const isProduct = Boolean(amazonTitle || product || document.querySelector('meta[property="og:type"][content="product"]'));
  return {
    title: amazonTitle || asText(product?.["name"]) || text(document.querySelector("h1")),
    brand: labelled(/^brand( name)?$/i) || byline || asText(product?.["brand"]),
    model: labelled(/^(item )?model number$/i) || asText(product?.["model"]) || asText(product?.["mpn"]),
    isProduct,
    loaded: document.readyState,
  };
}
