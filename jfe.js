/* ==========================================
   BA TICKETING COMMAND CENTRE
   FILE: jfe.js
   JFE Booking Generator
   Based on V14.8
   ========================================== */

"use strict";

(function () {

  const MONTHS = [
    "JAN", "FEB", "MAR", "APR",
    "MAY", "JUN", "JUL", "AUG",
    "SEP", "OCT", "NOV", "DEC"
  ];

  let mode = "normal";
  let crew = [];
  let copySteps = [];
  let copyIndex = 0;

  const POSITIONS = {
    normal: ["CA", "FO", "IFM", "IFL", "IFL CAT6", "CCW"],
    resilience: ["IFM", "IFL", "CCW"]
  };

  function isTech(position) {
    return ["CA", "FO"].includes(position);
  }

  function getSurname(position) {
    return isTech(position) ? "POSTECH" : "POSCAB";
  }

  function getClass(position) {
    return mode === "resilience"
      ? "I"
      : isTech(position) ? "I" : "M";
  }

  function get04Code(position) {
    if (mode === "resilience") {
      if (position === "IFM") return "F11";
      if (position === "IFL") return "F12";
      if (position === "CCW") return "J12";
    }

    const codes = {
      CA: "F07",
      FO: "F10",
      IFM: "F11",
      "IFL CAT6": "F12",
      IFL: "J12",
      CCW: "J12"
    };

    return codes[position] || "J12";
  }

  function formatDate(value) {
    if (!value) return "";

    const match = value.match(
      /^(\d{4})-(\d{2})-(\d{2})$/
    );

    if (!match) return "";

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date = new Date(
      Date.UTC(year, month - 1, day)
    );

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return "";
    }

    return String(day).padStart(2, "0") +
      MONTHS[month - 1];
  }

  function addMonths(value, amount) {
    const match = value.match(
      /^(\d{4})-(\d{2})-(\d{2})$/
    );

    if (!match) return "";

    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);

    const target = new Date(
      Date.UTC(year, month + amount, 1)
    );

    const lastDay = new Date(
      Date.UTC(
        target.getUTCFullYear(),
        target.getUTCMonth() + 1,
        0
      )
    ).getUTCDate();

    target.setUTCDate(Math.min(day, lastDay));

    return String(target.getUTCDate()).padStart(2, "0") +
      MONTHS[target.getUTCMonth()];
  }

  function newCrew() {
    return {
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now() + Math.random()),
      position: mode === "resilience" ? "IFL" : "IFL",
      flight: "",
      date: "",
      dep: "LHR",
      arr: "",
      count: 1,
      waitlist: false,
      selected: true
    };
  }

  function start(selectedMode) {
    mode = selectedMode;
    crew = [newCrew()];
    copySteps = [];
    copyIndex = 0;

    renderEditor();
  }

  window.startJFENormal = function () {
    start("normal");
  };

  window.startJFEResilience = function () {
    start("resilience");
  };

  function getContainer() {
    return document.getElementById(
      mode === "normal"
        ? "normalBookingTool"
        : "resilienceBookingTool"
    );
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
  }

  function createField(label, type, value, onChange, options) {
    const wrapper = createElement("div", "form-field");
    const labelElement = createElement("label", "", label);

    let input;

    if (type === "select") {
      input = document.createElement("select");

      options.forEach(option => {
        const item = document.createElement("option");
        item.value = option;
        item.textContent = option;
        input.appendChild(item);
      });

      input.value = value;
    } else {
      input = document.createElement("input");
      input.type = type;
      input.value = value;
    }

    input.addEventListener("change", () => {
      onChange(input.value);
    });

    wrapper.appendChild(labelElement);
    wrapper.appendChild(input);

    return wrapper;
  }

  function renderEditor() {
    const container = getContainer();
    if (!container) return;

    container.innerHTML = "";

    const heading = createElement(
      "h3",
      "",
      mode === "resilience"
        ? "Resilience Crew Booking"
        : "Normal Operations Crew Booking"
    );

    container.appendChild(heading);

    crew.forEach((person, index) => {
      const card = createElement("div", "workflow-card");

      const title = createElement(
        "h3",
        "",
        `Crew Booking ${index + 1}`
      );

      card.appendChild(title);

      const fields = createElement("div", "form-grid");

      fields.appendChild(
        createField(
          "Crew Position",
          "select",
          person.position,
          value => {
            person.position = value;
          },
          POSITIONS[mode]
        )
      );

      fields.appendChild(
        createField(
          "Flight Number",
          "text",
          person.flight,
          value => {
            person.flight = value.toUpperCase().trim();
          }
        )
      );

      fields.appendChild(
        createField(
          "Travel Date",
          "date",
          person.date,
          value => {
            person.date = value;
          }
        )
      );

      fields.appendChild(
        createField(
          "Departure Airport",
          "text",
          person.dep,
          value => {
            person.dep = value.toUpperCase().trim();
          }
        )
      );

      fields.appendChild(
        createField(
          "Arrival Airport",
          "text",
          person.arr,
          value => {
            person.arr = value.toUpperCase().trim();
          }
        )
      );

      fields.appendChild(
        createField(
          "Number of Crew",
          "select",
          String(person.count),
          value => {
            person.count = Number(value);
          },
          ["1", "2", "3", "4"]
        )
      );

      card.appendChild(fields);

      const waitlistLabel = createElement(
        "label",
        "checkbox-row"
      );

      const waitlist = document.createElement("input");
      waitlist.type = "checkbox";
      waitlist.checked = person.waitlist;

      waitlist.addEventListener("change", () => {
        person.waitlist = waitlist.checked;
      });

      waitlistLabel.appendChild(waitlist);
      waitlistLabel.appendChild(
        createElement("span", "", "Waitlist Booking")
      );

      card.appendChild(waitlistLabel);

      const removeButton = createElement(
        "button",
        "btn btn-secondary",
        "Remove Crew"
      );

      removeButton.type = "button";

      removeButton.addEventListener("click", () => {
        crew.splice(index, 1);
        renderEditor();
      });

      card.appendChild(removeButton);
      container.appendChild(card);
    });

    const controls = createElement("div", "button-group");

    const addButton = createElement(
      "button",
      "btn btn-secondary",
      "+ Add Crew"
    );

    addButton.type = "button";
    addButton.addEventListener("click", () => {
      crew.push(newCrew());
      renderEditor();
    });

    const generateButton = createElement(
      "button",
      "btn btn-primary",
      "Generate JFE Commands"
    );

    generateButton.type = "button";
    generateButton.addEventListener(
      "click",
      generateAllCommands
    );

    controls.appendChild(addButton);
    controls.appendChild(generateButton);

    container.appendChild(controls);
  }

  function validateCrew(person) {
    const flight = person.flight
      .toUpperCase()
      .replace(/\s/g, "");

    if (!/^BA\d{1,5}$/.test(flight)) {
      throw new Error(
        "Enter a valid BA flight number, such as BA123."
      );
    }

    if (!formatDate(person.date)) {
      throw new Error("Select a valid travel date.");
    }

    if (!/^[A-Z]{3}$/.test(person.dep)) {
      throw new Error("Enter a valid departure airport.");
    }

    if (!/^[A-Z]{3}$/.test(person.arr)) {
      throw new Error("Enter a valid arrival airport.");
    }

    if (person.dep === person.arr) {
      throw new Error(
        "Departure and arrival airports must differ."
      );
    }

    if (!Number.isInteger(person.count) ||
        person.count < 1 ||
        person.count > 4) {
      throw new Error("Crew count must be between 1 and 4.");
    }
  }

  function bookingName(person) {
    const surname = getSurname(person.position);
    const count = person.count;

    if (count === 1) {
      return `NM1${surname}/BA(BKB)`;
    }

    return `NM${count}${surname}/` +
      ["A(BKB)", "B(BKB)", "C(BKB)", "D(BKB)"]
        .slice(0, count)
        .join("/");
  }

  function generateBooking(person) {
    const flight = person.flight
      .replace(/^BA/i, "")
      .replace(/^0+/, "") || "0";

    const date = formatDate(person.date);
    const bookingClass = getClass(person.position);
    const code04 = get04Code(person.position);
    const count = person.count;
    const technical = isTech(person.position);
    const surname = getSurname(person.position);

    const firstLine = person.waitlist
      ? `SSBA${flight}${bookingClass}${date}` +
        `${person.dep}${person.arr}GN${count}/${surname}`
      : `SSBA${flight}${bookingClass}${date}` +
        `${person.dep}${person.arr}${count}`;

    const lines = [
      firstLine,
      bookingName(person),
      "APB 0208 738 7022/IOC CREW LEAD",
      "APE GOCREWING//BA.COM",
      `OSBA STF 04/${code04}`,
      technical ? "OSBAPOST" : "OSBAPOSC"
    ];

    if (technical) {
      lines.push("OSBA MINIMUM CLASS OF TRAVEL CLUB");
    }

    lines.push(
      technical
        ? `SKPOSTBAHK${count}`
        : `SKPOSCBAHK${count}`,
      `FDSN000095*${surname}`,
      "FT*01JAN1961BA",
      technical
        ? "FPLB/2011/49511"
        : "FPLB/2011/50501",
      "FE*M* ISSUED AT NO FARE AND AVAILABLE FOR TRAVEL ONLY FOR BA STAFF NAMED FOR POSITIONING ON THE FLIGHTS SHOWN"
    );

    if (mode === "resilience") {
      lines.push(
        "RM **CREW BKED IN I CLASS DUE RESILIENCE AGRMT/TIER 1/CAT 6 ROUTE/OVER 14HRS**",
        "RM **MINIMUM CLASS OF TRAVEL CLUB DUE AGRMT**"
      );
    }

    lines.push("ER");

    if (person.waitlist) {
      lines.push(
        "QE/LONBA07BR/0-RT",
        "IR"
      );
    }

    return lines;
  }

  function generateFare(person) {
    const code04 = get04Code(person.position);
    const validity = addMonths(person.date, 3);

    return [
      `TTI/CBUILD/BJID00S1/04${code04}/VXX${validity}/A2PC/FGBP0.00`,
      person.count > 1 ? "ER" : "ET"
    ];
  }

  function generateSplitting(person) {
    const lines = [];

    for (let i = 1; i < person.count; i++) {
      lines.push("SP1", "EF", "ER");
    }

    return lines;
  }

  function generateAllCommands() {
    try {
      if (!crew.length) {
        throw new Error("Add at least one crew booking.");
      }

      crew.forEach(validateCrew);

      const container = getContainer();

      const previous =
        container.querySelector("#jfeResults");

      if (previous) previous.remove();

      const results = createElement(
        "div",
        "",
      );

      results.id = "jfeResults";

      crew.forEach((person, index) => {
        const card = createElement(
          "div",
          "workflow-card"
        );

        card.appendChild(
          createElement(
            "h3",
            "",
            `Generated Commands: Crew ${index + 1}`
          )
        );

        const booking = generateBooking(person);
        const fare = generateFare(person);
        const splitting = generateSplitting(person);

        addCommandBlock(card, "Booking", booking);
        addCommandBlock(card, "Fare", fare);

        if (splitting.length) {
          addCommandBlock(
            card,
            "Splitting Functions",
            splitting
          );
        }

        const stepButton = createElement(
          "button",
          "btn btn-primary",
          "Step Through All"
        );

        stepButton.type = "button";

        stepButton.addEventListener("click", () => {
          prepareCopySteps(
            person,
            booking,
            fare,
            splitting
          );
        });

        card.appendChild(stepButton);
        results.appendChild(card);
      });

      container.appendChild(results);

      showStatus(
        "JFE commands generated. Verify all details before use.",
        "success"
      );

    } catch (error) {
      showStatus(error.message, "error");
    }
  }

  function addCommandBlock(container, title, lines) {
    const heading = createElement("h4", "", title);

    const output = createElement(
      "pre",
      "commands",
      lines.join("\n")
    );

    output.style.whiteSpace = "pre-wrap";
    output.style.overflowWrap = "anywhere";
    output.style.padding = "16px";
    output.style.borderRadius = "10px";
    output.style.background = "#0b1728";
    output.style.color = "#6ee7f5";

    container.appendChild(heading);
    container.appendChild(output);
  }

  function prepareCopySteps(person, booking, fare, splitting) {
    const bookingCore = booking.filter(
      line => !["QE/LONBA07BR/0-RT", "IR"].includes(line)
    );

    copySteps = [
      {
        label: "Booking",
        text: bookingCore.join("\n")
      }
    ];

    if (person.waitlist) {
      copySteps.push(
        {
          label: "Queue Booking",
          text: "QE/LONBA07BR/0-RT"
        },
        {
          label: "REVOPS Confirmation",
          gate: true,
          text:
            "Call REVOPS on 86060. Continue only after the sector is confirmed."
        },
        {
          label: "Ignore and Retrieve",
          text: "IR"
        }
      );
    }

    fare.forEach((line, index) => {
      copySteps.push({
        label: `Fare Step ${index + 1}`,
        text: line
      });
    });

    splitting.forEach((line, index) => {
      copySteps.push({
        label: `Splitting Step ${index + 1}`,
        text: line
      });
    });

    copyIndex = 0;
    renderCopyAssistant();
  }

  function renderCopyAssistant() {
    let panel = document.getElementById(
      "jfeCopyAssistant"
    );

    if (!panel) {
      panel = createElement(
        "div",
        "workflow-card"
      );

      panel.id = "jfeCopyAssistant";
      getContainer().appendChild(panel);
    }

    panel.innerHTML = "";

    const total = copySteps.length;

    if (copyIndex >= total) {
      panel.appendChild(
        createElement(
          "h3",
          "",
          "All Commands Copied"
        )
      );

      panel.appendChild(
        createElement(
          "p",
          "description",
          "Verify the final booking and ticketing status in Amadeus."
        )
      );

      return;
    }

    const step = copySteps[copyIndex];

    panel.appendChild(
      createElement(
        "h3",
        "",
        `${step.label} (${copyIndex + 1}/${total})`
      )
    );

    const progress = createElement(
      "div",
      "progress-container"
    );

    const track = createElement(
      "div",
      "progress-track"
    );

    const fill = createElement(
      "div",
      "progress-fill"
    );

    fill.style.width =
      `${Math.round(copyIndex / total * 100)}%`;

    track.appendChild(fill);
    progress.appendChild(track);
    panel.appendChild(progress);

    const output = createElement(
      "pre",
      "commands",
      step.text
    );

    output.style.whiteSpace = "pre-wrap";
    output.style.overflowWrap = "anywhere";
    output.style.padding = "16px";
    output.style.borderRadius = "10px";
    output.style.background = "#0b1728";
    output.style.color = "#6ee7f5";

    panel.appendChild(output);

    const controls = createElement(
      "div",
      "button-group"
    );

    if (copyIndex > 0) {
      const back = createElement(
        "button",
        "btn btn-secondary",
        "← Back"
      );

      back.type = "button";

      back.addEventListener("click", () => {
        copyIndex--;
        renderCopyAssistant();
      });

      controls.appendChild(back);
    }

    const next = createElement(
      "button",
      "btn btn-primary",
      step.gate
        ? "Confirmed - Continue"
        : "Copy & Continue"
    );

    next.type = "button";

    next.addEventListener("click", async () => {
      if (step.gate) {
        const confirmed = window.confirm(
          "Has REVOPS confirmed the sector?"
        );

        if (!confirmed) return;

        copyIndex++;
        renderCopyAssistant();
        return;
      }

      const copied = await copyCommand(
        step.text,
        next
      );

      if (!copied) return;

      copyIndex++;
      renderCopyAssistant();
    });

    controls.appendChild(next);
    panel.appendChild(controls);

    panel.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  }

})();
