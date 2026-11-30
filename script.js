
const world = document.querySelector("#world");
const viewport = document.querySelector("#viewport");
const game = document.querySelector("#game");
const locationLabel = document.querySelector("#location-label");

const dialogue = document.querySelector("#dialogue");
const dialogueTitle = document.querySelector("#dialogue-title");
const dialogueMessage = document.querySelector("#dialogue-message");
const nextLineButton = document.querySelector("#next-line");

const worldWidth = 4400;

let cameraX = 0;
let direction = 0;
let targetDirection = 0;
let lastTime = 0;

let activeCharacter = null;
let activeTarget = null;
let bubbleExitTimer = null;
let dialogueIsClosing = false;

// STORIES

const places = {
  apartment: {
    title: "Little Homes 🏠",
    message: "A row of cosy little apartments. Behind every window, somebody is making tea, reading a book, or simply watching the afternoon go by."
  },
  bakery: {
    title: "The Little Bakery 🥐",
    message: "Milo made an extra cinnamon roll today. He didn't need it. He just thought somebody might."
  },
  flowers: {
    title: "Petal & Posy 🌷",
    message: "Poppy believes every ordinary day deserves at least one flower. Today, she picked a tiny yellow one just for you."
  },
  park: {
    title: "The Quiet Park 🌳",
    message: "Pip asked Milo what he accomplished today. Milo said, 'I watched the clouds. One looked like an elephant.' And somehow, that was enough."
  },
  corner: {
    title: "A Quiet Little Home 🪴",
    message: "Someone lives here with a collection of books, a sleepy cat, and a window that catches the afternoon sunshine."
  }
};

// RESIDENT CONVERSATIONS

const conversations = {
  milo: {
    name: "Milo",
    lines: [
      "Hello, little friend. Would you like a cinnamon roll?",
      "I spent the morning watching clouds. One looked like a very sleepy cat.",
      "You know, it's nice when someone stops by just to say hello."
    ]
  },
  poppy: {
    name: "Poppy",
    lines: [
      "Oh, hello! I was just arranging these flowers. Which one is your favourite?",
      "I think flowers make even ordinary Tuesdays feel special.",
      "I left a little flower outside your door. It's yours!"
    ]
  },
  pip: {
    name: "Pip",
    lines: [
      "Hello! Important question: do you think clouds ever get tired of floating?",
      "I tried counting the stars last night. I fell asleep at seventeen.",
      "What if doing nothing is actually doing something? Hmm!"
    ]
  },
  june: {
    name: "June",
    lines: [
      "Oh, hello there! I was just coming back from the market.",
      "I think the best part of a day is when you don't have to rush through it.",
      "There's a little surprise waiting near the park bench. Have a look!"
    ]
  }
};

const conversationIndex = {
  milo: 0,
  poppy: 0,
  pip: 0,
  june: 0
};

// DIALOGUE

function showDialogue(title, message, showNext = false, anchor = null) {
  clearTimeout(bubbleExitTimer);
dialogueIsClosing = false;

  dialogueTitle.textContent = title;
  dialogueMessage.textContent = message;
  nextLineButton.hidden = !showNext;

  activeTarget = anchor;
  dialogue.classList.remove("fading", "below-target");
  dialogue.classList.toggle("anchored", Boolean(anchor));
  dialogue.classList.add("visible");

  dialogue.style.left = "";
  dialogue.style.top = "";

  if (anchor) {
    requestAnimationFrame(positionDialogue);
  }

  dialogueTimer = setTimeout(() => {
    dialogue.classList.add("fading");

    dialogueHideTimer = setTimeout(closeDialogue, 450);
  }, 6000);
}

function positionDialogue() {
  if (!activeTarget || !dialogue.classList.contains("anchored")) {
    return;
  }

  if (dialogueIsClosing) return;

  const targetRect = activeTarget.getBoundingClientRect();
  const viewportRect = viewport.getBoundingClientRect();
  const gameRect = game.getBoundingClientRect();

  const outside =
    targetRect.right <= viewportRect.left ||
    targetRect.left >= viewportRect.right ||
    targetRect.bottom <= viewportRect.top ||
    targetRect.top >= viewportRect.bottom;

  if (outside) {
    dialogueIsClosing = true;
    dialogue.classList.add("fading");

    bubbleExitTimer = setTimeout(closeDialogue, 450);
    return;
  }

  clearTimeout(bubbleExitTimer);
  bubbleExitTimer = null;

  dialogue.classList.remove("fading");
  dialogue.style.visibility = "";

  const centerX =
    targetRect.left + targetRect.width / 2 - gameRect.left;

  let top =
    targetRect.top - gameRect.top - dialogue.offsetHeight - 14;

  let belowTarget = false;

  if (top < 8) {
    top = targetRect.bottom - gameRect.top + 14;
    belowTarget = true;
  }

  dialogue.style.left = `${centerX}px`;
  dialogue.style.top = `${top}px`;

  dialogue.classList.toggle("below-target", belowTarget);
}

function closeDialogue() {
  clearTimeout(dialogueTimer);
  clearTimeout(dialogueHideTimer);
  clearTimeout(bubbleExitTimer);

  dialogue.classList.remove(
    "visible",
    "anchored",
    "fading",
    "below-target"
  );

  dialogue.style.left = "";
  dialogue.style.top = "";
  dialogue.style.visibility = "";

  activeCharacter = null;
  activeTarget = null;
  dialogueIsClosing = false;
}

document.querySelector("#close-dialogue").addEventListener("click", closeDialogue);

// PLACE INTERACTIONS

document.querySelectorAll(".place").forEach(element => {
  element.addEventListener("click", event => {
    const button = event.target.closest("button[data-place]");
    if (!button) return;

    event.stopPropagation();

    const story = places[button.dataset.place];
    if (!story) return;

    activeCharacter = null;
    showDialogue(story.title, story.message, false, button);
  });
});

// CHARACTER INTERACTIONS

function talkToCharacter(character) {
  const person = conversations[character];
  if (!person) return;

  const characterElement = document.querySelector(
    `[data-character="${character}"]`
  );

  if (!characterElement) return;

  activeCharacter = character;

  const index = conversationIndex[character];

  showDialogue(
    person.name,
    person.lines[index],
    true,
    characterElement
  );

  conversationIndex[character] =
    (index + 1) % person.lines.length;
}

document.querySelectorAll("[data-character]").forEach(button => {
  button.addEventListener("click", event => {
    event.stopPropagation();
    talkToCharacter(button.dataset.character);
  });
});

nextLineButton.addEventListener("click", () => {
  if (activeCharacter) {
    talkToCharacter(activeCharacter);
  }
});

// MOVEMENT

function setDirection(value) {
  targetDirection = value;
}

function moveWorld() {
  const maxCamera = Math.max(0, worldWidth - viewport.clientWidth);

  cameraX = Math.max(
    0,
    Math.min(maxCamera, cameraX + direction)
  );

  world.style.transform = `translate3d(${-cameraX}px, 0, 0)`;

  updateLocation();
}

function updateLocation() {
  const middle = cameraX + viewport.clientWidth / 2;

  let label = "Somewhere in the neighbourhood";

  if (middle > 350 && middle < 850) label = "Little Homes";
  if (middle >= 850 && middle < 1500) label = "The Little Bakery";
  if (middle >= 1500 && middle < 2400) label = "Petal & Posy";
  if (middle >= 2400 && middle < 3300) label = "The Quiet Park";
  if (middle >= 3300) label = "The other end of town";

  locationLabel.textContent = label;
}

function animate(time) {
  const delta = lastTime ? Math.min(time - lastTime, 32) : 16;
  lastTime = time;

  if (targetDirection !== 0) {
    direction = targetDirection * (delta * 0.28);
  } else {
    direction *= 0.75;
    if (Math.abs(direction) < 0.1) direction = 0;
  }

  if (direction !== 0) {
    moveWorld();
  }

  // Keep the bubble attached while the town moves.
  positionDialogue();

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

document.addEventListener("keydown", event => {
  const tag = event.target.tagName;

  if (tag === "INPUT" || tag === "TEXTAREA") return;

  const key = event.key.toLowerCase();

  if (key === "arrowright" || key === "d") {
    event.preventDefault();
    setDirection(1);
  }

  if (key === "arrowleft" || key === "a") {
    event.preventDefault();
    setDirection(-1);
  }

  if (key === "escape") {
    closeDialogue();
  }
});

document.addEventListener("keyup", event => {
  const key = event.key.toLowerCase();

  if (["arrowright", "arrowleft", "a", "d"].includes(key)) {
    setDirection(0);
  }
});

window.addEventListener("blur", () => setDirection(0));

// MOBILE MOVEMENT

function connectMovementButton(id, value) {
  const button = document.querySelector(id);

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setDirection(value);
  });

  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => {
    button.addEventListener(type, () => setDirection(0));
  });
}

connectMovementButton("#move-left", -1);
connectMovementButton("#move-right", 1);

// DAY AND NIGHT

let isNight = false;

document.querySelector("#time-toggle").addEventListener("click", event => {
  isNight = !isNight;

  document.body.classList.toggle("night-mode", isNight);

  event.currentTarget.textContent = isNight
    ? "☀ Daytime"
    : "☾ Evening";
});

// WEATHER

const weatherStates = [
  { name: "☀ Sunny", className: "" },
  { name: "☁ Cloudy", className: "cloudy" },
  { name: "☂ Rainy", className: "rainy" }
];

let weatherIndex = 0;

document.querySelector("#weather-toggle").addEventListener("click", event => {
  weatherIndex = (weatherIndex + 1) % weatherStates.length;

  document.body.classList.remove("rainy", "cloudy");

  const weather = weatherStates[weatherIndex];

  if (weather.className) {
    document.body.classList.add(weather.className);
  }

  event.currentTarget.textContent = weather.name;
});


// INITIAL WELCOME

showDialogue(
  "Welcome to A Tiny Town ✿",
  "A little place to slow down. Wander around, visit the shops, and say hello to the neighbours."
);
