const cheerio = require("cheerio");

function cleanHtmlToText(html) {
  if (!html) {
    return "";
  }
  const $ = cheerio.load(html);
  $("script, style, nav, footer, header, noscript, svg, img").remove();
  const text = $("body").text();
  return text.replace(/\s+/g, " ").trim();
}

module.exports = { cleanHtmlToText };
