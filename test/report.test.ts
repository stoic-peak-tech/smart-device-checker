import { describe, expect, it } from "vitest";
import type { PageInfo } from "../src/core/extract";
import { reportLink } from "../src/core/report";

const page = { title: "Plug & Go 50% off? #1 Smart Plug", brand: "Acme", model: "AB-1", isProduct: true } as PageInfo;

describe("reportLink", () => {
  it("fills in the product and survives special characters", () => {
    const url = new URL(reportLink(page, "Not sure"));
    expect(url.pathname).toBe("support@stoicpeaktech.com");
    expect(url.searchParams.get("subject")).toBe("Device checker: Plug & Go 50% off? #1 Smart Plug");
    expect(url.searchParams.get("body")).toBe("What's wrong or missing:\r\n\r\n\r\nProduct: Plug & Go 50% off? #1 Smart Plug\r\nBrand: Acme\r\nModel: AB-1\r\nAnswer shown: Not sure");
  });
  it("leaves out what the page didn't say", () => {
    expect(decodeURIComponent(reportLink({ ...page, brand: "", model: "" }, "Not sure"))).not.toMatch(/Brand:|Model:/);
  });
});
