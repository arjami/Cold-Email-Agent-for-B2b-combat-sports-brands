const xlsx = require("xlsx");

function parseExcel(buffer) {
  const workbook = xlsx.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    return [];
  }
  const sheet = workbook.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet, { defval: "" });
  return rows;
}

function normalizeRow(row, mapping) {
  return {
    brand: row[mapping.brand] || "",
    website: row[mapping.website] || "",
    contactEmail: row[mapping.contactEmail] || "",
    notes: mapping.notes ? row[mapping.notes] || "" : "",
    category: mapping.category ? row[mapping.category] || "" : "",
  };
}

module.exports = { parseExcel, normalizeRow };
