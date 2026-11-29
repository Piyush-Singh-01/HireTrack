export const OFFER_COLORS = [
  { id: "blue", label: "Blue", code: "#10859A" },
  { id: "darkblue", label: "Dark Blue", code: "#2147AE" },
  { id: "lightgreen", label: "Light Green", code: "#109A71" },
  { id: "pink", label: "Pink", code: "#B50C80" },
  { id: "purple", label: "Purple", code: "#61109A" },
];

export const OFFER_COLOR_PALETTES = {
  blue: {
    primary: "#10859A",
    primaryDeep: "#0B5E6D",
    gradientStart: "#10859A",
    gradientEnd: "#5AE3FB",
    pageBg: "#eef1f7",
  },
  darkblue: {
    primary: "#2147AE",
    primaryDeep: "#0d266d",
    gradientStart: "#0D266D",
    gradientEnd: "#194AD3",
    pageBg: "#eef1f7",
  },
  lightgreen: {
    primary: "#109A71",
    primaryDeep: "#064230",
    gradientStart: "#109A71",
    gradientEnd: "#45F0BD",
    pageBg: "#f0fbf7",
  },
  pink: {
    primary: "#B50C80",
    primaryDeep: "#5A063F",
    gradientStart: "#B50C80",
    gradientEnd: "#FB71D0",
    pageBg: "#fef0fb",
  },
  purple: {
    primary: "#61109A",
    primaryDeep: "#3A095C",
    gradientStart: "#61109A",
    gradientEnd: "#AF4DF4",
    pageBg: "#f9f5fc",
  },
};

export const CUSTOM_PLACEHOLDERS = [
  { key: "candidateName", label: "Candidate Name" },
  { key: "position", label: "Position / Role" },
  { key: "companyName", label: "Company Name" },
  { key: "employmentType", label: "Employment Type" },
  { key: "compensation", label: "Salary / Stipend" },
  { key: "duration", label: "Duration" },
  { key: "startDate", label: "Start Date" },
  { key: "endDate", label: "End Date" },
  { key: "location", label: "Location" },
  { key: "noticePeriod", label: "Notice Period" },
  { key: "responsibilities", label: "Responsibilities" },
  { key: "joiningInstructions", label: "Joining Instructions" },
  { key: "date", label: "Offer Date" },
];

export const DEFAULT_CUSTOM_BODY = `{{salutation}} {{candidateName}},

We are delighted to offer you the position of {{position}} ({{employmentType}}) at {{companyName}}.

Offer Summary:
• Start Date: {{startDate}}
• Duration: {{duration}}
• Location: {{location}}
• Compensation: {{compensation}}
• Notice Period: {{noticePeriod}}

Key Responsibilities:
{{responsibilities}}

Please confirm your acceptance of this offer by signing and returning a copy of this letter. We look forward to welcoming you to {{companyName}}.`;

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatCompValue = (val) => {
  if (!val) return "";
  if (val === "Unpaid Internship") return val;
  const str = String(val).trim();
  if (/^\d+$/.test(str)) {
    return `₹${Number(str).toLocaleString("en-IN")} per month`;
  }
  if (!str.includes("₹") && !str.includes("$") && /^\d/.test(str)) {
    return "₹" + str;
  }
  return str;
};

const renderPlaceholders = (text, data) => {
  const isEmp = data.employmentType === "Employee";
  const compensation = formatCompValue(isEmp ? data.salary : data.stipend) || "As discussed";
  const map = {
    candidateName: data.candidateName || "Candidate Name",
    salutation: data.salutation || "Dear",
    companyName: data.companyName || "Your Company",
    companyAddress: data.companyAddress || "",
    position: data.position || "Software Developer",
    employmentType: data.employmentType || "Employee",
    duration: data.duration || (isEmp ? "Full-time" : "6 months"),
    startDate: data.startDate || "TBD",
    endDate: data.endDate || "TBD",
    location: data.location || "Remote",
    salary: formatCompValue(data.salary) || compensation,
    stipend: formatCompValue(data.stipend) || compensation,
    compensation,
    noticePeriod: data.noticePeriod || "One week (5 working days)",
    responsibilities:
      data.responsibilities ||
      "Collaborate with cross-functional teams to deliver high-quality work.",
    joiningInstructions: data.joiningInstructions || "",
    notice: data.notice || "",
    closingNote: data.closingNote || "",
    senderName: data.senderName || "",
    senderTitle: data.senderTitle || "",
    phone: data.phone || "",
    email: data.email || "",
    website: data.website || "",
    date: data.date || new Date().toISOString().split("T")[0],
  };

  let out = String(text || "");
  for (const [k, v] of Object.entries(map)) {
    out = out.replace(new RegExp(`\\{\\{\\s*${k}\\s*\\}\\}`, "gi"), String(v));
  }
  return out;
};

const buildCustomBodyHtml = (text, data) => {
  const rendered = renderPlaceholders(text || DEFAULT_CUSTOM_BODY, data);
  return rendered
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) return "";
      if (lines.every((l) => /^[•\-*]/.test(l))) {
        return `<ul>${lines
          .map((l) => `<li>${escapeHtml(l.replace(/^[•\-*]\s*/, ""))}</li>`)
          .join("")}</ul>`;
      }
      return `<p>${lines.map((l) => escapeHtml(l)).join("<br/>")}</p>`;
    })
    .filter(Boolean)
    .join("\n");
};

const buildLogoHtml = (logo, companyName) => {
  if (logo && (logo.startsWith("http") || logo.startsWith("data:"))) {
    return `<img src="${logo}" alt="${escapeHtml(companyName || "Company")}" style="max-width:220px;max-height:70px;object-fit:contain;display:block;" />`;
  }
  return `<div class="brand-fallback"><small>ORGANIZATION</small><span>${escapeHtml(companyName || "YOUR COMPANY")}</span></div>`;
};

const buildWatermarkHtml = (logo) => {
  if (logo && (logo.startsWith("http") || logo.startsWith("data:"))) {
    return `<img class="watermark" src="${logo}" alt="" />`;
  }
  return "";
};

const buildStandardBodyHtml = (data) => {
  const company = escapeHtml(data.companyName || "Your Company");
  const role = escapeHtml(data.position || "Software Developer");
  const candidate = escapeHtml(data.candidateName || "Candidate Name");
  const isEmp = data.employmentType === "Employee";
  const compVal = formatCompValue(isEmp ? data.salary : data.stipend) || "Competitive";
  const respItems = (
    data.responsibilities ||
    "Design, build, and maintain scalable features\nCollaborate with team members and stakeholders"
  )
    .split("\n")
    .map((l) => l.trim().replace(/^[•\-*]\s*/, ""))
    .filter(Boolean)
    .map((l) => `<li>${escapeHtml(l)}</li>`)
    .join("");

  const sigHtml =
    data.signature && (data.signature.startsWith("http") || data.signature.startsWith("data:"))
      ? `<img class="signature-image" src="${data.signature}" alt="Signature" />`
      : "";

  return `
    <h1>Job Offer Letter</h1>
    <p class="greeting">${escapeHtml(data.salutation || "Dear")} ${candidate},</p>
    <p>${escapeHtml(
      data.introParagraph ||
        `We are pleased to inform you that you have been selected for the ${data.position || "Software Developer"} position at ${data.companyName || "Your Company"}. We believe your skills and experience will be a great addition to our team.`
    )}</p>
    <div class="section-title">${isEmp ? "Employee Details:" : "Internship Details:"}</div>
    <ul>
      <li>Position: ${role}</li>
      <li>Duration: ${escapeHtml(data.duration || (isEmp ? "Full-time" : "6 months"))}</li>
      <li>Start Date: ${escapeHtml(data.startDate || "TBD")}</li>
      ${!isEmp ? `<li>End Date: ${escapeHtml(data.endDate || "TBD")}</li>` : ""}
      <li>Location: ${escapeHtml(data.location || "Remote")}</li>
      <li>${isEmp ? "Salary" : "Stipend"}: ${escapeHtml(compVal)}</li>
      <li>Notice Period: ${escapeHtml(data.noticePeriod || "5 Working Days")}</li>
    </ul>
    ${respItems ? `<div class="section-title">Responsibilities:</div><ul>${respItems}</ul>` : ""}
    <p class="closing-note">${escapeHtml(
      data.notice ||
        "Please confirm your acceptance of this offer by signing and returning a copy of this letter."
    )}</p>
    <p>${escapeHtml(
      data.closingNote ||
        `We are excited to have you join ${data.companyName || "our team"} and look forward to working together.`
    )}</p>
    <div class="signature-row">
      <div><div>Best regards,</div>${sigHtml}</div>
      <div>Signature,</div>
    </div>
    <div class="sender">
      ${escapeHtml(data.senderName || "Hiring Team")}
      <span class="sender-title">${escapeHtml(data.senderTitle || data.companyName || "Human Resources")}</span>
    </div>
  `;
};

/**
 * Generates a live, brand-neutral A4 HTML document matching the backend Puppeteer layout
 * so previews always show the user's own organization branding and selected theme color.
 */
export const buildOfferLetterPreviewHtml = (rawData = {}) => {
  const selectedTemplate = rawData.selectedTemplate || "default";
  const p = OFFER_COLOR_PALETTES[rawData.selectedColor] || OFFER_COLOR_PALETTES.blue;
  const gs = p.gradientStart;
  const ge = p.gradientEnd;
  const logoHtml = buildLogoHtml(rawData.logo, rawData.companyName);
  const watermark = buildWatermarkHtml(rawData.logo);
  const sigHtml =
    rawData.signature && (rawData.signature.startsWith("http") || rawData.signature.startsWith("data:"))
      ? `<img class="signature-image" src="${rawData.signature}" alt="Signature" />`
      : "";

  const footerHtml = `
    <footer class="footer">
      <div class="contact-item"><div><span class="contact-label">Phone</span><span class="contact-value">${escapeHtml(rawData.phone || "+91 00000 00000")}</span></div></div>
      <div class="contact-item"><div><span class="contact-label">Email</span><span class="contact-value">${escapeHtml(rawData.email || "hr@yourcompany.com")}</span></div></div>
      <div class="contact-item"><div><span class="contact-label">Website</span><span class="contact-value">${escapeHtml(rawData.website || "www.yourcompany.com")}</span></div></div>
    </footer>`;

  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #ffffff; color: #27385f; font-family: "Inter", "Segoe UI", Arial, sans-serif; font-size: 12px; line-height: 1.7; }
    .offer-letter { width: 794px; min-height: 1123px; background: #ffffff; position: relative; overflow: hidden; }
    .brand-fallback { line-height: 1.1; font-weight: 800; color: ${p.primaryDeep}; }
    .brand-fallback small { display: block; font-size: 11px; letter-spacing: 0.14em; font-weight: 700; opacity: 0.7; }
    .brand-fallback span { display: block; font-size: 24px; }
    .watermark { position: absolute; left: 50%; top: 54%; transform: translate(-50%, -50%); width: 420px; opacity: 0.06; z-index: 1; pointer-events: none; }
    h1 { color: ${p.primary}; font-size: 22px; text-align: center; text-transform: uppercase; font-weight: 800; margin: 0 0 24px; }
    .greeting { font-size: 15px; font-weight: 800; margin-bottom: 12px; }
    p { margin-bottom: 12px; }
    .section-title { font-weight: 700; margin-top: 10px; margin-bottom: 4px; color: #16284e; }
    ul { list-style: none; margin-bottom: 12px; }
    li { position: relative; padding-left: 12px; margin-bottom: 2px; }
    li::before { content: "•"; position: absolute; left: 0; color: ${p.primary}; }
    .signature-row { display: flex; justify-content: space-between; margin-top: 20px; font-size: 15px; font-weight: 700; }
    .signature-image { width: 140px; height: 50px; object-fit: contain; display: block; margin-top: 6px; }
    .sender { margin-top: 22px; font-size: 15px; font-weight: 700; }
    .sender-title { display: block; font-size: 13px; font-weight: 500; color: #4c5b78; }
    .contact-label { display: block; font-size: 10px; font-weight: 700; text-transform: uppercase; color: ${p.primary}; }
    .contact-value { display: block; font-size: 11px; color: #27385f; }
    .bottom-band { position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; }
    .bottom-band svg { width: 100%; height: 100%; display: block; }
  `;

  if (selectedTemplate === "custom_editor") {
    const extraCss = `
      .top-accent { height: 10px; background: linear-gradient(90deg, ${gs}, ${ge}); }
      .header-bar { display: flex; justify-content: space-between; align-items: center; padding: 36px 62px 20px; border-bottom: 1.5px solid #e2e8f0; position: relative; z-index: 2; }
      .header-meta { text-align: right; font-size: 11px; color: #4c5b78; }
      .header-meta strong { display: block; font-size: 15px; color: ${p.primaryDeep}; }
      .content { position: relative; z-index: 2; padding: 32px 62px 120px; }
      .content h1 { text-align: left; font-size: 20px; margin-bottom: 18px; }
      .footer { position: absolute; left: 62px; right: 62px; bottom: 38px; z-index: 4; display: flex; justify-content: space-between; padding-top: 14px; border-top: 1px solid #cbd5e1; }
      .bottom-band { height: 8px; background: linear-gradient(90deg, ${gs}, ${ge}); }
    `;
    const body = `
      <section class="offer-letter">
        <div class="top-accent"></div>
        <header class="header-bar">
          <div>${logoHtml}</div>
          <div class="header-meta">
            <strong>${escapeHtml(rawData.companyName || "Your Company")}</strong>
            ${rawData.companyAddress ? `<div>${escapeHtml(rawData.companyAddress)}</div>` : ""}
            <div>Date: ${escapeHtml(rawData.date || new Date().toISOString().split("T")[0])}</div>
          </div>
        </header>
        ${watermark}
        <main class="content">
          <h1>Offer of Employment</h1>
          ${buildCustomBodyHtml(rawData.customBody, rawData)}
          <div class="signature-row">
            <div><div>Best regards,</div>${sigHtml}</div>
            <div>Candidate Acceptance,</div>
          </div>
          <div class="sender">${escapeHtml(rawData.senderName || "Hiring Team")}<span class="sender-title">${escapeHtml(rawData.senderTitle || rawData.companyName || "")}</span></div>
        </main>
        ${footerHtml}
        <div class="bottom-band"></div>
      </section>`;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>${baseCss}${extraCss}</style></head><body>${body}</body></html>`;
  }

  if (selectedTemplate === "customize1") {
    const extraCss = `
      .top-band { height: 51px; }
      .top-band svg { width: 100%; height: 100%; display: block; }
      .brand { position: absolute; top: 72px; left: 50%; transform: translateX(-50%); display: flex; justify-content: center; z-index: 3; }
      .content { position: relative; z-index: 2; padding: 140px 62px 110px; }
      .bottom-band { height: 11px; }
      .footer { position: absolute; left: 58px; right: 58px; bottom: 42px; z-index: 4; display: flex; justify-content: space-between; padding-top: 14px; border-top: 1px solid #cbd5e1; }
    `;
    const body = `
      <section class="offer-letter">
        <div class="top-band">
          <svg viewBox="0 0 595 51" fill="none" preserveAspectRatio="none"><path d="M250 0C250 0 303 51 360 51H595V0H250Z" fill="${gs}"/><path d="M291 51C291 51 238 0 181 0H-54V51H291Z" fill="${ge}"/></svg>
        </div>
        <div class="brand">${logoHtml}</div>
        ${watermark}
        <main class="content">${buildStandardBodyHtml(rawData)}</main>
        ${footerHtml}
        <div class="bottom-band"><svg viewBox="0 0 502 11" fill="none" preserveAspectRatio="none"><path d="M0 11L68 1L435 0L502 11H0Z" fill="${gs}"/></svg></div>
      </section>`;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>${baseCss}${extraCss}</style></head><body>${body}</body></html>`;
  }

  if (selectedTemplate === "customize2") {
    const extraCss = `
      .top-band { position: absolute; top: 0; right: 0; height: 120px; z-index: 1; }
      .top-band svg { height: 100%; display: block; }
      .brand { position: absolute; top: 28px; left: 48px; z-index: 3; }
      .content { position: relative; z-index: 2; padding: 135px 62px 110px; }
      .bottom-band { height: 11px; }
      .footer { position: absolute; left: 58px; right: 58px; bottom: 42px; z-index: 4; display: flex; justify-content: space-between; padding-top: 14px; border-top: 1px solid #cbd5e1; }
    `;
    const body = `
      <section class="offer-letter">
        <div class="top-band">
          <svg viewBox="0 0 398 100" fill="none"><path d="M398 0H37L94 50L37 100H398V0Z" fill="${gs}"/><path d="M23 0L72 50L23 100L82.5 50L23 0Z" fill="${ge}"/></svg>
        </div>
        <div class="brand">${logoHtml}</div>
        ${watermark}
        <main class="content">${buildStandardBodyHtml(rawData)}</main>
        ${footerHtml}
        <div class="bottom-band"><svg viewBox="0 0 502 11" fill="none" preserveAspectRatio="none"><path d="M0 11L68 1L435 0L502 11H0Z" fill="${gs}"/></svg></div>
      </section>`;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>${baseCss}${extraCss}</style></head><body>${body}</body></html>`;
  }

  // Default Clean Template
  const extraCss = `
    .top-band { height: 96px; position: relative; }
    .top-band svg { width: 100%; height: 100%; display: block; }
    .brand { position: absolute; top: 26px; right: 58px; z-index: 3; }
    .content { position: relative; z-index: 2; padding: 54px 62px 120px; }
    .bottom-band { height: 36px; }
    .footer { position: absolute; left: 58px; right: 58px; bottom: 48px; z-index: 4; display: flex; justify-content: space-between; color: #27385f; }
  `;
  const body = `
    <section class="offer-letter">
      <div class="top-band">
        <svg viewBox="0 0 595 100" fill="none" preserveAspectRatio="none"><path d="M148 41L179 0H595V41H148Z" fill="${ge}"/><path d="M0 0H206L146.7 100H0V0Z" fill="${gs}"/></svg>
      </div>
      <div class="brand">${logoHtml}</div>
      ${watermark}
      <main class="content">${buildStandardBodyHtml(rawData)}</main>
      ${footerHtml}
      <div class="bottom-band">
        <svg viewBox="0 0 595 41" fill="none" preserveAspectRatio="none"><path d="M331 41L353 14H473V41H331Z" fill="${ge}"/><path d="M432 41L458 0H595V41H432Z" fill="${gs}"/></svg>
      </div>
    </section>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>${baseCss}${extraCss}</style></head><body>${body}</body></html>`;
};
