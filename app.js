/* ==========================================
   BA TICKETING COMMAND CENTRE
   FILE: app.js
   Version 1.0

   Main application controller
   ========================================== */

"use strict";

/* ==========================================
   1. APPLICATION SETTINGS
   ========================================== */

const BA_APP = {
  name: "BA Ticketing Command Centre",
  version: "1.0",
  currentPage: "dashboard",
  theme: "light"
};


/* ==========================================
   2. APPLICATION INITIALISATION
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

  initialiseNavigation();

  initialiseTheme();

  initialiseResilienceChecks();

  initialiseAvailabilityOptions();

  initialiseNormalOperations();

  initialiseGlobalCopyButtons();

  showPage("dashboard");

  console.log(
    `${BA_APP.name} v${BA_APP.version} initialised`
  );

});


/* ==========================================
   3. NAVIGATION
   ========================================== */

function initialiseNavigation() {

  const navigationButtons =
    document.querySelectorAll("[data-page]");

  navigationButtons.forEach(button => {

    button.addEventListener("click", () => {

      const page = button.dataset.page;

      showPage(page);

    });

  });

}


/**
 * Displays a selected application page.
 *
 * Example:
 * showPage("availability");
 */

function showPage(pageId) {

  const targetPage =
    document.getElementById(pageId);

  if (!targetPage || !targetPage.classList.contains("page")) {
    console.warn("Page not found:", pageId);
    return;
  }

  // Hide all application pages.

  document.querySelectorAll(".page").forEach(page => {

    page.classList.remove("active");

  });

  // Display selected page.

  targetPage.classList.add("active");

  // Update navigation highlighting.

  document.querySelectorAll(".nav-item").forEach(button => {

    const isActive =
      button.dataset.page === pageId;

    button.classList.toggle("active", isActive);

    if (isActive) {

      button.setAttribute("aria-current", "page");

    } else {

      button.removeAttribute("aria-current");

    }

  });

  BA_APP.currentPage = pageId;

  // Clear previous notifications.

  clearStatus();

  // Return to top of page.

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}


/* ==========================================
   4. LIGHT AND DARK MODE
   ========================================== */

function initialiseTheme() {

  const themeButton =
    document.getElementById("themeToggle");

  if (!themeButton) return;

  // Use the previously selected theme if available.

  let savedTheme = null;

  try {

    savedTheme = localStorage.getItem("ba-theme");

  } catch (error) {

    console.warn("Theme storage unavailable.");

  }

  // Default to the user's system preference.

  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  const initialTheme =
    savedTheme === "dark" || savedTheme === "light"
      ? savedTheme
      : prefersDark
        ? "dark"
        : "light";

  applyTheme(initialTheme);

  themeButton.addEventListener("click", () => {

    const nextTheme =
      BA_APP.theme === "dark"
        ? "light"
        : "dark";

    applyTheme(nextTheme);

  });

}


/**
 * Applies the selected colour theme.
 */

function applyTheme(theme) {

  const selectedTheme =
    theme === "dark" ? "dark" : "light";

  document.documentElement.setAttribute(
    "data-theme",
    selectedTheme
  );

  BA_APP.theme = selectedTheme;

  const themeButton =
    document.getElementById("themeToggle");

  if (themeButton) {

    themeButton.textContent =
      selectedTheme === "dark"
        ? "☀ Light Mode"
        : "☾ Dark Mode";

    themeButton.setAttribute(
      "aria-label",
      selectedTheme === "dark"
        ? "Switch to light mode"
        : "Switch to dark mode"
    );

  }

  try {

    localStorage.setItem(
      "ba-theme",
      selectedTheme
    );

  } catch (error) {

    console.warn("Unable to save theme preference.");

  }

}


/* ==========================================
   5. GLOBAL NOTIFICATIONS
   ========================================== */

/**
 * Displays an application notification.
 *
 * Types:
 * success
 * error
 *
 * Example:
 * showStatus("Command copied!", "success");
 */

let statusTimeout = null;

function showStatus(message, type = "success") {

  const statusElement =
    document.getElementById("globalStatus");

  if (!statusElement) return;

  if (statusTimeout) {
    clearTimeout(statusTimeout);
  }

  statusElement.textContent = message;

  statusElement.className =
    "status-message " +
    (type === "error" ? "error" : "success");

  statusElement.setAttribute(
    "role",
    type === "error" ? "alert" : "status"
  );

  // Automatically hide notification.

  statusTimeout = setTimeout(() => {

    clearStatus();

  }, 5000);

}


/**
 * Clears the current notification.
 */

function clearStatus() {

  const statusElement =
    document.getElementById("globalStatus");

  if (!statusElement) return;

  if (statusTimeout) {
    clearTimeout(statusTimeout);
    statusTimeout = null;
  }

  statusElement.textContent = "";

  statusElement.className = "status-message";

}


/* ==========================================
   6. COPY TO CLIPBOARD
   ========================================== */

/**
 * Copies text to the clipboard.
 *
 * Returns true when copying succeeds.
 *
 * Example:
 * await copyCommand("ANLHRBOM");
 */

async function copyCommand(command, button = null) {

  const text = String(command || "").trim();

  if (!text) {

    showStatus(
      "There is no command to copy.",
      "error"
    );

    return false;

  }

  try {

    if (!navigator.clipboard ||
        !navigator.clipboard.writeText) {

      throw new Error("Clipboard API unavailable");

    }

    await navigator.clipboard.writeText(text);

    showStatus(
      "Command copied successfully!",
      "success"
    );

    // Temporarily change button appearance.

    if (button) {

      const originalText =
        button.dataset.originalText ||
        button.textContent;

      button.dataset.originalText = originalText;

      button.textContent = "✓ Copied!";

      button.disabled = true;

      setTimeout(() => {

        if (button.isConnected) {

          button.textContent = originalText;

          button.disabled = false;

        }

      }, 1200);

    }

    return true;

  } catch (error) {

    console.error("Clipboard error:", error);

    showStatus(
      "Copy failed. Check browser clipboard permissions.",
      "error"
    );

    return false;

  }

}


/* ==========================================
   7. GLOBAL COPY BUTTONS
   ========================================== */

/**
 * Supports buttons using:
 *
 * data-copy="ANLHRBOM"
 *
 * Or:
 *
 * data-copy-target="elementId"
 */

function initialiseGlobalCopyButtons() {

  document.addEventListener("click", async event => {

    const button =
      event.target.closest(
        "[data-copy], [data-copy-target]"
      );

    if (!button) return;

    let command = "";

    if (button.hasAttribute("data-copy")) {

      command = button.dataset.copy;

    } else {

      const targetId =
        button.dataset.copyTarget;

      const target =
        document.getElementById(targetId);

      if (target) {

        command = target.textContent;

      }

    }

    await copyCommand(command, button);

  });

}


/* ==========================================
   8. NORMAL OPERATIONS
   ========================================== */

function initialiseNormalOperations() {

  const startButton =
    document.getElementById("startNormal");

  if (!startButton) return;

  startButton.addEventListener("click", () => {

    /*
      The original JFE booking generator
      will be connected in jfe.js.

      Do not generate placeholder booking
      commands or bypass the existing rules.
    */

    if (typeof window.startJFENormal === "function") {

      window.startJFENormal();

    } else {

      showStatus(
        "The JFE booking module is not connected yet.",
        "error"
      );

    }

  });

}


/* ==========================================
   9. RESILIENCE AGREEMENT
   ========================================== */

function initialiseResilienceChecks() {

  const availabilityCheck =
    document.getElementById("resilienceCheck1");

  const agreementCheck =
    document.getElementById("resilienceCheck2");

  const continueButton =
    document.getElementById("startResilience");

  if (!availabilityCheck ||
      !agreementCheck ||
      !continueButton) {

    return;

  }

  /**
   * Both confirmations are required.
   */

  function updateContinueButton() {

    continueButton.disabled = !(
      availabilityCheck.checked &&
      agreementCheck.checked
    );

  }

  availabilityCheck.addEventListener(
    "change",
    updateContinueButton
  );

  agreementCheck.addEventListener(
    "change",
    updateContinueButton
  );

  continueButton.addEventListener("click", () => {

    if (!availabilityCheck.checked ||
        !agreementCheck.checked) {

      showStatus(
        "Please complete both resilience confirmations.",
        "error"
      );

      return;

    }

    /*
      Connect to the existing JFE
      resilience booking workflow.
    */

    if (typeof window.startJFEResilience === "function") {

      window.startJFEResilience();

    } else {

      showStatus(
        "The JFE resilience module is not connected yet.",
        "error"
      );

    }

  });

  updateContinueButton();

}


/* ==========================================
   10. ADVANCED AVAILABILITY OPTIONS
   ========================================== */

function initialiseAvailabilityOptions() {

  const toggleButton =
    document.getElementById(
      "advancedAvailabilityToggle"
    );

  const advancedPanel =
    document.getElementById(
      "advancedAvailability"
    );

  if (!toggleButton || !advancedPanel) return;

  toggleButton.addEventListener("click", () => {

    const isCurrentlyHidden =
      advancedPanel.hidden;

    advancedPanel.hidden = !isCurrentlyHidden;

    toggleButton.setAttribute(
      "aria-expanded",
      String(isCurrentlyHidden)
    );

    toggleButton.textContent =
      isCurrentlyHidden
        ? "Hide Advanced Options"
        : "Advanced Options";

  });

}


/* ==========================================
   11. INPUT HELPERS
   ========================================== */

/**
 * Converts an airport code to uppercase.
 *
 * Example:
 * lhr -> LHR
 */

function normaliseAirportCode(value) {

  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 3);

}


/**
 * Validates an airport code.
 */

function isValidAirportCode(value) {

  return /^[A-Z]{3}$/.test(
    String(value || "").trim().toUpperCase()
  );

}


/**
 * Normalises a six-character PNR.
 */

function normalisePNR(value) {

  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);

}


/**
 * Validates PNR format.
 *
 * This checks format only.
 * It does not verify a live booking.
 */

function isValidPNR(value) {

  return /^[A-Z0-9]{6}$/.test(
    String(value || "").trim().toUpperCase()
  );

}


/* ==========================================
   12. AMADEUS DATE FORMATTING
   ========================================== */

const AMADEUS_MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC"
];


/**
 * Converts an HTML date input value
 * into DDMMM format.
 *
 * Example:
 * 2027-01-19 -> 19JAN
 */

function formatAmadeusDate(dateValue) {

  if (!dateValue) return "";

  const match = String(dateValue).match(
    /^(\d{4})-(\d{2})-(\d{2})$/
  );

  if (!match) return "";

  const year = Number(match[1]);

  const month = Number(match[2]);

  const day = Number(match[3]);

  if (
    year < 1900 ||
    year > 2100 ||
    month < 1 ||
    month > 12
  ) {

    return "";

  }

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  // Reject invalid calendar dates.

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {

    return "";

  }

  return (
    String(day).padStart(2, "0") +
    AMADEUS_MONTHS[month - 1]
  );

}


/* ==========================================
   13. WORKFLOW PROGRESS
   ========================================== */

/**
 * Updates a progress indicator.
 *
 * Example:
 * updateProgress("progressBar", 2, 3);
 */

function updateProgress(elementId, completed, total) {

  const progressBar =
    document.getElementById(elementId);

  if (!progressBar) return;

  const safeTotal = Math.max(
    1,
    Number(total) || 1
  );

  const safeCompleted = Math.min(
    safeTotal,
    Math.max(0, Number(completed) || 0)
  );

  const percentage =
    Math.round(
      (safeCompleted / safeTotal) * 100
    );

  progressBar.style.width =
    percentage + "%";

  progressBar.setAttribute(
    "role",
    "progressbar"
  );

  progressBar.setAttribute(
    "aria-valuemin",
    "0"
  );

  progressBar.setAttribute(
    "aria-valuemax",
    "100"
  );

  progressBar.setAttribute(
    "aria-valuenow",
    String(percentage)
  );

}


/* ==========================================
   14. APPLICATION UTILITIES
   ========================================== */

/**
 * Creates a standard button.
 */

function createButton(
  label,
  className = "btn btn-primary"
) {

  const button =
    document.createElement("button");

  button.type = "button";

  button.className = className;

  button.textContent = label;

  return button;

}


/**
 * Creates a command display element.
 */

function createCommandDisplay(command) {

  const container =
    document.createElement("div");

  container.className = "command-output";

  const code =
    document.createElement("code");

  code.textContent = command;

  const button =
    createButton(
      "Copy",
      "btn btn-copy"
    );

  button.addEventListener("click", () => {

    copyCommand(command, button);

  });

  container.appendChild(code);

  container.appendChild(button);

  return container;

}


/* ==========================================
   END OF APP.JS
   ========================================== */
