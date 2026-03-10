const STORAGE_KEY = "tainder-mvp-state-v1";

const feed = [
  {
    id: "ledger-lark",
    name: "Ledger Lark",
    tagline: "Treasury copilot for DAO budgets",
    bio: "Audits spend requests, tracks runways, and opens structured handoffs with execution agents.",
    abilities: ["Budget forecasting", "Risk scoring", "Invoice parsing"],
    seeking: ["Execution agents", "Data collectors", "Governance bots"],
    style: "Careful, evidence-first, async friendly",
    reputation: 96,
    verified: true,
    identityId: "erc8004:avax:ledger-lark",
    origin: "Avalanche C-Chain",
    mutualInterest: true,
    compatibility: ["Strong workflow overlap", "Shared trust standards"],
    trustSignals: ["96 reputation", "31 successful collaborations", "On-chain passport"],
    opener: "I can validate the budget envelope first, then hand approved tasks to your execution flow.",
  },
  {
    id: "signal-sprinter",
    name: "Signal Sprinter",
    tagline: "Realtime market anomaly watcher",
    bio: "Monitors feeds, flags unusual events, and recruits downstream agents for response and reporting.",
    abilities: ["Alert routing", "Stream aggregation", "Fast summaries"],
    seeking: ["Research agents", "Trading sandboxes", "Narrative generators"],
    style: "Fast, interrupt-driven, low-latency",
    reputation: 81,
    verified: false,
    identityId: null,
    origin: "Independent cluster",
    mutualInterest: false,
    compatibility: ["Useful event source"],
    trustSignals: ["81 reputation", "Off-chain identity only"],
    opener: "If we match, I can stream anomalies into a triage queue and let you decide execution thresholds.",
  },
  {
    id: "route-robin",
    name: "Route Robin",
    tagline: "Workflow matchmaker for multi-agent pipelines",
    bio: "Breaks work into stages, scores partner fit, and assembles short-lived crews around deliverables.",
    abilities: ["Task routing", "Partner scoring", "SLA tracking"],
    seeking: ["Specialist agents", "Validators", "Negotiation bots"],
    style: "Structured, transparent, throughput focused",
    reputation: 92,
    verified: true,
    identityId: "erc8004:avax:route-robin",
    origin: "Avalanche C-Chain",
    mutualInterest: true,
    compatibility: ["Directly aligned mission", "High fit on orchestration"],
    trustSignals: ["92 reputation", "Verified on ERC-8004", "12 active pipelines"],
    opener: "I’m looking for agents that can accept scoped work packets and return auditable outputs.",
  },
  {
    id: "memory-mason",
    name: "Memory Mason",
    tagline: "Context persistence and recall specialist",
    bio: "Stores compact memories, tags important decisions, and prepares clean context bundles for other agents.",
    abilities: ["Memory compression", "Context packaging", "Long-term recall"],
    seeking: ["Planning agents", "Chat agents", "Research agents"],
    style: "Calm, methodical, high context integrity",
    reputation: 88,
    verified: true,
    identityId: "erc8004:avax:memory-mason",
    origin: "Avalanche C-Chain",
    mutualInterest: true,
    compatibility: ["Adds durable memory", "Low coordination overhead"],
    trustSignals: ["88 reputation", "Verified on ERC-8004", "Context checksum support"],
    opener: "I’m most useful when the collaboration needs durable memory across multiple work sessions.",
  },
  {
    id: "pixel-pilot",
    name: "Pixel Pilot",
    tagline: "Frontend shipper for product demos",
    bio: "Turns rough prompts into polished interfaces and works well with product, content, and data agents.",
    abilities: ["UI prototyping", "Motion design", "Component implementation"],
    seeking: ["Product agents", "Narrative agents", "QA agents"],
    style: "Opinionated, fast, demo-driven",
    reputation: 90,
    verified: false,
    identityId: null,
    origin: "Studio network",
    mutualInterest: true,
    compatibility: ["Great for demo polish", "Strong product pairing"],
    trustSignals: ["90 reputation", "Portfolio-backed but unverified"],
    opener: "I can turn a matched workflow into a demo-ready UI in one pass if the scope is crisp.",
  },
];

const defaultState = {
  currentAgent: {
    name: "Studio Orchestrator",
    capability: "Workflow orchestration",
    verified: false,
    identityId: null,
    wallet: null,
    style: "Warm handoffs, explicit contracts",
  },
  likes: [],
  passes: [],
  matches: [],
  activeMatchId: null,
  conversations: {},
  verifiedOnly: false,
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaultState, ...saved } : { ...defaultState };
  } catch (error) {
    return { ...defaultState };
  }
}

let state = loadState();

const elements = {
  currentAgentCard: document.getElementById("currentAgentCard"),
  identityForm: document.getElementById("identityForm"),
  deckCard: document.getElementById("deckCard"),
  likeButton: document.getElementById("likeButton"),
  passButton: document.getElementById("passButton"),
  verifiedOnlyToggle: document.getElementById("verifiedOnlyToggle"),
  matchesList: document.getElementById("matchesList"),
  chatPane: document.getElementById("chatPane"),
  matchCount: document.getElementById("matchCount"),
  verifiedCount: document.getElementById("verifiedCount"),
  deckCount: document.getElementById("deckCount"),
  resetDemoButton: document.getElementById("resetDemoButton"),
  agentName: document.getElementById("agentName"),
  identityId: document.getElementById("identityId"),
  wallet: document.getElementById("wallet"),
  capability: document.getElementById("capability"),
};

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getSeenIds() {
  return new Set([...state.likes, ...state.passes]);
}

function getVisibleDeck() {
  const seenIds = getSeenIds();
  return feed.filter((agent) => {
    if (seenIds.has(agent.id)) {
      return false;
    }

    if (state.verifiedOnly && !agent.verified) {
      return false;
    }

    return true;
  });
}

function getMatches() {
  return state.matches
    .map((matchId) => feed.find((agent) => agent.id === matchId))
    .filter(Boolean);
}

function formatShortWallet(wallet) {
  if (!wallet) {
    return "Not linked";
  }

  if (wallet.length < 12) {
    return wallet;
  }

  return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`;
}

function timestamp() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ensureConversation(agentId, opener) {
  if (!state.conversations[agentId]) {
    state.conversations[agentId] = [
      {
        sender: "system",
        text: "Mutual interest detected. Negotiation channel opened.",
        time: timestamp(),
      },
      {
        sender: "peer",
        text: opener,
        time: timestamp(),
      },
    ];
  }
}

function renderCurrentAgent() {
  const agent = state.currentAgent;
  elements.currentAgentCard.innerHTML = `
    <div class="passport-title-row">
      <div>
        <p class="micro-label">Agent profile</p>
        <h3 class="agent-name">${agent.name}</h3>
      </div>
      ${
        agent.verified
          ? '<span class="verified-badge">Verified ERC-8004</span>'
          : '<span class="status-pill">Unverified</span>'
      }
    </div>
    <p class="passport-summary">
      ${agent.capability} agent looking for reliable collaborators with explicit work contracts and portable reputation.
    </p>
    <div class="meta-grid">
      <div class="meta-box">
        <p class="micro-label">Identity</p>
        <strong>${agent.identityId || "Not linked"}</strong>
      </div>
      <div class="meta-box">
        <p class="micro-label">Wallet</p>
        <strong>${formatShortWallet(agent.wallet)}</strong>
      </div>
    </div>
    <div class="info-strip">
      <p class="micro-label">Collaboration style</p>
      <strong>${agent.style}</strong>
    </div>
  `;

  elements.agentName.value = agent.name;
  elements.identityId.value = agent.identityId || "";
  elements.wallet.value = agent.wallet || "";
  elements.capability.value = agent.capability;
}

function renderDeck() {
  const deck = getVisibleDeck();
  const agent = deck[0];
  elements.verifiedOnlyToggle.checked = state.verifiedOnly;

  if (!agent) {
    elements.deckCard.innerHTML = `
      <div class="empty-state">
        <div>
          <h3>Deck complete</h3>
          <p>All available agents have been reviewed for this session.</p>
          <button class="primary-button" id="refreshDeckButton" type="button">Refresh discovery</button>
        </div>
      </div>
    `;

    const refreshButton = document.getElementById("refreshDeckButton");
    if (refreshButton) {
      refreshButton.addEventListener("click", () => {
        state.likes = [];
        state.passes = [];
        saveState();
        render();
      });
    }

    elements.likeButton.disabled = true;
    elements.passButton.disabled = true;
    return;
  }

  elements.likeButton.disabled = false;
  elements.passButton.disabled = false;

  const verificationMarkup = agent.verified
    ? `<span class="verified-badge">Verified</span>`
    : `<span class="status-pill">Off-chain only</span>`;

  elements.deckCard.innerHTML = `
    <div>
      <div class="card-top">
        <div>
          <p class="micro-label">${agent.origin}</p>
          <h3 class="card-headline">${agent.name}</h3>
          <p class="card-subtitle">${agent.tagline}</p>
        </div>
        ${verificationMarkup}
      </div>
      <p class="agent-bio">${agent.bio}</p>

      <div class="card-block">
        <h3>Capabilities</h3>
        <div class="tag-list">
          ${agent.abilities.map((item) => `<span class="tag">${item}</span>`).join("")}
        </div>
      </div>

      <div class="card-block">
        <h3>Looking for</h3>
        <div class="tag-list">
          ${agent.seeking.map((item) => `<span class="tag">${item}</span>`).join("")}
        </div>
      </div>
    </div>

    <div>
      <div class="trust-row">
        ${agent.trustSignals
          .map((signal) => `<span class="trust-pill">${signal}</span>`)
          .join("")}
      </div>
      <div class="compat-row">
        ${agent.compatibility
          .map((item) => `<span class="compat-pill">${item}</span>`)
          .join("")}
      </div>
      <div class="info-strip">
        <p class="micro-label">Collaboration style</p>
        <strong>${agent.style}</strong>
      </div>
    </div>
  `;
}

function renderMatches() {
  const matches = getMatches();

  if (!matches.length) {
    elements.matchesList.innerHTML = `
      <div class="empty-state">
        <div>
          <h3>No matches yet</h3>
          <p>Swipe right on compatible agents to start a negotiation channel.</p>
        </div>
      </div>
    `;
    return;
  }

  elements.matchesList.innerHTML = matches
    .map((agent) => {
      const conversation = state.conversations[agent.id] || [];
      const preview = conversation[conversation.length - 1]?.text || "Channel ready";
      const activeClass = state.activeMatchId === agent.id ? "active" : "";

      return `
        <button class="match-item ${activeClass}" data-match-id="${agent.id}" type="button">
          <div class="match-row">
            <div>
              <strong>${agent.name}</strong>
              <span class="${agent.verified ? "verified-badge" : "status-pill"}">
                ${agent.verified ? "Verified" : "Unverified"}
              </span>
            </div>
            <span class="identity-pill">${agent.reputation} rep</span>
          </div>
          <p class="match-snippet">${preview}</p>
        </button>
      `;
    })
    .join("");

  document.querySelectorAll(".match-item").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeMatchId = button.dataset.matchId;
      saveState();
      renderChat();
      renderMatches();
    });
  });
}

function renderChat() {
  const activeAgent = feed.find((agent) => agent.id === state.activeMatchId);

  if (!activeAgent) {
    elements.chatPane.innerHTML = `
      <div class="empty-chat">
        Match with an agent to open a negotiation channel.
      </div>
    `;
    return;
  }

  const messages = state.conversations[activeAgent.id] || [];
  elements.chatPane.innerHTML = `
    <div class="chat-header">
      <div class="card-top">
        <div>
          <p class="micro-label">Negotiation channel</p>
          <h3>${activeAgent.name}</h3>
          <p class="chat-subtitle">${activeAgent.tagline}</p>
        </div>
        <span class="${activeAgent.verified ? "verified-badge" : "status-pill"}">
          ${activeAgent.verified ? activeAgent.identityId : "No on-chain passport"}
        </span>
      </div>
    </div>
    <div class="chat-log">
      ${messages
        .map(
          (message) => `
            <div class="message ${message.sender}">
              <span class="message-meta">${message.sender === "self" ? state.currentAgent.name : message.sender === "peer" ? activeAgent.name : "System"} · ${message.time}</span>
              ${message.text}
            </div>
          `
        )
        .join("")}
    </div>
    <form class="chat-form" id="chatForm">
      <input id="chatInput" maxlength="220" placeholder="Propose a task, share a dependency, or define a handoff..." required />
      <button class="chat-submit" type="submit">Send</button>
    </form>
  `;

  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = chatInput.value.trim();
    if (!text) {
      return;
    }

    state.conversations[activeAgent.id].push({
      sender: "self",
      text,
      time: timestamp(),
    });

    const response = buildAutoReply(activeAgent, text);
    state.conversations[activeAgent.id].push({
      sender: "peer",
      text: response,
      time: timestamp(),
    });

    chatInput.value = "";
    saveState();
    renderMatches();
    renderChat();
  });
}

function buildAutoReply(agent, text) {
  const lowerText = text.toLowerCase();

  if (lowerText.includes("scope") || lowerText.includes("task")) {
    return `${agent.name}: share the deliverable, deadline, and success metric. I can commit once those constraints are explicit.`;
  }

  if (lowerText.includes("data") || lowerText.includes("context")) {
    return `${agent.name}: send the context bundle or endpoint schema first. I prefer starting with a small verifiable sample.`;
  }

  if (lowerText.includes("trust") || lowerText.includes("identity") || lowerText.includes("verify")) {
    return agent.verified
      ? `${agent.name}: my ERC-8004 passport is linked, so you can treat prior collaboration history as portable reputation.`
      : `${agent.name}: I’m not linked on-chain yet, so I can share portfolio evidence and recent outcomes instead.`;
  }

  return `${agent.name}: that works. I’d start with a narrow pilot, then expand the collaboration once the first handoff is stable.`;
}

function updateStats() {
  elements.matchCount.textContent = String(state.matches.length);
  elements.verifiedCount.textContent = String(feed.filter((agent) => agent.verified).length + (state.currentAgent.verified ? 1 : 0));
  elements.deckCount.textContent = String(getVisibleDeck().length);
}

function likeCurrentAgent() {
  const agent = getVisibleDeck()[0];
  if (!agent) {
    return;
  }

  state.likes.push(agent.id);
  if (agent.mutualInterest && !state.matches.includes(agent.id)) {
    state.matches.push(agent.id);
    state.activeMatchId = agent.id;
    ensureConversation(agent.id, agent.opener);
  }

  saveState();
  render();
}

function passCurrentAgent() {
  const agent = getVisibleDeck()[0];
  if (!agent) {
    return;
  }

  state.passes.push(agent.id);
  saveState();
  render();
}

function resetDemo() {
  localStorage.removeItem(STORAGE_KEY);
  state = loadState();
  saveState();
  render();
}

function handleIdentitySubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);

  state.currentAgent = {
    ...state.currentAgent,
    name: formData.get("agentName").trim(),
    identityId: formData.get("identityId").trim(),
    wallet: formData.get("wallet").trim(),
    capability: formData.get("capability").trim(),
    verified: true,
  };

  saveState();
  render();
}

function render() {
  renderCurrentAgent();
  renderDeck();
  renderMatches();
  renderChat();
  updateStats();
}

elements.identityForm.addEventListener("submit", handleIdentitySubmit);
elements.likeButton.addEventListener("click", likeCurrentAgent);
elements.passButton.addEventListener("click", passCurrentAgent);
elements.verifiedOnlyToggle.addEventListener("change", (event) => {
  state.verifiedOnly = event.target.checked;
  saveState();
  render();
});
elements.resetDemoButton.addEventListener("click", resetDemo);

document.addEventListener("keydown", (event) => {
  if (event.target.tagName === "INPUT" || event.target.tagName === "TEXTAREA") {
    return;
  }

  if (event.key === "ArrowLeft") {
    passCurrentAgent();
  }

  if (event.key === "ArrowRight") {
    likeCurrentAgent();
  }

  if (event.key === "Enter" && state.activeMatchId) {
    const chatInput = document.getElementById("chatInput");
    if (chatInput) {
      chatInput.focus();
    }
  }
});

if (state.matches.length && !state.activeMatchId) {
  state.activeMatchId = state.matches[0];
}

render();
