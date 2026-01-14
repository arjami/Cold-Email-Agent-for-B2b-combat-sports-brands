const ISSUE_KEYWORDS = [
  "durability",
  "stitch",
  "stitching",
  "velcro",
  "wrist",
  "thumb",
  "padding",
  "liner",
  "fit",
  "sizing",
  "odor",
  "ventilation",
  "crack",
  "bleed",
  "tear",
  "tearing",
  "bunch",
  "comfort",
  "support",
];

const SEVERITY_KEYWORDS = {
  high: ["fail", "failure", "broke", "rip", "tear", "crack"],
  medium: ["loose", "tight", "uncomfortable", "odor", "smell"],
};

function getSeverity(sentence) {
  const lower = sentence.toLowerCase();
  if (SEVERITY_KEYWORDS.high.some((word) => lower.includes(word))) {
    return "high";
  }
  if (SEVERITY_KEYWORDS.medium.some((word) => lower.includes(word))) {
    return "medium";
  }
  return "low";
}

function extractEvidence(text) {
  const sentences = text.split(/[.!?]/).map((sentence) => sentence.trim());
  const findings = [];

  for (const sentence of sentences) {
    if (!sentence) {
      continue;
    }
    const lower = sentence.toLowerCase();
    const matchedKeyword = ISSUE_KEYWORDS.find((keyword) =>
      lower.includes(keyword)
    );
    if (matchedKeyword) {
      const words = sentence.split(/\s+/).slice(0, 12);
      findings.push({
        issue: matchedKeyword,
        evidence: words.join(" "),
        severity: getSeverity(sentence),
      });
    }
  }

  return findings;
}

function buildPainMap(textChunks) {
  const issues = [];
  for (const chunk of textChunks || []) {
    issues.push(...extractEvidence(chunk));
  }
  const uniqueIssues = [];
  const seen = new Set();
  for (const issue of issues) {
    const key = `${issue.issue}-${issue.evidence}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueIssues.push(issue);
    }
  }

  if (uniqueIssues.length === 0) {
    return {
      issues: [
        {
          issue: "customer pain points",
          evidence: "not found",
          severity: "low",
        },
      ],
    };
  }

  return { issues: uniqueIssues.slice(0, 5) };
}

function validatePainMap(painMap) {
  if (!painMap || !Array.isArray(painMap.issues)) {
    return false;
  }
  return painMap.issues.every((issue) => {
    const evidenceValid =
      issue.evidence === "not found" || issue.evidence.split(/\s+/).length <= 12;
    return (
      typeof issue.issue === "string" &&
      typeof issue.evidence === "string" &&
      ["low", "medium", "high"].includes(issue.severity) &&
      evidenceValid
    );
  });
}

module.exports = { buildPainMap, validatePainMap, extractEvidence };
