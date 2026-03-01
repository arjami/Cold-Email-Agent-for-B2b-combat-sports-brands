const cheerio = require("cheerio");

const PRODUCT_KEYWORDS = [
  "product",
  "shop",
  "gear",
  "glove",
  "gloves",
  "shin",
  "head",
  "gi",
  "short",
  "shorts",
  "mma",
  "boxing",
];

const SUPPORT_KEYWORDS = [
  "faq",
  "return",
  "returns",
  "sizing",
  "size",
  "warranty",
  "support",
  "help",
  "shipping",
];

function normalizeUrl(baseUrl, href) {
  try {
    const url = new URL(href, baseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return url.toString();
  } catch (error) {
    return null;
  }
}

function discoverUrls(baseUrl, html) {
  const $ = cheerio.load(html || "");
  const productUrls = new Set();
  const supportUrls = new Set();
  const base = new URL(baseUrl);

  $("a[href]").each((_, element) => {
    const href = $(element).attr("href");
    const normalized = normalizeUrl(baseUrl, href);
    if (!normalized) {
      return;
    }
    const url = new URL(normalized);
    if (url.hostname !== base.hostname) {
      return;
    }
    const path = url.pathname.toLowerCase();
    if (PRODUCT_KEYWORDS.some((keyword) => path.includes(keyword))) {
      productUrls.add(url.toString());
    }
    if (SUPPORT_KEYWORDS.some((keyword) => path.includes(keyword))) {
      supportUrls.add(url.toString());
    }
  });

  return {
    productUrls: Array.from(productUrls),
    supportUrls: Array.from(supportUrls),
  };
}

module.exports = {
  discoverUrls,
  PRODUCT_KEYWORDS,
  SUPPORT_KEYWORDS,
};
