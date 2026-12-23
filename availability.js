/* ==========================================
   BA TICKETING COMMAND CENTRE
   FILE: availability.js
   Version 1.0

   Amadeus Availability Command Builder
   ========================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  initialiseAvailabilityBuilder();

});


/* ==========================================
   1. INITIALISE AVAILABILITY BUILDER
   ========================================== */

function initialiseAvailabilityBuilder() {

  const generateButton =
    document.getElementById("generateAvailability");

  const copyButton =
    document.getElementById("copyAvailability");

  const resultElement =
    document.getElementById("availabilityResult");

  if (!generateButton || !copyButton || !resultElement) {
    console.warn("Availability builder elements not found.");
    return;
  }

  // Prevent copying placeholder text.

  copyButton.disabled = true;

  generateButton.addEventListener("click", () => {

    generateAvailabilityCommand();

  });

  copyButton.addEventListener("click", async () => {

    const command = resultElement.dataset.command;

    if (!command) {

      showStatus(
        "Please generate a valid availability command first.",
        "error"
      );

      return;

    }

    await copyCommand(command, copyButton);

  });

  // Automatically clear outdated results when inputs change.

  const inputIds = [
    "availabilityFrom",
    "availabilityTo",
    "availabilityDate",
    "availabilityType",
    "airlineFilter",
    "availabilityCabin",
    "availabilityClass"
  ];

  inputIds.forEach(id => {

    const element = document.getElementById(id);

    if (!element) return;

    element.addEventListener("input", () => {

      clearAvailabilityResult();

    });

    element.addEventListener("change", () => {

      clearAvailabilityResult();

    });

  });

}


/* ==========================================
   2. GENERATE AVAILABILITY COMMAND
   ========================================== */

function generateAvailabilityCommand() {

  const fromInput =
    document.getElementById("availabilityFrom");

  const toInput =
    document.getElementById("availabilityTo");

  const dateInput =
    document.getElementById("availabilityDate");

  const typeInput =
    document.getElementById("availabilityType");

  const airlineInput =
    document.getElementById("airlineFilter");

  const cabinInput =
    document.getElementById("availabilityCabin");

  const classInput =
    document.getElementById("availabilityClass");

  const resultElement =
    document.getElementById("availabilityResult");

  const descriptionElement =
    document.getElementById("availabilityDescription");

  const copyButton =
    document.getElementById("copyAvailability");

  // Normalise airport codes.

  const from =
    normaliseAirportCode(fromInput.value);

  const to =
    normaliseAirportCode(toInput.value);

  // Validate airports.

  if (!isValidAirportCode(from)) {

    showStatus(
      "Please enter a valid 3-letter departure airport code.",
      "error"
    );

    fromInput.focus();
    return;

  }

  if (!isValidAirportCode(to)) {

    showStatus(
      "Please enter a valid 3-letter destination airport code.",
      "error"
    );

    toInput.focus();
    return;

  }

  if (from === to) {

    showStatus(
      "Departure and destination airports must be different.",
      "error"
    );

    toInput.focus();
    return;

  }

  fromInput.value = from;
  toInput.value = to;

  // Search type.

  const allowedTypes = ["AN", "SN", "TN"];

  const searchType =
    allowedTypes.includes(typeInput.value)
      ? typeInput.value
      : "AN";

  // Date.

  const rawDate = dateInput.value;

  const formattedDate =
    formatAmadeusDate(rawDate);

  if (rawDate && !formattedDate) {

    showStatus(
      "Please select a valid travel date.",
      "error"
    );

    return;

  }

  // Airline filter.

  const airlineFilter =
    airlineInput.value || "";

  const allowedFilters = [
    "",
    "/A+BA",
    "/A+YY"
  ];

  if (!allowedFilters.includes(airlineFilter)) {

    showStatus(
      "Invalid airline filter selected.",
      "error"
    );

    return;

  }

  // Cabin and booking class.

  const cabin =
    cabinInput.value || "";

  const bookingClass =
    String(classInput.value || "")
      .trim()
      .toUpperCase();

  if (bookingClass && !/^[A-Z]$/.test(bookingClass)) {

    showStatus(
      "Booking class must be one letter, such as J or M.",
      "error"
    );

    classInput.focus();
    return;

  }

  // Build the command.

  let command = searchType;

  if (formattedDate) {

    command += formattedDate;

  }

  command += from + to;

  /*
    Airline filters use the patterns
    supplied for this project.

    Example:
    ANLHRBOM/A+BA
  */

  if (airlineFilter) {

    command += airlineFilter;

  }

  /*
    Advanced availability qualifiers.

    These follow the examples supplied
    by the user and require validation
    against the operational Amadeus setup.
  */

  if (cabin === "C") {

    command += "/KC";

  }

  if (bookingClass) {

    command += "/C" + bookingClass;

  }

  // Display the command.

  resultElement.textContent = command;

  resultElement.dataset.command = command;

  copyButton.disabled = false;

  // Generate explanation.

  const description =
    buildAvailabilityDescription({
      from,
      to,
      formattedDate,
      searchType,
      airlineFilter,
      cabin,
      bookingClass
    });

  descriptionElement.textContent = description;

  showStatus(
    "Availability command generated successfully.",
    "success"
  );

}


/* ==========================================
   3. COMMAND DESCRIPTION
   ========================================== */

function buildAvailabilityDescription(options) {

  const {
    from,
    to,
    formattedDate,
    searchType,
    airlineFilter,
    cabin,
    bookingClass
  } = options;

  const descriptions = [];

  // Search type.

  switch (searchType) {

    case "AN":
      descriptions.push("Search available flights");
      break;

    case "SN":
      descriptions.push("Search scheduled flights");
      break;

    case "TN":
      descriptions.push("Display flight timetable information");
      break;

  }

  // Route.

  descriptions.push(
    `from ${from} to ${to}`
  );

  // Date.

  if (formattedDate) {

    descriptions.push(
      `on ${formattedDate}`
    );

  }

  // Airline filter.

  if (airlineFilter === "/A+BA") {

    descriptions.push(
      "showing British Airways flights only"
    );

  }

  if (airlineFilter === "/A+YY") {

    descriptions.push(
      "using the selected codeshare exclusion filter"
    );

  }

  // Cabin.

  if (cabin === "C") {

    descriptions.push(
      "with Club cabin selected"
    );

  }

  // Booking class.

  if (bookingClass) {

    descriptions.push(
      `with booking class ${bookingClass}`
    );

  }

  return descriptions.join(", ") + ".";

}


/* ==========================================
   4. CLEAR AVAILABILITY RESULTS
   ========================================== */

function clearAvailabilityResult() {

  const resultElement =
    document.getElementById("availabilityResult");

  const descriptionElement =
    document.getElementById("availabilityDescription");

  const copyButton =
    document.getElementById("copyAvailability");

  if (resultElement) {

    resultElement.textContent =
      "Enter your search details.";

    delete resultElement.dataset.command;

  }

  if (descriptionElement) {

    descriptionElement.textContent = "";

  }

  if (copyButton) {

    copyButton.disabled = true;

  }

}


/* ==========================================
   5. OPTIONAL QUICK SEARCH FUNCTION
   ========================================== */

/**
 * Allows other modules to open the
 * availability builder with a route.
 *
 * Example:
 *
 * openAvailabilitySearch("LHR", "BOM");
 */

function openAvailabilitySearch(from = "", to = "") {

  showPage("availability");

  const fromInput =
    document.getElementById("availabilityFrom");

  const toInput =
    document.getElementById("availabilityTo");

  if (fromInput) {

    fromInput.value =
      normaliseAirportCode(from);

  }

  if (toInput) {

    toInput.value =
      normaliseAirportCode(to);

  }

  clearAvailabilityResult();

}


/* ==========================================
   6. EXAMPLE COMMANDS
   ========================================== */

/*
  STANDARD AVAILABILITY

  ANLHRBOM


  BRITISH AIRWAYS ONLY

  ANLHRBOM/A+BA


  EXCLUDE CODESHARES

  ANLHRBOM/A+YY


  SPECIFIC DATE

  AN19JANLHRBOM


  SCHEDULED FLIGHTS

  SNLHRBOM


  TIMETABLE

  TNLHRBOM


  CLUB CABIN

  ANLHRBOM/KC


  BOOKING CLASS J

  ANLHRBOM/CJ

*/


/* ==========================================
   END OF AVAILABILITY.JS
   ========================================== */
