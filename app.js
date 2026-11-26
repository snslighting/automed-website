const REMEDIES = [
  {
    id: "headache",
    symptom: "Headache / Mild Fever",
    category: "Analgesic (Mock Box)",
    slot: "A1",
    color: "#38bdf8",
    medicine: "ReliefTab 500mg (Mock)",
    mealRule: "Take after a light meal to avoid stomach irritation.",
    waterRule: "Drink 1 full glass (250 mL) of water.",
    dailyLimit: "Max 3 doses in 24 hours (every 6–8 hours).",
    nextDoseHours: 6,
    massKg: 0.045,
  },
  {
    id: "sore-throat",
    symptom: "Sore Throat / Cough",
    category: "Lozenge (Mock Box)",
    slot: "A2",
    color: "#34d399",
    medicine: "ThroatCalm Lozenges (Mock)",
    mealRule: "Take between meals; avoid eating or drinking for 15 min after.",
    waterRule: "Sip warm water before taking; dissolve slowly.",
    dailyLimit: "Max 4 lozenges per day (every 4–6 hours).",
    nextDoseHours: 4,
    massKg: 0.038,
  },
  {
    id: "stomach",
    symptom: "Stomach Discomfort",
    category: "Antacid (Mock Box)",
    slot: "B1",
    color: "#fbbf24",
    medicine: "DigestEase Chewables (Mock)",
    mealRule: "Take 20–30 minutes after meals or at onset of discomfort.",
    waterRule: "Follow with half a glass (150 mL) of water.",
    dailyLimit: "Max 4 doses in 24 hours.",
    nextDoseHours: 6,
    massKg: 0.052,
  },
  {
    id: "allergy",
    symptom: "Seasonal Allergy / Sneezing",
    category: "Antihistamine (Mock Box)",
    slot: "B2",
    color: "#a78bfa",
    medicine: "ClearAir Non-Drowsy (Mock)",
    mealRule: "Can be taken before or after meals.",
    waterRule: "Take with 1 full glass (250 mL) of water.",
    dailyLimit: "Max 1 dose per 24 hours.",
    nextDoseHours: 24,
    massKg: 0.032,
  },
];

const symptomGrid = document.getElementById("symptom-grid");
const guidelineBox = document.getElementById("guideline-box");
const selectedSlotTag = document.getElementById("selected-slot-tag");
const dispenseBtn = document.getElementById("dispense-btn");
const reminderBox = document.getElementById("reminder-box");
const reminderText = document.getElementById("reminder-text");
const machineStatus = document.getElementById("machine-status");

const svgLcd = document.getElementById("svg-lcd");
const svgPower = document.getElementById("svg-power");
const wifiW1 = document.getElementById("wifi-w1");
const wifiW2 = document.getElementById("wifi-w2");
const fallingPacket = document.getElementById("falling-packet");

const teleSignal = document.getElementById("tele-signal");
const teleForce = document.getElementById("tele-force");
const teleTorque = document.getElementById("tele-torque");
const teleEnergy = document.getElementById("tele-energy");

let selectedRemedy = null;
let isDispensing = false;

function renderSymptomButtons() {
  symptomGrid.innerHTML = "";
  REMEDIES.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "symptom-btn";
    btn.dataset.id = item.id;
    btn.innerHTML = `
      <strong>${item.symptom}</strong>
      <span>Slot ${item.slot} &bull; ${item.category}</span>
    `;
    btn.addEventListener("click", () => selectRemedy(item));
    symptomGrid.appendChild(btn);
  });
}

function selectRemedy(remedy) {
  if (isDispensing) return;
  selectedRemedy = remedy;

  document.querySelectorAll(".symptom-btn").forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.id === remedy.id);
  });

  selectedSlotTag.textContent = `Slot: ${remedy.slot}`;
  dispenseBtn.disabled = false;
  reminderBox.hidden = true;

  guidelineBox.innerHTML = `
    <div class="guideline-title">
      <h4>${remedy.medicine}</h4>
      <span class="mono-tag">Slot ${remedy.slot}</span>
    </div>
    <ul class="guideline-list">
      <li><strong>Meals:</strong> ${remedy.mealRule}</li>
      <li><strong>Water:</strong> ${remedy.waterRule}</li>
      <li><strong>Daily Limit:</strong> ${remedy.dailyLimit}</li>
    </ul>
  `;
}

function setStatus(text, stateClass = "") {
  machineStatus.textContent = text;
  machineStatus.className = "status-pill" + (stateClass ? ` ${stateClass}` : "");
}

function animateDrop(startY, endY, durationMs) {
  return new Promise((resolve) => {
    const startTime = performance.now();
    function step(now) {
      const t = Math.min((now - startTime) / durationMs, 1);
      // Gravity acceleration approximation: y ~ t^2
      const eased = t * t;
      const y = startY + (endY - startY) * eased;
      fallingPacket.setAttribute("y", y.toFixed(1));
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        resolve();
      }
    }
    requestAnimationFrame(step);
  });
}

async function runDispense() {
  if (!selectedRemedy || isDispensing) return;
  isDispensing = true;
  dispenseBtn.disabled = true;
  reminderBox.hidden = true;

  const remedy = selectedRemedy;
  const coil = document.getElementById(`coil-${remedy.slot}`);

  // Step 1: 2.4 GHz Wi-Fi Signal Transmission
  setStatus("Sending Wi-Fi Signal", "active");
  svgLcd.textContent = `TX ${remedy.slot}`;
  wifiW1.setAttribute("opacity", "1");
  wifiW2.setAttribute("opacity", "0.85");
  teleSignal.textContent = "2.4 GHz TX";

  await wait(550);

  // Step 2: Motor Effect (F = BIL) & Coil Torque (τ = F × d)
  setStatus(`Rotating Slot ${remedy.slot}`, "active");
  svgLcd.textContent = `RUN ${remedy.slot}`;
  svgPower.textContent = "2.40 W";
  coil.classList.add("spinning");

  teleForce.textContent = "1.85 N";
  teleTorque.textContent = "0.028 N·m";

  await wait(1100);
  coil.classList.remove("spinning");

  // Step 3: Gravitational Energy Transfer (Ep = mgh -> Ek = 1/2 mv^2)
  setStatus("Dropping Packet", "active");
  const dropHeightM = remedy.slot.startsWith("A") ? 0.22 : 0.14;
  const potentialEnergy = remedy.massKg * 9.81 * dropHeightM;

  fallingPacket.setAttribute("fill", remedy.color);
  fallingPacket.setAttribute("x", remedy.slot.endsWith("1") ? "75" : "175");
  fallingPacket.setAttribute("y", remedy.slot.startsWith("A") ? "85" : "165");
  fallingPacket.setAttribute("opacity", "1");

  await animateDrop(remedy.slot.startsWith("A") ? 85 : 165, 245, 500);

  teleEnergy.textContent = `${potentialEnergy.toFixed(3)} J`;
  svgPower.textContent = "0.25 W";
  svgLcd.textContent = "DONE";
  setStatus("Dispensed", "success");

  wifiW1.setAttribute("opacity", "0.35");
  wifiW2.setAttribute("opacity", "0.25");
  teleSignal.textContent = "Ack OK";

  // Step 4: Schedule Dosage Reminder
  const nextTime = new Date(Date.now() + remedy.nextDoseHours * 3600 * 1000);
  const formattedTime = nextTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  reminderText.textContent = `${remedy.medicine} dispensed from Slot ${remedy.slot}. Next dose reminder scheduled in ${remedy.nextDoseHours}h (around ${formattedTime}).`;
  reminderBox.hidden = false;

  setTimeout(() => {
    fallingPacket.setAttribute("opacity", "0");
  }, 1500);

  isDispensing = false;
  dispenseBtn.disabled = false;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

renderSymptomButtons();
dispenseBtn.addEventListener("click", runDispense);
