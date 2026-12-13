// Classic (non-module) content script — uses a dynamic import() for the
// shared, unit-tested logic in lib/field-matcher.js (declared in
// web_accessible_resources in manifest.json).
(async () => {
  const { parseJobFromUrl, categoryForLabel } = await import(
    chrome.runtime.getURL("lib/field-matcher.js")
  );

  const job = parseJobFromUrl(location.hostname, location.pathname);
  if (!job) return; // not a page we recognize as a job posting/application

  injectButton();

  function injectButton() {
    const button = document.createElement("button");
    button.id = "jobsathi-fill-button";
    button.textContent = "Fill with JobSathi";
    button.addEventListener("click", handleFillClick);
    document.body.appendChild(button);
  }

  function showStatus(text, isError = false) {
    let banner = document.getElementById("jobsathi-status-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "jobsathi-status-banner";
      document.body.appendChild(banner);
    }
    banner.textContent = text;
    banner.classList.toggle("jobsathi-error", isError);
    banner.style.display = "block";
  }

  async function handleFillClick() {
    showStatus("Looking up your prepared application…");

    const data = await chrome.runtime.sendMessage({
      type: "LOOKUP_APPLICATION",
      payload: job,
    });

    if (data.error) return showStatus(data.error, true);
    if (!data.found) {
      return showStatus(
        "No prepared application found for this job yet — prepare one in JobSathi first.",
        true
      );
    }

    const filler = SITE_FILLERS[job.source];
    const fileInput = filler ? filler(data) : null;
    fillCustomQuestions(data);

    if (fileInput) {
      showStatus("Attaching your tailored resume…");
      const attached = await attachResume(fileInput, data.applicationId);
      if (!attached) {
        showStatus(
          "Filled what we could, but couldn't attach your resume automatically — please attach it yourself.",
          true
        );
        return;
      }
    }

    showStatus("Please review everything and click Submit yourself.");
  }

  // --- Filling helpers -------------------------------------------------

  function setValue(el, value) {
    if (!el || value == null || value === "") return;
    const proto =
      el.tagName === "TEXTAREA"
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
    // Native setters, not el.value = ..., so React/Vue-controlled inputs on
    // these ATS pages actually notice the change (plain assignment is
    // silently ignored by frameworks that hook the setter).
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function findLabelText(el) {
    if (el.id) {
      const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (label) return label.innerText;
    }
    const parentLabel = el.closest("label");
    if (parentLabel) return parentLabel.innerText;

    let node = el.parentElement;
    for (let depth = 0; depth < 5 && node; depth++, node = node.parentElement) {
      const label = node.querySelector("label");
      if (label && label.innerText.trim()) return label.innerText;
    }
    return "";
  }

  // Scans every text-ish field on the page and fills the ones whose label
  // matches a known category (LinkedIn, notice period, etc.) — works the
  // same way across all three ATSs, since each uses its own field naming
  // for custom questions but all render a human-readable label.
  function fillCustomQuestions(data) {
    const fields = document.querySelectorAll(
      "input[type=text], input[type=email], input[type=tel], input[type=url], textarea"
    );
    for (const field of fields) {
      const category = categoryForLabel(findLabelText(field));
      if (!category) continue;
      const value = data.profile[category] ?? data.screeningAnswers?.[category];
      setValue(field, value);
    }
  }

  async function attachResume(fileInput, applicationId) {
    const response = await chrome.runtime.sendMessage({
      type: "FETCH_RESUME_PDF",
      applicationId,
    });
    if (response.error || !response.base64) return false;

    const bytes = Uint8Array.from(atob(response.base64), (c) => c.charCodeAt(0));
    const file = new File([bytes], "tailored-resume.pdf", { type: "application/pdf" });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    fileInput.files = transfer.files;
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  // Each ATS names its core fields differently — these were found by
  // inspecting real, live application forms (see PROGRESS.md). Returns the
  // resume file input, or null if this ATS/page doesn't have one.
  const SITE_FILLERS = {
    greenhouse(data) {
      const [first, ...rest] = (data.profile.fullName || "").split(" ");
      setValue(document.querySelector("#first_name"), first);
      setValue(document.querySelector("#last_name"), rest.join(" "));
      setValue(document.querySelector("#email"), data.profile.email);
      setValue(document.querySelector("#phone"), data.profile.phone);
      return document.querySelector("#resume");
    },
    lever(data) {
      setValue(document.querySelector('input[name="name"]'), data.profile.fullName);
      setValue(document.querySelector('input[name="email"]'), data.profile.email);
      setValue(document.querySelector('input[name="phone"]'), data.profile.phone);
      setValue(document.querySelector('input[name="urls[LinkedIn]"]'), data.profile.linkedinUrl);
      setValue(document.querySelector('input[name="urls[GitHub]"]'), data.profile.githubUrl);
      setValue(document.querySelector('input[name="urls[Portfolio]"]'), data.profile.portfolioUrl);
      return document.querySelector('input[name="resume"]');
    },
    ashby(data) {
      setValue(document.querySelector("#_systemfield_name"), data.profile.fullName);
      setValue(document.querySelector("#_systemfield_email"), data.profile.email);
      setValue(document.querySelector("#_systemfield_phone"), data.profile.phone);
      return document.querySelector("#_systemfield_resume");
    },
  };
})();
