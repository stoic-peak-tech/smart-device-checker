import type { PageInfo } from "./extract";

/**
 * A link that opens an email with the product filled in. Nothing is sent until the person sends it.
 * The page address is left out, because store links can carry tracking codes.
 */
export function reportLink(page: PageInfo, answer: string): string {
  const title = page.title.trim().slice(0, 150);
  const body = [
    "What's wrong or missing:",
    "",
    "",
    `Product: ${title}`,
    ...(page.brand ? [`Brand: ${page.brand}`] : []),
    ...(page.model ? [`Model: ${page.model}`] : []),
    `Answer shown: ${answer}`,
  ].join("\r\n");
  return `mailto:support@stoicpeaktech.com?subject=${encodeURIComponent(`Device checker: ${title.slice(0, 80)}`)}&body=${encodeURIComponent(body)}`;
}
