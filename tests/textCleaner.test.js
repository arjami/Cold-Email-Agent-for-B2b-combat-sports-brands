const { cleanHtmlToText } = require("../src/textCleaner");

test("cleanHtmlToText removes scripts and compresses whitespace", () => {
  const html = `
    <html>
      <head><script>console.log('x')</script></head>
      <body>
        <nav>Navigation</nav>
        <div>Durability issues reported</div>
      </body>
    </html>
  `;
  const text = cleanHtmlToText(html);
  expect(text).toBe("Durability issues reported");
});
