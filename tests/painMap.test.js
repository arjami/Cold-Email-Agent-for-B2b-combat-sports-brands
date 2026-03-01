const { buildPainMap, validatePainMap } = require("../src/painMap");

test("buildPainMap returns evidence snippets", () => {
  const chunks = ["Customers mention stitching failure and wrist pain."];
  const painMap = buildPainMap(chunks);
  expect(painMap.issues.length).toBeGreaterThan(0);
  expect(validatePainMap(painMap)).toBe(true);
});

test("buildPainMap handles missing evidence", () => {
  const painMap = buildPainMap(["Welcome to our store."]);
  expect(painMap.issues[0].evidence).toBe("not found");
  expect(validatePainMap(painMap)).toBe(true);
});
