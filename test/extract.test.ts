// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { readProduct } from "../src/core/extract";

const page = (html: string) => { document.body.innerHTML = html; };
beforeEach(() => { document.head.innerHTML = ""; });

describe("readProduct", () => {
  it("reads an Amazon page with a details table", () => {
    page(`<span id="productTitle">  Smart Plug HS103P4, 4-Pack </span><a id="bylineInfo">Visit the Kasa Smart Store</a>
      <div id="prodDetails"><table><tr><th> Item model number </th><td> \u200eHS103P4 </td></tr></table></div>`);
    expect(readProduct()).toMatchObject({ title: "Smart Plug HS103P4, 4-Pack", brand: "Kasa Smart", model: "HS103P4", isProduct: true });
  });
  it("reads an Amazon page with a bullet list", () => {
    page(`<span id="productTitle">Outdoor 4</span><a id="bylineInfo">Brand: Blink</a>
      <div id="detailBullets_feature_div"><ul><li><span>Item model number \u200f : \u200e </span><span>BCM00700U</span></li></ul></div>`);
    expect(readProduct()).toMatchObject({ brand: "Blink", model: "BCM00700U" });
  });
  it("reads the standard product block other stores use", () => {
    page(`<script type="application/ld+json">{bad json</script>
      <script type="application/ld+json">{"@graph":[{"@type":"BreadcrumbList"},{"@type":"Product","name":"Caseta Dimmer","brand":{"@type":"Brand","name":"Lutron"},"model":"PD-6WCL-BL"}]}</script>`);
    expect(readProduct()).toMatchObject({ title: "Caseta Dimmer", brand: "Lutron", model: "PD-6WCL-BL", isProduct: true });
  });
  it("says when a page is not a product", () => {
    page(`<h1>Smart home news</h1>`);
    expect(readProduct().isProduct).toBe(false);
  });
});
