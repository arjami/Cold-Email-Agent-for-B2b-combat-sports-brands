const { request } = require("undici");
const { cleanHtmlToText } = require("./textCleaner");
const { discoverUrls } = require("./urlDiscovery");

const MAX_PAGES = 10;
const MAX_PRODUCT_PAGES = 8;
const MAX_SUPPORT_PAGES = 2;
const TIMEOUT_MS = 12000;

async function fetchHtml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await request(url, { signal: controller.signal });
    if (response.statusCode >= 400) {
      return "";
    }
    const body = await response.body.text();
    return body;
  } catch (error) {
    return "";
  } finally {
    clearTimeout(timer);
  }
}

async function crawlLeadSite(website) {
  if (!website) {
    return { pages: [], textChunks: [], evidenceSources: [] };
  }
  const homepageHtml = await fetchHtml(website);
  const discovered = discoverUrls(website, homepageHtml);
  const productUrls = discovered.productUrls.slice(0, MAX_PRODUCT_PAGES);
  const supportUrls = discovered.supportUrls.slice(0, MAX_SUPPORT_PAGES);
  const pagesToFetch = [website, ...productUrls, ...supportUrls].slice(0, MAX_PAGES);

  const pages = [];
  const textChunks = [];
  for (const url of pagesToFetch) {
    const html = url === website ? homepageHtml : await fetchHtml(url);
    const text = cleanHtmlToText(html);
    if (text) {
      pages.push({ url, text });
      textChunks.push(text);
    }
  }

  return {
    pages,
    textChunks,
    evidenceSources: pages.map((page) => page.url),
  };
}

module.exports = { crawlLeadSite, fetchHtml };
