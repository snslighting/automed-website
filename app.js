const modeTabs = Array.from(document.querySelectorAll(".demo-tab"));
const prescriptionPanel = document.getElementById("prescription-panel");
const symptomPanel = document.getElementById("symptom-panel");
const samplePrescriptionButton = document.getElementById("sample-prescription");
const symptomButtons = Array.from(document.querySelectorAll("[data-symptom]"));
const runDemoButton = document.getElementById("run-demo");
const selectionCopy = document.getElementById("selection-copy");
const machineStatus = document.getElementById("machine-status");
const resultHeading = document.getElementById("result-heading");
const resultCopy = document.getElementById("result-copy");
const kioskScreenTitle = document.getElementById("kiosk-screen-title");
const kioskScreenCopy = document.getElementById("kiosk-screen-copy");
const demoPack = document.getElementById("demo-pack");

let activeMode = "prescription";
let selectedInput = "";
let isRunning = false;

function resetPreview() {
  demoPack.classList.remove("pack-delivered");
  demoPack.setAttribute("opacity", "0");
  machineStatus.textContent = "Ready";
  resultHeading.textContent = "Your next step will appear here.";
  resultCopy.textContent = "Select a demo path to preview the dispenser.";
  kioskScreenTitle.textContent = "Ready when you are";
  kioskScreenCopy.textContent = "Start a sample journey";
  runDemoButton.textContent = "Start kiosk preview";
}

function chooseMode(mode) {
  activeMode = mode;
  selectedInput = "";
  resetPreview();

  modeTabs.forEach((tab) => {
    const isActive = tab.dataset.mode === mode;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
  });

  prescriptionPanel.hidden = mode !== "prescription";
  symptomPanel.hidden = mode !== "symptom";
  symptomButtons.forEach((button) => button.classList.remove("is-selected"));
  runDemoButton.disabled = true;
  selectionCopy.textContent = mode === "prescription"
    ? "Choose a sample prescription to begin."
    : "Choose a demo path to get started.";
}

function selectInput(label, sourceButton) {
  selectedInput = label;
  resetPreview();
  symptomButtons.forEach((button) => {
    const isSelected = button === sourceButton;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
  selectionCopy.textContent = activeMode === "prescription"
    ? "Sample prescription selected. Ready for the kiosk preview."
    : `${label} selected. This preview will show a mock pack only.`;
  runDemoButton.disabled = false;
}

function wait(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

async function runPreview() {
  if (!selectedInput || isRunning) return;

  isRunning = true;
  runDemoButton.disabled = true;
  runDemoButton.textContent = "Starting preview...";
  demoPack.classList.remove("pack-delivered");
  demoPack.setAttribute("opacity", "0");
  machineStatus.textContent = "Connecting";
  resultHeading.textContent = "Connecting to the dispenser.";
  resultCopy.textContent = "A sample journey is starting.";
  kioskScreenTitle.textContent = "Connecting...";
  kioskScreenCopy.textContent = "Please wait";

  await wait(600);
  machineStatus.textContent = "Preparing";
  resultHeading.textContent = "Preparing a mock pack.";
  resultCopy.textContent = activeMode === "prescription"
    ? "The sample prescription is ready for this illustrative preview."
    : `The ${selectedInput.toLowerCase()} demo is ready for this illustrative preview.`;
  kioskScreenTitle.textContent = "Preparing your pack";
  kioskScreenCopy.textContent = "Sample item only";

  await wait(700);
  machineStatus.textContent = "Complete";
  resultHeading.textContent = "Your mock pack is ready.";
  resultCopy.textContent = "This simulated item contains no medicine and is not a recommendation.";
  kioskScreenTitle.textContent = "Ready to collect";
  kioskScreenCopy.textContent = "Mock pack delivered";
  demoPack.setAttribute("opacity", "1");
  demoPack.classList.add("pack-delivered");

  runDemoButton.textContent = "Run it again";
  runDemoButton.disabled = false;
  isRunning = false;
}

modeTabs.forEach((tab) => {
  tab.addEventListener("click", () => chooseMode(tab.dataset.mode));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextMode = tab.dataset.mode === "prescription" ? "symptom" : "prescription";
    const nextTab = modeTabs.find((item) => item.dataset.mode === nextMode);
    chooseMode(nextMode);
    nextTab.focus();
  });
});

samplePrescriptionButton.addEventListener("click", () => {
  selectInput("Sample prescription", null);
});

symptomButtons.forEach((button) => {
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => selectInput(button.dataset.symptom, button));
});

runDemoButton.addEventListener("click", runPreview);
