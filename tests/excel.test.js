const xlsx = require("xlsx");
const { parseExcel, normalizeRow } = require("../src/excel");

test("parseExcel reads rows from buffer", () => {
  const wb = xlsx.utils.book_new();
  const ws = xlsx.utils.json_to_sheet([
    { Brand: "Alpha", Website: "https://alpha.test" },
    { Brand: "Beta", Website: "https://beta.test" },
  ]);
  xlsx.utils.book_append_sheet(wb, ws, "Sheet1");
  const buffer = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
  const rows = parseExcel(buffer);
  expect(rows).toHaveLength(2);
  expect(rows[0].Brand).toBe("Alpha");
});

test("normalizeRow maps configured columns", () => {
  const row = { Brand: "Alpha", Site: "https://alpha.test", Email: "hello@alpha.test" };
  const mapping = {
    brand: "Brand",
    website: "Site",
    contactEmail: "Email",
  };
  const normalized = normalizeRow(row, mapping);
  expect(normalized.brand).toBe("Alpha");
  expect(normalized.website).toBe("https://alpha.test");
  expect(normalized.contactEmail).toBe("hello@alpha.test");
});
