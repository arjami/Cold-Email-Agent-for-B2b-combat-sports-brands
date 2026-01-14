const fileInput = document.getElementById("fileInput");
const previewSection = document.getElementById("previewSection");
const previewTable = document.getElementById("previewTable");
const previewStatus = document.getElementById("previewStatus");
const mappingSection = document.getElementById("mappingSection");
const settingsSection = document.getElementById("settingsSection");
const resultsSection = document.getElementById("resultsSection");
const generateBtn = document.getElementById("generateBtn");
const generateStatus = document.getElementById("generateStatus");
const resultsContainer = document.getElementById("results");
const exportBtn = document.getElementById("exportBtn");

const mapBrand = document.getElementById("mapBrand");
const mapWebsite = document.getElementById("mapWebsite");
const mapContact = document.getElementById("mapContact");
const mapNotes = document.getElementById("mapNotes");
const mapCategory = document.getElementById("mapCategory");

let currentHeaders = [];
let currentResults = [];

function createOptions(select, headers, allowEmpty = false) {
  select.innerHTML = "";
  if (allowEmpty) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "None";
    select.appendChild(option);
  }
  headers.forEach((header) => {
    const option = document.createElement("option");
    option.value = header;
    option.textContent = header;
    select.appendChild(option);
  });
}

function renderPreview(headers, rows) {
  previewTable.innerHTML = "";
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  headers.forEach((header) => {
    const th = document.createElement("th");
    th.textContent = header;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  previewTable.appendChild(thead);

  const tbody = document.createElement("tbody");
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    headers.forEach((header) => {
      const td = document.createElement("td");
      td.textContent = row[header] ?? "";
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  previewTable.appendChild(tbody);
}

function toCSV(results) {
  const headers = [
    "brand",
    "website",
    "contactEmail",
    "painMap",
    "fixes",
    "subjectA",
    "subjectB",
    "emailBody",
  ];
  const rows = results.map((result) => {
    return {
      brand: result.lead.brand,
      website: result.lead.website,
      contactEmail: result.lead.contactEmail,
      painMap: JSON.stringify(result.painMap),
      fixes: result.fixes.join(" | "),
      subjectA: result.subjectA,
      subjectB: result.subjectB,
      emailBody: result.emailBody,
    };
  });

  const csvLines = [headers.join(",")];
  rows.forEach((row) => {
    const line = headers
      .map((header) => {
        const value = row[header] ?? "";
        return `"${String(value).replace(/"/g, '""')}"`;
      })
      .join(",");
    csvLines.push(line);
  });

  return csvLines.join("\n");
}

function renderResults(results) {
  resultsContainer.innerHTML = "";
  results.forEach((result) => {
    const card = document.createElement("div");
    card.className = "result-card";
    const painItems = result.painMap.issues
      .map(
        (issue) =>
          `<li><span class="badge">${issue.severity}</span>${issue.issue} — ${issue.evidence}</li>`
      )
      .join("");

    card.innerHTML = `
      <h3>${result.lead.brand || "Unknown Brand"}</h3>
      <p><strong>Website:</strong> ${result.lead.website}</p>
      <p><strong>Contact:</strong> ${result.lead.contactEmail || "Not provided"}</p>
      <h4>Pain Map</h4>
      <ul>${painItems}</ul>
      <h4>Suggested Fixes</h4>
      <ul>${result.fixes.map((fix) => `<li>${fix}</li>`).join("")}</ul>
      <h4>Subjects</h4>
      <p>${result.subjectA}<br/>${result.subjectB}</p>
      <h4>Email Body</h4>
      <pre>${result.emailBody}</pre>
    `;
    resultsContainer.appendChild(card);
  });
}

fileInput.addEventListener("change", async () => {
  if (!fileInput.files.length) {
    return;
  }
  const file = fileInput.files[0];
  const formData = new FormData();
  formData.append("file", file);
  previewStatus.textContent = "Uploading and previewing...";

  const response = await fetch("/api/preview", {
    method: "POST",
    body: formData,
  });
  const data = await response.json();
  if (!response.ok) {
    previewStatus.textContent = data.error || "Preview failed.";
    return;
  }

  currentHeaders = data.headers;
  renderPreview(data.headers, data.preview);
  createOptions(mapBrand, currentHeaders);
  createOptions(mapWebsite, currentHeaders);
  createOptions(mapContact, currentHeaders);
  createOptions(mapNotes, currentHeaders, true);
  createOptions(mapCategory, currentHeaders, true);

  previewStatus.textContent = `Loaded ${data.total} rows.`;
  previewSection.hidden = false;
  mappingSection.hidden = false;
  settingsSection.hidden = false;
});

generateBtn.addEventListener("click", async () => {
  if (!fileInput.files.length) {
    generateStatus.textContent = "Please upload a file first.";
    return;
  }
  const mapping = {
    brand: mapBrand.value,
    website: mapWebsite.value,
    contactEmail: mapContact.value,
    notes: mapNotes.value || null,
    category: mapCategory.value || null,
  };
  const settings = {
    tone: document.getElementById("tone").value,
    products: document.getElementById("products").value,
    maxLeads: document.getElementById("maxLeads").value,
  };

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);
  formData.append("mapping", JSON.stringify(mapping));
  formData.append("settings", JSON.stringify(settings));

  generateBtn.disabled = true;
  generateStatus.textContent = "Generating personalized outreach...";

  const response = await fetch("/api/generate", {
    method: "POST",
    body: formData,
  });
  const data = await response.json();
  generateBtn.disabled = false;

  if (!response.ok) {
    generateStatus.textContent = data.error || "Generation failed.";
    return;
  }

  currentResults = data.results;
  renderResults(data.results);
  generateStatus.textContent = `Generated ${data.results.length} leads.`;
  resultsSection.hidden = false;
});

exportBtn.addEventListener("click", () => {
  if (!currentResults.length) {
    return;
  }
  const csv = toCSV(currentResults);
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "lead-results.csv";
  link.click();
  URL.revokeObjectURL(url);
});
