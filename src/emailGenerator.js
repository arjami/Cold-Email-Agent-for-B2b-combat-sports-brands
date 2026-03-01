const { request } = require("undici");

function buildFixes(painMap) {
  return painMap.issues.map((issue) => {
    if (issue.issue.includes("stitch") || issue.issue.includes("tear")) {
      return "Reinforce stitching with bonded nylon thread and double-row seams.";
    }
    if (issue.issue.includes("velcro")) {
      return "Upgrade to industrial-grade hook-and-loop with wider overlap.";
    }
    if (issue.issue.includes("padding")) {
      return "Adjust foam density layers to balance impact absorption.";
    }
    if (issue.issue.includes("fit") || issue.issue.includes("sizing")) {
      return "Refine sizing patterns and add clearer size guides.";
    }
    if (issue.issue.includes("odor") || issue.issue.includes("ventilation")) {
      return "Add antimicrobial liners and ventilation panels.";
    }
    return "Review material spec and reinforce stress points.";
  });
}

function buildFallbackEmail({ lead, painMap, settings }) {
  const tone = settings.tone || "professional";
  const issues = painMap.issues;
  const evidenceMissing = issues.every((issue) => issue.evidence === "not found");
  const subjectA = evidenceMissing
    ? `Quick question about ${lead.brand || "your gear"}`
    : `Reducing returns on ${lead.brand || "combat gear"}`;
  const subjectB = evidenceMissing
    ? `Manufacturing improvements for ${lead.brand || "your brand"}`
    : `Stitching durability upgrades for ${lead.brand || "your lineup"}`;

  const intro = evidenceMissing
    ? `I was reviewing ${lead.brand || "your brand"}'s site and couldn't find recent customer feedback.`
    : `While reviewing ${lead.brand || "your brand"}, I noticed a few customer pain points.`;

  const questionLine = evidenceMissing
    ? "Are durability or fit issues showing up in recent returns or support tickets?"
    : `Pain points seen: ${issues
        .map((issue) => issue.issue)
        .slice(0, 2)
        .join(", ")}.`;

  const body = `${intro} ${questionLine} We help combat sports brands tighten manufacturing specs for ${
    settings.products || "boxing"
  } gear with clear QA checklists. If you're open, I can share a short manufacturing upgrade plan and sample spec sheet. Would it be helpful to compare notes?`;

  return {
    fixes: buildFixes(painMap),
    subjectA,
    subjectB,
    emailBody: body,
  };
}

async function generateWithOpenAI({ lead, painMap, settings, crawlResult }) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.MODEL || "gpt-4o-mini";
  if (!apiKey) {
    return buildFallbackEmail({ lead, painMap, settings });
  }

  const evidenceMissing = painMap.issues.every(
    (issue) => issue.evidence === "not found"
  );

  const prompt = {
    role: "user",
    content: `You are writing a short cold email (80-130 words) to a combat sports brand.
Tone: ${settings.tone || "professional"}
Products: ${settings.products || "boxing"}
Evidence sources: ${crawlResult.evidenceSources.join(", ")}
Pain map: ${JSON.stringify(painMap)}
Rules:
- Never fabricate evidence. If evidence is "not found", ask a question instead of claiming issues.
- Keep evidence snippets under 12 words.
- Provide 2 subject lines and a list of 3 manufacturing fixes.
Return JSON with keys: subjectA, subjectB, emailBody, fixes (array).`,
  };

  const response = await request("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [prompt],
      temperature: 0.4,
    }),
  });

  if (response.statusCode >= 400) {
    return buildFallbackEmail({ lead, painMap, settings });
  }

  const data = await response.body.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    return buildFallbackEmail({ lead, painMap, settings });
  }
  try {
    const parsed = JSON.parse(content);
    return {
      fixes: Array.isArray(parsed.fixes) ? parsed.fixes : buildFixes(painMap),
      subjectA: parsed.subjectA || "Manufacturing upgrades for your gear",
      subjectB: parsed.subjectB || "Reducing returns with spec updates",
      emailBody: parsed.emailBody || buildFallbackEmail({ lead, painMap, settings }).emailBody,
    };
  } catch (error) {
    return buildFallbackEmail({ lead, painMap, settings });
  }
}

async function generateEmailPackage({ lead, painMap, settings, crawlResult }) {
  const evidenceMissing = painMap.issues.every(
    (issue) => issue.evidence === "not found"
  );
  if (evidenceMissing) {
    return buildFallbackEmail({ lead, painMap, settings });
  }
  return generateWithOpenAI({ lead, painMap, settings, crawlResult });
}

module.exports = { generateEmailPackage, buildFixes, buildFallbackEmail };
