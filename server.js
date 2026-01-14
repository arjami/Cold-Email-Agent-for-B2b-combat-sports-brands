const path = require("path");
const fs = require("fs");
const express = require("express");
const multer = require("multer");
const dotenv = require("dotenv");
const pLimit = require("p-limit");
const {
  parseExcel,
  normalizeRow,
} = require("./src/excel");
const { crawlLeadSite } = require("./src/crawler");
const { buildPainMap, validatePainMap } = require("./src/painMap");
const { generateEmailPackage } = require("./src/emailGenerator");

dotenv.config();

const app = express();
const upload = multer();
const limit = pLimit(2);

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/preview", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "File is required." });
    }
    const rows = parseExcel(req.file.buffer);
    const preview = rows.slice(0, 10);
    const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
    return res.json({ headers, preview, total: rows.length });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post("/api/generate", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "File is required." });
    }

    const mapping = JSON.parse(req.body.mapping || "{}");
    const settings = JSON.parse(req.body.settings || "{}");
    const maxLeads = Math.min(Number(settings.maxLeads) || 30, 30);

    const rows = parseExcel(req.file.buffer);
    const leads = rows.slice(0, maxLeads).map((row) =>
      normalizeRow(row, mapping)
    );

    const results = await Promise.all(
      leads.map((lead) =>
        limit(async () => {
          const crawlResult = await crawlLeadSite(lead.website);
          const painMap = buildPainMap(crawlResult.textChunks);
          if (!validatePainMap(painMap)) {
            throw new Error("Pain map validation failed.");
          }
          const emailPackage = await generateEmailPackage({
            lead,
            painMap,
            settings,
            crawlResult,
          });
          return {
            lead,
            painMap,
            fixes: emailPackage.fixes,
            subjectA: emailPackage.subjectA,
            subjectB: emailPackage.subjectB,
            emailBody: emailPackage.emailBody,
          };
        })
      )
    );

    return res.json({ results });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  fs.writeFileSync(
    path.join(__dirname, "server.log"),
    `Server running on http://localhost:${PORT}\n`,
    { flag: "a" }
  );
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${PORT}`);
});
