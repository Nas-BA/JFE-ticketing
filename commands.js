/* ==========================================
   BA TICKETING COMMAND CENTRE
   FILE: commands.js
   Version 1.0

   Searchable Amadeus Command Library
   ========================================== */

"use strict";

/* ==========================================
   1. COMMAND DATABASE
   ========================================== */

const AMADEUS_COMMANDS = [

  /* AVAILABILITY */

  {
    category: "Availability",
    name: "Availability Now",
    command: "ANLHRBOM",
    description:
      "Displays flight availability between two airports.",
    example:
      "ANLHRBOM",
    notes:
      "Replace LHR and BOM with the required airport codes."
  },

  {
    category: "Availability",
    name: "Availability by Date",
    command: "AN19DECLHRBOM",
    description:
      "Displays flight availability for a selected date.",
    example:
      "AN19DECLHRBOM",
    notes:
      "19DEC is the travel date."
  },

  {
    category: "Availability",
    name: "Scheduled Flights",
    command: "SNLHRBOM",
    description:
      "Displays scheduled flight availability.",
    example:
      "SNLHRBOM",
    notes:
      "SN is used for schedule-based availability searches."
  },

  {
    category: "Availability",
    name: "Flight Timetable",
    command: "TNLHRBOM",
    description:
      "Displays timetable information for a route.",
    example:
      "TNLHRBOM",
    notes:
      "Useful for checking when flights operate."
  },

  {
    category: "Availability",
    name: "Oneworld Availability",
    command: "AN*O17FEBCDGLHR",
    description:
      "Searches availability using the Oneworld airline filter.",
    example:
      "AN*O17FEBCDGLHR",
    notes:
      "Based on the Oneworld command pattern supplied for this project."
  },

  {
    category: "Availability",
    name: "All Airlines",
    command: "AN1A17FEBCDGLHR",
    description:
      "Displays availability using the all-airlines option.",
    example:
      "AN1A17FEBCDGLHR",
    notes:
      "Uses the 1A availability format supplied."
  },

  {
    category: "Availability",
    name: "British Airways Only",
    command: "ANLHRBOM/A+BA",
    description:
      "Filters the availability display to British Airways.",
    example:
      "ANLHRBOM/A+BA",
    notes:
      "BA is the British Airways airline code."
  },

  {
    category: "Availability",
    name: "Exclude Codeshares",
    command: "ANLHRBOM/A+YY",
    description:
      "Applies the codeshare exclusion filter supplied for this tool.",
    example:
      "ANLHRBOM/A+YY",
    notes:
      "Confirm the filter behaviour in your Amadeus environment."
  },

  {
    category: "Availability",
    name: "Iberia and American Airlines",
    command: "AN1A17FEBCDGLHR/A+IB,AA",
    description:
      "Filters the availability search using Iberia and American Airlines.",
    example:
      "AN1A17FEBCDGLHR/A+IB,AA",
    notes:
      "IB represents Iberia and AA represents American Airlines."
  },

  {
    category: "Availability",
    name: "Club Cabin",
    command: "AN1A17FEBCDGLHR/KC",
    description:
      "Searches availability using the Club cabin qualifier.",
    example:
      "AN1A17FEBCDGLHR/KC",
    notes:
      "K is the cabin qualifier in the supplied example."
  },

  {
    category: "Availability",
    name: "Booking Class J",
    command: "AN1A17FEBCDGLHR/CJ",
    description:
      "Searches availability using booking class J.",
    example:
      "AN1A17FEBCDGLHR/CJ",
    notes:
      "Change J to the required booking class."
  },

  {
    category: "Availability",
    name: "Iberia Club Availability for Eight",
    command: "AN1A17FEBCDGLHR/KC/A+IB/B8",
    description:
      "Searches Iberia availability in Club cabin for eight passengers.",
    example:
      "AN1A17FEBCDGLHR/KC/A+IB/B8",
    notes:
      "Combines cabin, airline and passenger-count qualifiers."
  },

  {
    category: "Availability",
    name: "Actual Availability",
    command: "ACL7",
    description:
      "Requests actual availability for line seven.",
    example:
      "ACL7",
    notes:
      "Change 7 to the relevant line number."
  },

  {
    category: "Availability",
    name: "Train Availability",
    command: "AN1AEDI/A9B",
    description:
      "Searches train availability using the AccessRail example.",
    example:
      "AN1AEDI/A9B",
    notes:
      "9B is the AccessRail code in the supplied example."
  },

  /* CONNECTIONS */

  {
    category: "Connections",
    name: "Connection Options",
    command: "DRT1ALHRSYD",
    description:
      "Displays connection options between London Heathrow and Sydney.",
    example:
      "DRT1ALHRSYD",
    notes:
      "DRT is used in the supplied connection-search example."
  },

  {
    category: "Connections",
    name: "Connect via Singapore",
    command: "AN1ASYD/XSIN",
    description:
      "Searches flights to Sydney with a connection via Singapore.",
    example:
      "AN1ASYD/XSIN",
    notes:
      "SIN is the connecting airport."
  },

  {
    category: "Connections",
    name: "Minimum Connection Time",
    command: "DM4/5",
    description:
      "Displays minimum connection time information between segments four and five.",
    example:
      "DM4/5",
    notes:
      "Change the segment numbers as required."
  },

  /* FLIGHT INFORMATION */

  {
    category: "Flight Information",
    name: "Flight Distance",
    command: "FQMJFKMIA",
    description:
      "Displays distance information between JFK and Miami.",
    example:
      "FQMJFKMIA",
    notes:
      "Replace the airport codes with the required route."
  },

  /* TICKETING */

  {
    category: "Ticketing",
    name: "Ticketing Agreement",
    command: "TGAD-BA/AF",
    description:
      "Displays ticketing agreement information between British Airways and Air France.",
    example:
      "TGAD-BA/AF",
    notes:
      "Responses may include T for ticket, P for paper, E for electronic ticket and D for EMD."
  },

  /* PNR MANAGEMENT */

  {
    category: "PNR Management",
    name: "Retrieve Booking",
    command: "RTABC123",
    description:
      "Retrieves an existing booking using its six-character PNR.",
    example:
      "RTABC123",
    notes:
      "Replace ABC123 with the correct booking reference."
  },

  {
    category: "PNR Management",
    name: "Protect Booking",
    command: "SKPORTBA",
    description:
      "Adds the booking protection entry supplied for this workflow.",
    example:
      "SKPORTBA",
    notes:
      "Retrieve and verify the correct PNR before using this entry."
  },

  {
    category: "PNR Management",
    name: "Cancel Itinerary",
    command: "XI",
    description:
      "Cancels the itinerary in the active PNR.",
    example:
      "XI",
    notes:
      "CAUTION: Verify the correct PNR and itinerary before executing."
  },

  {
    category: "PNR Management",
    name: "End and Retrieve",
    command: "ER",
    description:
      "Ends the transaction and retrieves the PNR.",
    example:
      "ER",
    notes:
      "Used to save changes made to the booking."
  }

];


/* ==========================================
   2. LIBRARY INITIALISATION
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

  initialiseCommandLibrary();

});


function initialiseCommandLibrary() {

  const searchInput =
    document.getElementById("commandSearch");

  const results =
    document.getElementById("commandLibraryResults");

  if (!searchInput || !results) return;

  // Create category filter.

  const filterContainer =
    document.createElement("div");

  filterContainer.className = "panel";

  const filterLabel =
    document.createElement("label");

  filterLabel.textContent = "Command Category";

  filterLabel.setAttribute(
    "for",
    "commandCategory"
  );

  const categorySelect =
    document.createElement("select");

  categorySelect.id = "commandCategory";

  const categories = [
    "All Categories",
    ...new Set(
      AMADEUS_COMMANDS.map(
        command => command.category
      )
    )
  ];

  categories.forEach(category => {

    const option =
      document.createElement("option");

    option.value =
      category === "All Categories"
        ? ""
        : category;

    option.textContent = category;

    categorySelect.appendChild(option);

  });

  filterContainer.appendChild(filterLabel);

  filterContainer.appendChild(categorySelect);

  results.before(filterContainer);

  // Search events.

  searchInput.addEventListener("input", () => {

    renderCommandLibrary();

  });

  categorySelect.addEventListener("change", () => {

    renderCommandLibrary();

  });

  renderCommandLibrary();

}


/* ==========================================
   3. SEARCH AND FILTER
   ========================================== */

function getFilteredCommands() {

  const searchInput =
    document.getElementById("commandSearch");

  const categorySelect =
    document.getElementById("commandCategory");

  const searchTerm =
    String(searchInput?.value || "")
      .trim()
      .toLowerCase();

  const selectedCategory =
    categorySelect?.value || "";

  return AMADEUS_COMMANDS.filter(command => {

    const matchesCategory =
      !selectedCategory ||
      command.category === selectedCategory;

    const searchableText = [
      command.name,
      command.command,
      command.description,
      command.category,
      command.notes
    ].join(" ").toLowerCase();

    const matchesSearch =
      !searchTerm ||
      searchableText.includes(searchTerm);

    return matchesCategory && matchesSearch;

  });

}


/* ==========================================
   4. RENDER COMMAND LIBRARY
   ========================================== */

function renderCommandLibrary() {

  const container =
    document.getElementById(
      "commandLibraryResults"
    );

  if (!container) return;

  container.innerHTML = "";

  const commands =
    getFilteredCommands();

  // Result counter.

  const counter =
    document.createElement("p");

  counter.className = "description";

  counter.textContent =
    commands.length +
    " command" +
    (commands.length === 1 ? "" : "s") +
    " available";

  container.appendChild(counter);

  // No results.

  if (commands.length === 0) {

    const emptyPanel =
      document.createElement("div");

    emptyPanel.className = "panel";

    const emptyHeading =
      document.createElement("h3");

    emptyHeading.textContent =
      "No commands found";

    const emptyText =
      document.createElement("p");

    emptyText.textContent =
      "Try another command, keyword or category.";

    emptyPanel.appendChild(emptyHeading);

    emptyPanel.appendChild(emptyText);

    container.appendChild(emptyPanel);

    return;

  }

  // Render cards.

  commands.forEach(command => {

    const card =
      createLibraryCommandCard(command);

    container.appendChild(card);

  });

}


/* ==========================================
   5. COMMAND CARDS
   ========================================== */

function createLibraryCommandCard(command) {

  const card =
    document.createElement("div");

  card.className = "workflow-card";

  /* CATEGORY */

  const category =
    document.createElement("span");

  category.className = "eyebrow";

  category.textContent =
    command.category;

  card.appendChild(category);

  /* COMMAND NAME */

  const title =
    document.createElement("h3");

  title.textContent =
    command.name;

  card.appendChild(title);

  /* DESCRIPTION */

  const description =
    document.createElement("p");

  description.className = "description";

  description.textContent =
    command.description;

  card.appendChild(description);

  /* COMMAND OUTPUT */

  const commandDisplay =
    createCommandDisplay(command.command);

  card.appendChild(commandDisplay);

  /* ADDITIONAL INFORMATION */

  const details =
    document.createElement("details");

  details.style.marginTop = "15px";

  const summary =
    document.createElement("summary");

  summary.textContent =
    "More Information";

  summary.style.cursor = "pointer";

  summary.style.fontWeight = "700";

  summary.style.fontSize = "13px";

  details.appendChild(summary);

  const notes =
    document.createElement("p");

  notes.className = "description";

  notes.textContent =
    command.notes;

  details.appendChild(notes);

  card.appendChild(details);

  return card;

}


/* ==========================================
   6. OPEN LIBRARY WITH SEARCH
   ========================================== */

/**
 * Allows another module to open the
 * command library with a search term.
 *
 * Example:
 *
 * openCommandLibrary("availability");
 */

function openCommandLibrary(searchTerm = "") {

  showPage("library");

  const searchInput =
    document.getElementById("commandSearch");

  if (searchInput) {

    searchInput.value = searchTerm;

  }

  renderCommandLibrary();

}


/* ==========================================
   7. COMMAND COUNT
   ========================================== */

function getCommandLibraryCount() {

  return AMADEUS_COMMANDS.length;

}


/* ==========================================
   END OF COMMANDS.JS
   ========================================== */
