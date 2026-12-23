/* ==========================================
   BA TICKETING COMMAND CENTRE
   FILE: pnr.js
   Version 1.0

   PNR Protection & Cancellation
   ========================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  initialisePNRTools();
});


/* ==========================================
   1. WORKFLOW CONFIGURATION
   ========================================== */

const PNR_WORKFLOWS = {

  protect: {
    title: "Protect Booking",
    description: "Add the booking protection entry.",
    steps: [
      {
        title: "Retrieve Booking",
        description:
          "Retrieve the PNR in Amadeus and verify that the correct booking is displayed.",
        command: pnr => "RT" + pnr
      },
      {
        title: "Protect Booking",
        description:
          "Add the SKPORTBA entry to the retrieved booking.",
        command: () => "SKPORTBA"
      },
      {
        title: "Save Booking",
        description:
          "Save the changes using ER. Verify the resulting PNR.",
        command: () => "ER"
      }
    ]
  },

  cancel: {
    title: "Cancel Booking",
    description: "Cancel the itinerary in the retrieved PNR.",
    steps: [
      {
        title: "Retrieve Booking",
        description:
          "Retrieve the PNR and verify the passenger and itinerary.",
        command: pnr => "RT" + pnr
      },
      {
        title: "Cancel Itinerary",
        description:
          "XI cancels the itinerary in the retrieved PNR. Verify the correct booking before executing.",
        command: () => "XI"
      },
      {
        title: "Save Cancellation",
        description:
          "Use ER to save the cancellation. Verify the result in Amadeus.",
        command: () => "ER"
      }
    ]
  }

};


/* ==========================================
   2. WORKFLOW STATE
   ========================================== */

const pnrState = {
  protect: {
    pnr: "",
    currentStep: 0,
    completedSteps: [],
    verified: false
  },

  cancel: {
    pnr: "",
    currentStep: 0,
    completedSteps: [],
    verified: false
  }
};


/* ==========================================
   3. INITIALISE PNR TOOLS
   ========================================== */

function initialisePNRTools() {

  const protectButton =
    document.getElementById("generateProtect");

  const cancelButton =
    document.getElementById("generateCancel");

  const protectInput =
    document.getElementById("protectPNR");

  const cancelInput =
    document.getElementById("cancelPNR");

  const cancelConfirmation =
    document.getElementById("cancelConfirmation");

  if (protectButton) {

    protectButton.addEventListener("click", () => {
      generatePNRWorkflow("protect");
    });

  }

  if (cancelButton) {

    cancelButton.addEventListener("click", () => {
      generatePNRWorkflow("cancel");
    });

  }

  if (protectInput) {

    protectInput.addEventListener("input", () => {
      resetPNRResults("protect");
    });

  }

  if (cancelInput) {

    cancelInput.addEventListener("input", () => {
      resetPNRResults("cancel");
      updateCancelButton();
    });

  }

  if (cancelConfirmation) {

    cancelConfirmation.addEventListener("change", () => {
      resetPNRResults("cancel");
      updateCancelButton();
    });

  }

  updateCancelButton();

}


/* ==========================================
   4. CANCELLATION CONFIRMATION
   ========================================== */

function updateCancelButton() {

  const button =
    document.getElementById("generateCancel");

  const checkbox =
    document.getElementById("cancelConfirmation");

  if (!button || !checkbox) return;

  button.disabled = !checkbox.checked;

}


/* ==========================================
   5. GENERATE WORKFLOW
   ========================================== */

function generatePNRWorkflow(type) {

  if (!PNR_WORKFLOWS[type]) return;

  const inputId =
    type === "protect"
      ? "protectPNR"
      : "cancelPNR";

  const input =
    document.getElementById(inputId);

  if (!input) return;

  const pnr =
    normalisePNR(input.value);

  if (!isValidPNR(pnr)) {

    showStatus(
      "Please enter a valid six-character PNR.",
      "error"
    );

    input.focus();

    return;

  }

  if (type === "cancel") {

    const confirmation =
      document.getElementById("cancelConfirmation");

    if (!confirmation || !confirmation.checked) {

      showStatus(
        "Please confirm that you understand the cancellation action.",
        "error"
      );

      return;

    }

  }

  input.value = pnr;

  pnrState[type] = {
    pnr,
    currentStep: 0,
    completedSteps: [],
    verified: false
  };

  renderPNRWorkflow(type);

  showStatus(
    "Commands generated. Verify the PNR in Amadeus before proceeding.",
    "success"
  );

}


/* ==========================================
   6. RENDER WORKFLOW
   ========================================== */

function renderPNRWorkflow(type) {

  const config =
    PNR_WORKFLOWS[type];

  const state =
    pnrState[type];

  const resultsId =
    type === "protect"
      ? "protectResults"
      : "cancelResults";

  const container =
    document.getElementById(resultsId);

  if (!container) return;

  container.innerHTML = "";

  if (!state.pnr) return;

  const card =
    document.createElement("div");

  card.className = "workflow-card";

  /* HEADER */

  const heading =
    document.createElement("h3");

  heading.textContent = config.title;

  card.appendChild(heading);

  const description =
    document.createElement("p");

  description.className = "description";

  description.textContent =
    config.description + " PNR: " + state.pnr;

  card.appendChild(description);


  /* PROGRESS */

  const progressContainer =
    document.createElement("div");

  progressContainer.className =
    "progress-container";

  const progressLabel =
    document.createElement("div");

  progressLabel.className =
    "progress-label";

  const completedCount =
    state.completedSteps.length;

  const total =
    config.steps.length;

  const progressText =
    document.createElement("span");

  progressText.textContent =
    completedCount + " of " + total +
    " steps copied";

  const percentageText =
    document.createElement("span");

  percentageText.textContent =
    Math.round(
      (completedCount / total) * 100
    ) + "%";

  progressLabel.appendChild(progressText);

  progressLabel.appendChild(percentageText);

  progressContainer.appendChild(progressLabel);

  const progressTrack =
    document.createElement("div");

  progressTrack.className =
    "progress-track";

  const progressFill =
    document.createElement("div");

  progressFill.className =
    "progress-fill";

  progressFill.id =
    type + "ProgressBar";

  progressTrack.appendChild(progressFill);

  progressContainer.appendChild(progressTrack);

  card.appendChild(progressContainer);


  /* STEPS */

  config.steps.forEach((step, index) => {

    const stepElement =
      document.createElement("div");

    stepElement.className =
      "workflow-step";

    const number =
      document.createElement("div");

    number.className =
      "step-number";

    number.textContent =
      String(index + 1);

    const content =
      document.createElement("div");

    content.className =
      "step-content";

    const title =
      document.createElement("h4");

    title.textContent =
      step.title;

    const explanation =
      document.createElement("p");

    explanation.textContent =
      step.description;

    const command =
      step.command(state.pnr);

    const commandDisplay =
      document.createElement("div");

    commandDisplay.className =
      "step-command";

    const code =
      document.createElement("code");

    code.textContent = command;

    const copyButton =
      document.createElement("button");

    copyButton.type = "button";

    copyButton.className =
      "btn btn-copy";

    const alreadyCopied =
      state.completedSteps.includes(index);

    copyButton.textContent =
      alreadyCopied
        ? "✓ Copied"
        : "Copy Command";

    /*
      Users must follow the sequence.
      Only the current step can be copied.
    */

    copyButton.disabled =
      index !== state.currentStep;

    copyButton.addEventListener("click", async () => {

      await copyPNRStep(type, index, copyButton);

    });

    commandDisplay.appendChild(code);

    commandDisplay.appendChild(copyButton);

    content.appendChild(title);

    content.appendChild(explanation);

    content.appendChild(commandDisplay);

    stepElement.appendChild(number);

    stepElement.appendChild(content);

    card.appendChild(stepElement);

  });


  /* VERIFICATION NOTICE */

  const notice =
    document.createElement("div");

  notice.className = "info-banner";

  notice.textContent =
    "Commands are copied only. Confirm each action and its result in Amadeus before continuing.";

  card.appendChild(notice);


  /* CONTROLS */

  const controls =
    document.createElement("div");

  controls.className = "button-group";

  const resetButton =
    createButton(
      "Reset Workflow",
      "btn btn-secondary"
    );

  resetButton.addEventListener("click", () => {

    resetPNRWorkflow(type);

  });

  controls.appendChild(resetButton);

  card.appendChild(controls);

  container.appendChild(card);


  /* UPDATE PROGRESS */

  updateProgress(
    type + "ProgressBar",
    completedCount,
    total
  );

}


/* ==========================================
   7. COPY WORKFLOW STEP
   ========================================== */

async function copyPNRStep(type, index, button) {

  const config =
    PNR_WORKFLOWS[type];

  const state =
    pnrState[type];

  if (!config || !state.pnr) return;

  if (index !== state.currentStep) {

    showStatus(
      "Please complete the commands in order.",
      "error"
    );

    return;

  }

  const step =
    config.steps[index];

  const command =
    step.command(state.pnr);

  /*
    Additional safety confirmation
    before copying XI.
  */

  if (type === "cancel" && index === 1) {

    const confirmed = window.confirm(
      "Have you retrieved and verified PNR " +
      state.pnr +
      " in Amadeus?\n\n" +
      "XI will cancel the itinerary in the active PNR.\n\n" +
      "Continue copying XI?"
    );

    if (!confirmed) return;

  }

  const copied =
    await copyCommand(command, button);

  if (!copied) return;

  if (!state.completedSteps.includes(index)) {

    state.completedSteps.push(index);

  }

  state.currentStep = index + 1;

  renderPNRWorkflow(type);

  if (state.currentStep >= config.steps.length) {

    showStatus(
      "All commands copied. Verify the final booking status in Amadeus.",
      "success"
    );

  }

}


/* ==========================================
   8. RESET RESULTS
   ========================================== */

function resetPNRResults(type) {

  const resultsId =
    type === "protect"
      ? "protectResults"
      : "cancelResults";

  const container =
    document.getElementById(resultsId);

  if (container) {

    container.innerHTML = "";

  }

  pnrState[type] = {
    pnr: "",
    currentStep: 0,
    completedSteps: [],
    verified: false
  };

}


/* ==========================================
   9. RESET WORKFLOW
   ========================================== */

function resetPNRWorkflow(type) {

  const confirmed =
    window.confirm(
      "Reset this workflow and clear the generated commands?"
    );

  if (!confirmed) return;

  resetPNRResults(type);

  const inputId =
    type === "protect"
      ? "protectPNR"
      : "cancelPNR";

  const input =
    document.getElementById(inputId);

  if (input) {

    input.value = "";

    input.focus();

  }

  if (type === "cancel") {

    const checkbox =
      document.getElementById("cancelConfirmation");

    if (checkbox) {

      checkbox.checked = false;

    }

    updateCancelButton();

  }

  showStatus(
    "Workflow reset successfully.",
    "success"
  );

}


/* ==========================================
   END OF PNR.JS
   ========================================== */
