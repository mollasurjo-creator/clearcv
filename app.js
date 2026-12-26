(() => {
  "use strict";

  const STORAGE_KEY = "clearcv_data_v1";

  const SAMPLE_DATA = {
    fullName: "Priya Sharma",
    jobTitle: "Frontend Web Developer",
    email: "priya.sharma@email.com",
    phone: "+1 (555) 248-9012",
    location: "Austin, USA",
    website: "linkedin.com/in/priyasharma",
    summary: "Detail-focused Frontend Web Developer with hands-on experience building fast, mobile-friendly websites and clean user interfaces. Skilled in HTML, CSS, JavaScript, and React with a passion for clear design and smooth user experience.",
    experience: [
      {
        title: "Junior Web Developer",
        company: "BrightLine Digital",
        dates: "2024 – Present",
        highlights: "Built and launched 14 responsive websites for small businesses and local brands\nImproved mobile loading speed by 42% using clean CSS and optimized images\nCollaborated with designers to turn mockups into pixel-sharp pages"
      },
      {
        title: "Web Design Intern",
        company: "Harbor Creative Studio",
        dates: "2023 – 2024",
        highlights: "Created reusable landing page layouts using HTML, CSS, and JavaScript\nHelped fix mobile layout bugs and improved accessibility across client sites"
      }
    ],
    education: [
      {
        degree: "B.S. in Computer Science",
        school: "University of Texas at Austin",
        year: "2023",
        notes: "GPA: 3.8 / 4.0 · Web Development Club Lead"
      }
    ],
    skills: "HTML, CSS, JavaScript, React, Responsive Design, Git, Figma, SEO Basics, Team Communication",
    projects: "Personal Portfolio Website — Built a fast single-page showcase with dark and light themes\nTask Board App — Created a clean browser-based planner with automatic local saving",
    languages: "English (Fluent), Hindi (Native)",
    certs: "Meta Frontend Developer Certificate, Google UX Foundations",
    template: "classic",
    accent: "#1E3A5F",
    font: "sans"
  };

  const EMPTY_DATA = {
    fullName: "",
    jobTitle: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    summary: "",
    experience: [{ title: "", company: "", dates: "", highlights: "" }],
    education: [{ degree: "", school: "", year: "", notes: "" }],
    skills: "",
    projects: "",
    languages: "",
    certs: "",
    template: "classic",
    accent: "#1E3A5F",
    font: "sans"
  };

  let state = loadState();

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...structuredClone(EMPTY_DATA), ...parsed };
      }
    } catch { /* ignore storage errors */ }
    return structuredClone(SAMPLE_DATA);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore quota errors */ }
  }

  let toastTimer;
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
  }

  // Render dynamic form entries
  function renderExperienceInputs() {
    const host = $("#experienceList");
    host.innerHTML = state.experience.map((job, idx) => `
      <div class="entry-card" data-exp-idx="${idx}">
        <div class="entry-head">
          <strong>Experience #${idx + 1}</strong>
          ${state.experience.length > 1 ? `<button type="button" class="remove-btn" data-remove-exp="${idx}">Remove</button>` : ""}
        </div>
        <div class="grid-2">
          <label class="field"><span>Job Title</span><input type="text" data-exp-field="title" value="${esc(job.title)}" placeholder="Web Developer" /></label>
          <label class="field"><span>Company</span><input type="text" data-exp-field="company" value="${esc(job.company)}" placeholder="Company Name" /></label>
        </div>
        <label class="field"><span>Dates</span><input type="text" data-exp-field="dates" value="${esc(job.dates)}" placeholder="2023 – Present" /></label>
        <label class="field"><span>What You Did (one point per line)</span><textarea rows="3" data-exp-field="highlights" placeholder="Built responsive web pages&#10;Improved speed by 30%">${esc(job.highlights)}</textarea></label>
      </div>
    `).join("");

    host.querySelectorAll("[data-exp-field]").forEach((input) => {
      input.addEventListener("input", (e) => {
        const card = e.target.closest(".entry-card");
        const i = Number(card.dataset.expIdx);
        state.experience[i][e.target.dataset.expField] = e.target.value;
        saveState();
        renderResume();
      });
    });

    host.querySelectorAll("[data-remove-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.experience.splice(Number(btn.dataset.removeExp), 1);
        saveState();
        renderExperienceInputs();
        renderResume();
      });
    });
  }

  function renderEducationInputs() {
    const host = $("#educationList");
    host.innerHTML = state.education.map((edu, idx) => `
      <div class="entry-card" data-edu-idx="${idx}">
        <div class="entry-head">
          <strong>Education #${idx + 1}</strong>
          ${state.education.length > 1 ? `<button type="button" class="remove-btn" data-remove-edu="${idx}">Remove</button>` : ""}
        </div>
        <label class="field"><span>Degree / Course</span><input type="text" data-edu-field="degree" value="${esc(edu.degree)}" placeholder="B.S. in Computer Science" /></label>
        <div class="grid-2">
          <label class="field"><span>School / University</span><input type="text" data-edu-field="school" value="${esc(edu.school)}" placeholder="University Name" /></label>
          <label class="field"><span>Year</span><input type="text" data-edu-field="year" value="${esc(edu.year)}" placeholder="2024" /></label>
        </div>
        <label class="field"><span>Grade / Notes (optional)</span><input type="text" data-edu-field="notes" value="${esc(edu.notes)}" placeholder="GPA: 3.8 / 4.0" /></label>
      </div>
    `).join("");

    host.querySelectorAll("[data-edu-field]").forEach((input) => {
      input.addEventListener("input", (e) => {
        const card = e.target.closest(".entry-card");
        const i = Number(card.dataset.eduIdx);
        state.education[i][e.target.dataset.eduField] = e.target.value;
        saveState();
        renderResume();
      });
    });

    host.querySelectorAll("[data-remove-edu]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.education.splice(Number(btn.dataset.removeEdu), 1);
        saveState();
        renderEducationInputs();
        renderResume();
      });
    });
  }

  function syncFormFromState() {
    $("#fullName").value = state.fullName;
    $("#jobTitle").value = state.jobTitle;
    $("#email").value = state.email;
    $("#phone").value = state.phone;
    $("#location").value = state.location;
    $("#website").value = state.website;
    $("#summary").value = state.summary;
    $("#skillsInput").value = state.skills;
    $("#projectsInput").value = state.projects;
    $("#languagesInput").value = state.languages;
    $("#certsInput").value = state.certs;

    $$(".tpl-card").forEach((c) => c.classList.toggle("is-active", c.dataset.tpl === state.template));
    $$(".color-dot").forEach((d) => d.classList.toggle("is-active", d.dataset.color.toLowerCase() === state.accent.toLowerCase()));
    $$(".seg-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.font === state.font));

    renderExperienceInputs();
    renderEducationInputs();
  }

  // Resume HTML sections
  function getResumeParts() {
    const contact = [state.email, state.phone, state.location, state.website]
      .map((s) => s.trim())
      .filter(Boolean);

    const skills = state.skills.split(",").map((s) => s.trim()).filter(Boolean);
    const projects = state.projects.split(/\r?\n/).map((s) => s.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
    const validExp = state.experience.filter((e) => e.title.trim() || e.company.trim() || e.highlights.trim());
    const validEdu = state.education.filter((e) => e.degree.trim() || e.school.trim());

    const summaryHtml = state.summary.trim()
      ? `<section class="cv-section"><h2 class="cv-sec-title">Summary</h2><p class="cv-summary">${esc(state.summary.trim())}</p></section>`
      : "";

    const expHtml = validExp.length
      ? `<section class="cv-section"><h2 class="cv-sec-title">Work Experience</h2>${validExp.map((e) => {
          const bullets = e.highlights.split(/\r?\n/).map((b) => b.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
          return `<div class="cv-item">
            <div class="cv-item-top">
              <h3 class="cv-item-title">${esc(e.title || "Role")}</h3>
              <span class="cv-item-date">${esc(e.dates)}</span>
            </div>
            ${e.company ? `<div class="cv-item-sub">${esc(e.company)}</div>` : ""}
            ${bullets.length ? `<ul class="cv-bullets">${bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
          </div>`;
        }).join("")}</section>`
      : "";

    const eduHtml = validEdu.length
      ? `<section class="cv-section"><h2 class="cv-sec-title">Education</h2>${validEdu.map((ed) => `
          <div class="cv-item">
            <div class="cv-item-top">
              <h3 class="cv-item-title">${esc(ed.degree || "Degree")}</h3>
              <span class="cv-item-date">${esc(ed.year)}</span>
            </div>
            ${ed.school ? `<div class="cv-item-sub">${esc(ed.school)}</div>` : ""}
            ${ed.notes ? `<p class="cv-meta-line">${esc(ed.notes)}</p>` : ""}
          </div>`).join("")}</section>`
      : "";

    const skillsHtml = skills.length
      ? `<section class="cv-section"><h2 class="cv-sec-title">Skills</h2><div class="cv-skills">${skills.map((s) => `<span class="cv-chip">${esc(s)}</span>`).join("")}</div></section>`
      : "";

    const projHtml = projects.length
      ? `<section class="cv-section"><h2 class="cv-sec-title">Projects &amp; Highlights</h2><ul class="cv-bullets">${projects.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></section>`
      : "";

    const extraLines = [];
    if (state.languages.trim()) extraLines.push(`<p class="cv-meta-line"><strong>Languages:</strong> ${esc(state.languages.trim())}</p>`);
    if (state.certs.trim()) extraLines.push(`<p class="cv-meta-line"><strong>Certificates:</strong> ${esc(state.certs.trim())}</p>`);
    const extraHtml = extraLines.length
      ? `<section class="cv-section"><h2 class="cv-sec-title">Additional Details</h2>${extraLines.join("")}</section>`
      : "";

    return { contact, skills, projects, validExp, validEdu, summaryHtml, expHtml, eduHtml, skillsHtml, projHtml, extraHtml };
  }

  function renderResumeMarkup() {
    const p = getResumeParts();
    const name = state.fullName.trim() || "Your Full Name";
    const role = state.jobTitle.trim() || "Your Job Title";

    if (state.template === "sidebar") {
      return `
        <aside class="cv-side">
          <div>
            <h1 class="cv-name">${esc(name)}</h1>
            <p class="cv-role">${esc(role)}</p>
          </div>
          ${p.contact.length ? `<div><h2 class="cv-side-title">Contact</h2><div class="cv-contact">${p.contact.map((c) => `<span>${esc(c)}</span>`).join("")}</div></div>` : ""}
          ${p.skills.length ? `<div><h2 class="cv-side-title">Skills</h2><div class="cv-skills">${p.skills.map((s) => `<span class="cv-chip">${esc(s)}</span>`).join("")}</div></div>` : ""}
          ${state.languages.trim() ? `<div><h2 class="cv-side-title">Languages</h2><p class="cv-meta-line">${esc(state.languages.trim())}</p></div>` : ""}
          ${state.certs.trim() ? `<div><h2 class="cv-side-title">Certificates</h2><p class="cv-meta-line">${esc(state.certs.trim())}</p></div>` : ""}
        </aside>
        <div class="cv-main">
          ${p.summaryHtml}
          ${p.expHtml}
          ${p.eduHtml}
          ${p.projHtml}
        </div>
      `;
    }

    return `
      <header class="cv-header">
        <h1 class="cv-name">${esc(name)}</h1>
        <p class="cv-role">${esc(role)}</p>
        ${p.contact.length ? `<div class="cv-contact">${p.contact.map((c) => `<span>${esc(c)}</span>`).join("")}</div>` : ""}
      </header>
      ${p.summaryHtml}
      ${p.expHtml}
      ${p.eduHtml}
      ${p.skillsHtml}
      ${p.projHtml}
      ${p.extraHtml}
    `;
  }

  function updateCompletionPill() {
    let score = 0;
    if (state.fullName.trim()) score += 20;
    if (state.jobTitle.trim()) score += 15;
    if (state.email.trim() || state.phone.trim()) score += 15;
    if (state.summary.trim()) score += 15;
    if (state.experience.some((e) => e.title.trim() || e.company.trim())) score += 15;
    if (state.education.some((e) => e.degree.trim() || e.school.trim())) score += 10;
    if (state.skills.trim()) score += 10;
    $("#completionPill").textContent = score >= 100 ? "100% Ready" : `${score}% Complete`;
  }

  function renderResume() {
    const sheet = $("#resumeSheet");
    document.documentElement.style.setProperty("--cv-accent", state.accent);
    sheet.className = `resume-sheet tpl-${state.template} font-${state.font}`;
    sheet.innerHTML = renderResumeMarkup();
    updateCompletionPill();
  }

  // Smart Auto-Write Summary
  function autoWriteSummary() {
    const role = state.jobTitle.trim() || "motivated professional";
    const skillList = state.skills.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 4);
    const hasExp = state.experience.some((e) => e.title.trim() && e.company.trim());
    const edu = state.education.find((e) => e.degree.trim());

    let text = hasExp
      ? `Dedicated ${role} with practical experience delivering quality work and collaborating effectively with teams.`
      : `Motivated ${role} eager to contribute fresh ideas, strong problem-solving, and reliable execution.`;

    if (skillList.length) {
      text += ` Skilled in ${skillList.join(", ")}.`;
    }
    if (edu) {
      text += ` Background includes ${edu.degree}${edu.school ? ` from ${edu.school}` : ""}.`;
    }
    state.summary = text;
    $("#summary").value = text;
    saveState();
    renderResume();
    showToast("Summary written from your details");
  }

  // Smart Message Parser ("Send my details -> give me a resume")
  function parseDetailsMessage(raw) {
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const next = structuredClone(EMPTY_DATA);
    next.template = state.template;
    next.accent = state.accent;
    next.font = state.font;

    // 1. Regex extraction anywhere in text
    const emailMatch = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) next.email = emailMatch[0];

    const phoneMatch = raw.match(/(\+?\d[\d\s\-().]{7,}\d)/);
    if (phoneMatch) next.phone = phoneMatch[0].trim();

    const urlMatch = raw.match(/(https?:\/\/\S+|(?:www\.|linkedin\.com\/in\/|github\.com\/)\S+)/i);
    if (urlMatch) next.website = urlMatch[0].replace(/[.,;]+$/, "");

    // 2. Line-by-line labeled parsing
    const expHighlights = [];
    let expObj = { title: "", company: "", dates: "", highlights: "" };
    let hasExp = false;
    let eduObj = { degree: "", school: "", year: "", notes: "" };
    let hasEdu = false;
    const extraProjects = [];

    for (const line of lines) {
      const m = line.match(/^([a-zA-Z\s/]+):\s*(.+)$/);
      if (m) {
        const key = m[1].toLowerCase().trim();
        const val = m[2].trim();
        if (/^(name|full name)$/.test(key)) next.fullName = val;
        else if (/^(role|job|title|job title|position)$/.test(key)) next.jobTitle = val;
        else if (/^email/.test(key)) next.email = val;
        else if (/^(phone|mobile|tel|contact)$/.test(key)) next.phone = val;
        else if (/^(location|city|address)$/.test(key)) next.location = val;
        else if (/^(website|linkedin|github|portfolio|link)$/.test(key)) next.website = val;
        else if (/^(summary|about|bio|profile)$/.test(key)) next.summary = val;
        else if (/^skills?$/.test(key)) next.skills = val;
        else if (/^languages?$/.test(key)) next.languages = val;
        else if (/^(certificates?|certifications?|awards?)$/.test(key)) next.certs = val;
        else if (/^projects?$/.test(key)) extraProjects.push(val);
        else if (/^(education|degree|study|college|university)$/.test(key)) {
          hasEdu = true;
          const yr = val.match(/\b(19|20)\d{2}\b/);
          if (yr) eduObj.year = yr[0];
          const parts = val.split(",").map((s) => s.replace(/\b(19|20)\d{2}\b/, "").trim()).filter(Boolean);
          eduObj.degree = parts[0] || val;
          eduObj.school = parts[1] || "";
        } else if (/^(experience|work|job history)$/.test(key)) {
          hasExp = true;
          const dt = val.match(/\(([^)]+)\)|\b((?:19|20)\d{2}\s*[-–to]+\s*(?:present|now|(?:19|20)\d{2}))\b/i);
          if (dt) expObj.dates = (dt[1] || dt[2]).trim();
          const cleaned = val.replace(/\([^)]*\)/, "").trim();
          const atParts = cleaned.split(/\s+at\s+|\s+@\s+/i);
          expObj.title = atParts[0]?.trim() || cleaned;
          expObj.company = atParts[1]?.trim() || "";
        }
      } else if (/^[-•*]\s+/.test(line)) {
        const cleanBullet = line.replace(/^[-•*]\s+/, "").trim();
        if (hasExp) expHighlights.push(cleanBullet);
        else extraProjects.push(cleanBullet);
      } else if (!next.fullName && line.split(" ").length <= 4 && !line.includes("@")) {
        next.fullName = line;
      }
    }

    // Fallback casual prose detection ("my name is ...")
    if (!next.fullName) {
      const nm = raw.match(/my name is\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/i);
      if (nm) next.fullName = nm[1].trim();
    }

    if (hasExp) {
      expObj.highlights = expHighlights.join("\n");
      next.experience = [expObj];
    }
    if (hasEdu) next.education = [eduObj];
    if (extraProjects.length) next.projects = extraProjects.join("\n");

    state = next;
    if (!state.summary.trim() && (state.jobTitle || state.skills)) {
      syncFormFromState();
      autoWriteSummary();
    } else {
      syncFormFromState();
      saveState();
      renderResume();
    }
  }

  // Export: Standalone HTML
  function buildStandaloneHtml() {
    const markup = renderResumeMarkup();
    const fontFamily = state.font === "serif"
      ? "'Merriweather', Georgia, serif"
      : "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(state.fullName || "Resume")} — Resume</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Merriweather:wght@400;700&display=swap" rel="stylesheet" />
  <style>
    :root { --cv-accent: ${state.accent}; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #e8edf3; font-family: ${fontFamily}; color: #1e293b; line-height: 1.48; }
    .resume-sheet { width: 794px; min-height: 1123px; margin: 24px auto; background: #fff; box-shadow: 0 14px 40px rgba(15,23,42,.12); }
    .cv-section { margin-bottom: 18px; }
    .cv-sec-title { margin: 0 0 8px; font-size: 11.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--cv-accent); padding-bottom: 4px; border-bottom: 1.5px solid var(--cv-accent); }
    .cv-summary { margin: 0; font-size: 13px; color: #334155; }
    .cv-item { margin-bottom: 12px; }
    .cv-item-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
    .cv-item-title { font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; }
    .cv-item-date { font-size: 11.5px; font-weight: 600; color: #64748b; white-space: nowrap; }
    .cv-item-sub { font-size: 12.5px; color: var(--cv-accent); font-weight: 600; margin: 1px 0 4px; }
    .cv-bullets { margin: 4px 0 0; padding-left: 17px; font-size: 12.5px; color: #334155; }
    .cv-bullets li { margin-bottom: 3px; }
    .cv-skills { display: flex; flex-wrap: wrap; gap: 6px; }
    .cv-chip { font-size: 11.5px; font-weight: 500; padding: 3px 9px; border-radius: 5px; background: #f1f5f9; border: 1px solid #e2e8f0; }
    .cv-meta-line { font-size: 12.5px; color: #334155; margin: 0 0 4px; }
    .tpl-classic { padding: 48px 52px; }
    .tpl-classic .cv-header { border-bottom: 2.5px solid var(--cv-accent); padding-bottom: 18px; margin-bottom: 22px; }
    .tpl-classic .cv-name { margin: 0; font-size: 32px; font-weight: 800; color: #0f172a; }
    .tpl-classic .cv-role { margin: 4px 0 10px; font-size: 15px; font-weight: 600; color: var(--cv-accent); }
    .tpl-classic .cv-contact { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12px; color: #475569; }
    .tpl-sidebar { display: grid; grid-template-columns: 255px 1fr; min-height: 1123px; }
    .tpl-sidebar .cv-side { background: var(--cv-accent); color: #fff; padding: 40px 26px; display: flex; flex-direction: column; gap: 22px; }
    .tpl-sidebar .cv-main { padding: 42px 38px; }
    .tpl-sidebar .cv-name { margin: 0; font-size: 26px; font-weight: 800; color: #fff; }
    .tpl-sidebar .cv-role { margin: 6px 0 0; font-size: 13.5px; opacity: .9; }
    .tpl-sidebar .cv-side-title { margin: 0 0 8px; font-size: 10.5px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; padding-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,.3); }
    .tpl-sidebar .cv-contact { display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: rgba(255,255,255,.92); }
    .tpl-sidebar .cv-chip { background: rgba(255,255,255,.15); border-color: rgba(255,255,255,.25); color: #fff; }
    .tpl-sidebar .cv-side .cv-meta-line { color: rgba(255,255,255,.92); }
    .tpl-executive { padding: 52px 58px; }
    .tpl-executive .cv-header { text-align: center; padding-bottom: 16px; border-bottom: 1px solid #cbd5e1; margin-bottom: 24px; }
    .tpl-executive .cv-name { margin: 0; font-size: 31px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; }
    .tpl-executive .cv-role { margin: 5px 0 10px; font-size: 13.5px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--cv-accent); }
    .tpl-executive .cv-contact { display: flex; justify-content: center; flex-wrap: wrap; gap: 4px 14px; font-size: 12px; color: #475569; }
    @page { size: A4; margin: 0; }
    @media print { body { background: #fff; } .resume-sheet { margin: 0; width: 100%; box-shadow: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <article class="resume-sheet tpl-${state.template}">${markup}</article>
</body>
</html>`;
  }

  function getResumeSlug() {
    return (state.fullName || "my-resume").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-resume";
  }

  function downloadHtml() {
    const slug = getResumeSlug();
    const blob = new Blob([buildStandaloneHtml()], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}-resume.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${slug}-resume.html (Free)`);
  }

  // Export: Direct PDF Download (with print-dialog fallback if offline)
  async function downloadPdf() {
    const slug = getResumeSlug();
    const fileName = `${slug}-resume.pdf`;
    const sheet = $("#resumeSheet");
    const buttons = ["#printPdfBtn", "#panelPdfBtn", "#downloadResumeTopBtn"]
      .map((sel) => $(sel))
      .filter(Boolean);

    if (typeof window.html2pdf !== "function") {
      showToast("Opening Save as PDF dialog...");
      window.print();
      return;
    }

    buttons.forEach((btn) => { btn.disabled = true; });
    showToast("Preparing your PDF download...");

    const stage = document.createElement("div");
    stage.style.cssText = "position:fixed;left:-10000px;top:0;width:794px;background:#fff;z-index:-1;";
    const clone = sheet.cloneNode(true);
    clone.style.transform = "none";
    clone.style.margin = "0";
    clone.style.boxShadow = "none";
    clone.style.width = "794px";
    clone.style.minHeight = "1123px";
    stage.appendChild(clone);
    document.body.appendChild(stage);

    try {
      const contentHeight = Math.max(1123, clone.scrollHeight);
      await window.html2pdf()
        .set({
          margin: 0,
          filename: fileName,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            width: 794,
            windowWidth: 794
          },
          jsPDF: {
            unit: "px",
            format: [794, contentHeight],
            orientation: "portrait",
            hotfixes: ["px_scaling"]
          }
        })
        .from(clone)
        .save();
      showToast(`Downloaded ${fileName}`);
    } catch {
      showToast("Opening Save as PDF dialog...");
      window.print();
    } finally {
      stage.remove();
      buttons.forEach((btn) => { btn.disabled = false; });
    }
  }

  // Export: Plain Text
  async function copyPlainText() {
    const lines = [
      (state.fullName || "YOUR NAME").toUpperCase(),
      state.jobTitle,
      [state.email, state.phone, state.location, state.website].filter(Boolean).join(" | "),
      ""
    ];
    if (state.summary.trim()) lines.push("SUMMARY", state.summary.trim(), "");
    const validExp = state.experience.filter((e) => e.title || e.company);
    if (validExp.length) {
      lines.push("WORK EXPERIENCE");
      validExp.forEach((e) => {
        lines.push(`${e.title} — ${e.company} (${e.dates})`);
        e.highlights.split(/\r?\n/).filter((b) => b.trim()).forEach((b) => lines.push(`- ${b.replace(/^[-•*]\s*/, "")}`));
        lines.push("");
      });
    }
    const validEdu = state.education.filter((e) => e.degree || e.school);
    if (validEdu.length) {
      lines.push("EDUCATION");
      validEdu.forEach((e) => lines.push(`${e.degree} — ${e.school} (${e.year})${e.notes ? ` | ${e.notes}` : ""}`));
      lines.push("");
    }
    if (state.skills.trim()) lines.push("SKILLS", state.skills.trim(), "");
    if (state.projects.trim()) lines.push("PROJECTS", state.projects.trim(), "");
    if (state.languages.trim()) lines.push("LANGUAGES", state.languages.trim(), "");
    if (state.certs.trim()) lines.push("CERTIFICATES", state.certs.trim());

    const text = lines.join("\n").trim();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast("Plain text resume copied");
  }

  // Bind all events
  function init() {
    $("#paperStage").classList.add("is-fit");

    // Tabs
    $$(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.tab;
        $$(".tab-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        $$(".tab-panel").forEach((p) => p.classList.toggle("is-active", p.dataset.panel === t));
      });
    });

    // Basic input bindings
    const map = {
      fullName: "fullName",
      jobTitle: "jobTitle",
      email: "email",
      phone: "phone",
      location: "location",
      website: "website",
      summary: "summary",
      skillsInput: "skills",
      projectsInput: "projects",
      languagesInput: "languages",
      certsInput: "certs"
    };
    Object.entries(map).forEach(([id, key]) => {
      $("#" + id).addEventListener("input", (e) => {
        state[key] = e.target.value;
        saveState();
        renderResume();
      });
    });

    // Add experience / education
    $("#addExpBtn").addEventListener("click", () => {
      state.experience.push({ title: "", company: "", dates: "", highlights: "" });
      saveState();
      renderExperienceInputs();
    });
    $("#addEduBtn").addEventListener("click", () => {
      state.education.push({ degree: "", school: "", year: "", notes: "" });
      saveState();
      renderEducationInputs();
    });

    // Auto-write summary
    $("#autoSummaryBtn").addEventListener("click", autoWriteSummary);

    // Clear / Sample
    $("#sampleBtn").addEventListener("click", () => {
      state = structuredClone(SAMPLE_DATA);
      saveState();
      syncFormFromState();
      renderResume();
      showToast("Sample resume loaded");
    });
    $("#clearAllBtn").addEventListener("click", () => {
      state = structuredClone(EMPTY_DATA);
      saveState();
      syncFormFromState();
      renderResume();
      showToast("Cleared — enter your own details");
    });

    // Templates, colors, fonts
    $$(".tpl-card").forEach((card) => {
      card.addEventListener("click", () => {
        state.template = card.dataset.tpl;
        syncFormFromState();
        saveState();
        renderResume();
      });
    });
    $$(".color-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        state.accent = dot.dataset.color;
        syncFormFromState();
        saveState();
        renderResume();
      });
    });
    $$(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.font = btn.dataset.font;
        syncFormFromState();
        saveState();
        renderResume();
      });
    });

    // Zoom
    $("#zoomFitBtn").addEventListener("click", () => {
      $("#paperStage").classList.add("is-fit");
      $("#zoomFitBtn").classList.add("is-active");
      $("#zoomFullBtn").classList.remove("is-active");
    });
    $("#zoomFullBtn").addEventListener("click", () => {
      $("#paperStage").classList.remove("is-fit");
      $("#zoomFullBtn").classList.add("is-active");
      $("#zoomFitBtn").classList.remove("is-active");
    });

    // Exports
    $("#printPdfBtn").addEventListener("click", downloadPdf);
    $("#panelPdfBtn").addEventListener("click", downloadPdf);
    $("#downloadResumeTopBtn").addEventListener("click", downloadPdf);
    $("#printFallbackBtn").addEventListener("click", () => window.print());
    $("#downloadHtmlBtn").addEventListener("click", downloadHtml);
    $("#panelHtmlBtn").addEventListener("click", downloadHtml);
    $("#copyTextBtn").addEventListener("click", copyPlainText);
    $("#copyTextTopBtn").addEventListener("click", copyPlainText);

    // Smart Auto-Fill Modal
    const openPaste = () => {
      $("#pasteModal").hidden = false;
      setTimeout(() => $("#rawDetailsInput").focus(), 60);
    };
    const closePaste = () => { $("#pasteModal").hidden = true; };

    $("#openPasteModalBtn").addEventListener("click", openPaste);
    $("#quickPasteBannerBtn").addEventListener("click", openPaste);
    $("#closePasteModal").addEventListener("click", closePaste);
    $("#pasteModal").addEventListener("click", (e) => {
      if (e.target.id === "pasteModal") closePaste();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closePaste();
    });

    $("#insertExamplePasteBtn").addEventListener("click", () => {
      $("#rawDetailsInput").value = `Name: Alex Rivera
Role: Frontend Developer
Email: alex.rivera@email.com
Phone: +1 555 234 5678
Location: Chicago, USA
Website: linkedin.com/in/alexrivera
Skills: HTML, CSS, JavaScript, React, Figma, Git
Education: B.S. in Computer Science, University of Illinois, 2024
Experience: Junior Web Developer at BrightWeb Studio (2024 - Present)
- Built responsive websites for 12 small business clients
- Improved mobile page load speed by 40%
Languages: English, Spanish`;
    });

    $("#generateFromPasteBtn").addEventListener("click", () => {
      const text = $("#rawDetailsInput").value.trim();
      if (!text) {
        showToast("Please paste your details first");
        return;
      }
      parseDetailsMessage(text);
      closePaste();
      showToast("Resume generated from your message!");
    });

    syncFormFromState();
    renderResume();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
