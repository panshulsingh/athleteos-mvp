const state = {
  step: "conversation",
  turns: 0,
  memories: [],
  generated: false,
};

const prompts = [
  "Hi. I'm AthleteOS.\n\nI'm looking forward to getting to know you.\n\nThere's nothing to fill out today. Let's just have a conversation.\n\nTell me about yourself as an athlete.",
  "What are you working toward right now, and why does it matter to you?",
  "When performance gets difficult, what usually happens inside your head?",
  "What kind of support do you currently have around you?",
  "After a tough match or practice, what do you tend to do next?",
];

const graphLayers = [
  {
    title: "The Athlete",
    question: "Who are you?",
    fallback: ["Competitive tennis player", "Cares deeply about improvement", "Wants to realize full potential"],
  },
  {
    title: "Performance",
    question: "What are you doing?",
    fallback: ["Competing and training", "Balancing matches, recovery, and technical work", "Looking for clearer priorities"],
  },
  {
    title: "Psychology",
    question: "Why are you doing it?",
    fallback: ["Confidence shifts after setbacks", "Strong motivation to work harder", "Pressure can narrow decision-making"],
  },
  {
    title: "Growth",
    question: "How are you changing?",
    fallback: ["Patterns are beginning to emerge", "Needs focused interventions", "Progress improves when attention is protected"],
  },
];

const baselineReflection = {
  observations: [
    "You care deeply about improving.",
    "After difficult matches, you tend to question your technique.",
    "You often respond to setbacks by working harder rather than slowing down.",
    "Your confidence seems to fluctuate more than your actual performance.",
  ],
  evidence: [
    {
      title: "Match Reflections",
      body: "After close losses, you described feeling the need to fix your game immediately.",
    },
    {
      title: "Coach Feedback",
      body: "The strongest signal was hesitation under pressure rather than a clear technical breakdown.",
    },
    {
      title: "Training Pattern",
      body: "You increased intensity after disappointing performances instead of protecting recovery.",
    },
    {
      title: "Daily Check-ins",
      body: "Confidence dropped after setbacks even when readiness and effort remained stable.",
    },
  ],
  pattern: "Emotional recovery after momentum shifts.",
  patternCopy:
    "I don't think your biggest challenge is technical right now. I think your biggest challenge is recovering emotionally after momentum changes during competition.",
  priorities: [
    "Pressure-reset routine",
    "Emotional recovery between points",
    "Tactical commitment under pressure",
  ],
};

const messages = document.querySelector("#messages");
const composer = document.querySelector("#composer");
const athleteInput = document.querySelector("#athleteInput");
const generateButton = document.querySelector("#generateButton");
const resetButton = document.querySelector("#resetButton");
const stageTitle = document.querySelector("#stageTitle");
const memoryCount = document.querySelector("#memoryCount");
const confidenceScore = document.querySelector("#confidenceScore");
const graphGrid = document.querySelector("#graphGrid");
const observations = document.querySelector("#observations");
const evidenceList = document.querySelector("#evidenceList");
const patternTitle = document.querySelector("#patternTitle");
const patternCopy = document.querySelector("#patternCopy");
const priorityList = document.querySelector("#priorityList");

function addMessage(text, type = "ai") {
  const bubble = document.createElement("div");
  bubble.className = `message ${type}`;
  bubble.innerText = text;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
}

function addAiTypingThen(text) {
  const typing = document.createElement("div");
  typing.className = "message ai typing";
  typing.innerText = "...";
  messages.appendChild(typing);
  messages.scrollTop = messages.scrollHeight;

  window.setTimeout(() => {
    typing.remove();
    addMessage(text, "ai");
  }, 420);
}

function extractMemory(text) {
  const lower = text.toLowerCase();
  const memory = {
    raw: text,
    signals: [],
  };

  if (lower.includes("tennis") || lower.includes("match") || lower.includes("tournament")) {
    memory.signals.push("competition");
  }
  if (lower.includes("confidence") || lower.includes("pressure") || lower.includes("nervous")) {
    memory.signals.push("psychology");
  }
  if (lower.includes("recover") || lower.includes("sleep") || lower.includes("injury") || lower.includes("tired")) {
    memory.signals.push("recovery");
  }
  if (lower.includes("coach") || lower.includes("parent") || lower.includes("team")) {
    memory.signals.push("support");
  }
  if (lower.includes("work") || lower.includes("train") || lower.includes("practice")) {
    memory.signals.push("training");
  }

  if (memory.signals.length === 0) {
    memory.signals.push("identity");
  }

  state.memories.push(memory);
  updateConversationMetrics();
}

function updateConversationMetrics() {
  const uniqueSignals = new Set(state.memories.flatMap((memory) => memory.signals));
  const signalScore = Math.min(92, Math.round((uniqueSignals.size / 5) * 100));
  memoryCount.innerText = String(state.memories.length);
  confidenceScore.innerText = `${signalScore}%`;
  generateButton.disabled = state.memories.length < 3;
}

function buildLayerItems(layerIndex) {
  const userText = state.memories.map((memory) => memory.raw).join(" ").toLowerCase();
  const items = [...graphLayers[layerIndex].fallback];

  if (layerIndex === 0 && userText.includes("rank")) items.unshift("Ranking matters, but attention matters more");
  if (layerIndex === 1 && userText.includes("serve")) items.unshift("Serve work is part of the current performance context");
  if (layerIndex === 2 && userText.includes("pressure")) items.unshift("Pressure is a recurring decision signal");
  if (layerIndex === 3 && userText.includes("plateau")) items.unshift("A plateau may be hiding a bottleneck");

  return items.slice(0, 4);
}

function renderGraph() {
  graphGrid.innerHTML = "";
  graphLayers.forEach((layer, index) => {
    const card = document.createElement("article");
    card.className = "graph-card";
    const items = buildLayerItems(index)
      .map((item) => `<li>${item}</li>`)
      .join("");
    card.innerHTML = `
      <p class="eyebrow">${layer.question}</p>
      <h3>${layer.title}</h3>
      <ul>${items}</ul>
    `;
    graphGrid.appendChild(card);
  });
}

function renderReflection() {
  observations.innerHTML = baselineReflection.observations
    .map((item) => `<div class="observation"><span class="check">✓</span><span>${item}</span></div>`)
    .join("");

  evidenceList.innerHTML = baselineReflection.evidence
    .map((item) => `<article class="evidence-card"><h3>${item.title}</h3><p>${item.body}</p></article>`)
    .join("");

  patternTitle.innerText = baselineReflection.pattern;
  patternCopy.innerText = baselineReflection.patternCopy;
  priorityList.innerHTML = baselineReflection.priorities.map((item) => `<li>${item}</li>`).join("");
}

function setStep(step) {
  state.step = step;
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.toggle("active", screen.dataset.screen === step);
  });
  document.querySelectorAll(".nav-step").forEach((button) => {
    button.classList.toggle("active", button.dataset.step === step);
  });

  const titles = {
    conversation: "Let's get to know each other",
    memory: "The system begins to understand",
    noticed: "Today, here's what I noticed",
    evidence: "Evidence before advice",
    pattern: "The strongest pattern",
    priority: "One thing at a time",
  };
  stageTitle.innerText = titles[step];
}

function generateReflection() {
  state.generated = true;
  renderGraph();
  renderReflection();
  setStep("memory");
}

composer.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = athleteInput.value.trim();
  if (!value) return;

  addMessage(value, "user");
  extractMemory(value);
  athleteInput.value = "";
  state.turns += 1;

  const nextPrompt = prompts[state.turns] || "That's helpful. I have enough context to reflect back what I'm starting to understand.";
  addAiTypingThen(nextPrompt);

  if (state.memories.length >= 3) {
    generateButton.disabled = false;
  }
});

generateButton.addEventListener("click", generateReflection);

resetButton.addEventListener("click", () => {
  state.step = "conversation";
  state.turns = 0;
  state.memories = [];
  state.generated = false;
  messages.innerHTML = "";
  updateConversationMetrics();
  setStep("conversation");
  addMessage(prompts[0], "ai");
  athleteInput.focus();
});

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => setStep(button.dataset.next));
});

document.querySelectorAll(".nav-step").forEach((button) => {
  button.addEventListener("click", () => {
    if (!state.generated && button.dataset.step !== "conversation") return;
    setStep(button.dataset.step);
  });
});

addMessage(prompts[0], "ai");
updateConversationMetrics();
