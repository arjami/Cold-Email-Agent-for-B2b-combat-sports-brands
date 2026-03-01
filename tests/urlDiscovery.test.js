const { discoverUrls } = require("../src/urlDiscovery");

test("discoverUrls finds product and support pages", () => {
  const html = `
    <a href="/products/gloves">Gloves</a>
    <a href="/faq">FAQ</a>
    <a href="https://example.com/returns">Returns</a>
    <a href="https://other.com/shop">Other</a>
  `;
  const { productUrls, supportUrls } = discoverUrls("https://example.com", html);
  expect(productUrls).toEqual(["https://example.com/products/gloves"]);
  expect(supportUrls.sort()).toEqual([
    "https://example.com/faq",
    "https://example.com/returns",
  ]);
});
