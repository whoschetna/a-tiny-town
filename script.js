
"use strict";

// ========================================
// ELEMENTS
// ========================================

const world = document.querySelector("#world");
const viewport = document.querySelector("#viewport");
const game = document.querySelector("#game");
const locationLabel = document.querySelector("#location-label");

const dialogue = document.querySelector("#dialogue");
const dialogueTitle = document.querySelector("#dialogue-title");
const dialogueMessage = document.querySelector("#dialogue-message");
const nextLineButton = document.querySelector("#next-line");
const closeDialogueButton = document.querySelector("#close-dialogue");

const weatherButton = document.querySelector("#weather-toggle");

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");


// ========================================
// DIALOGUE SYSTEM
// ========================================

let activeCharacter = null;
let activeTarget = null;

let dialogueTimer = null;
let dialogueHideTimer = null;
let bubbleExitTimer = null;
let dialogueIsClosing = false;

function clearDialogueTimers() {
  clearTimeout(dialogueTimer);
  clearTimeout(dialogueHideTimer);
  clearTimeout(bubbleExitTimer);

  dialogueTimer = null;
  dialogueHideTimer = null;
  bubbleExitTimer = null;
}

function showDialogue(title, message, showNext = false, anchor = null) {
  clearDialogueTimers();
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
  dialogue.style.visibility = "";

  if (anchor) {
    requestAnimationFrame(positionDialogue);
  }

  dialogueTimer = setTimeout(() => {
    if (!dialogue.classList.contains("visible")) return;

    dialogue.classList.add("fading");

    dialogueHideTimer = setTimeout(closeDialogue, 450);
  }, 6000);
}

function positionDialogue() {
  if (!activeTarget || !dialogue.classList.contains("anchored")) return;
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
  clearDialogueTimers();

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

closeDialogueButton.addEventListener("click", closeDialogue);


// ========================================
// PLACES AND THEIR STORIES
// ========================================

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


// ========================================
// RESIDENT CONVERSATIONS
// ========================================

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

const conversationIndex = Object.fromEntries(
  Object.keys(conversations).map(name => [name, 0])
);

function talkToCharacter(character, element) {
  const person = conversations[character];
  if (!person) return;

  activeCharacter = character;

  const index = conversationIndex[character];

  showDialogue(
    person.name,
    person.lines[index],
    true,
    element
  );

  conversationIndex[character] =
    (index + 1) % person.lines.length;
}


// ========================================
// INTERACTIVE TOWN OBJECTS
// ========================================

const objectStories = {
  cat: {
    title: "The Neighbourhood Cat 🐈",
    messages: [
      "The cat opens one eye, decides you're probably friendly, and goes back to sleep.",
      "A tiny stretch. A very important yawn. Then more sleeping.",
      "The cat seems to have absolutely no plans for today. Excellent."
    ]
  },

  tree: {
    title: "An Old Friend 🌳",
    messages: [
      "The leaves rustle softly. This tree has watched the neighbourhood change through many seasons.",
      "A little bird has made a home somewhere in these branches.",
      "The tree sways gently, as if it knows a secret about the wind."
    ]
  },

  flowers: {
    title: "Little Flowers ✿",
    messages: [
      "A few tiny flowers growing wherever they please. Nobody planted them. They just appeared.",
      "Poppy says these are the happiest flowers in the neighbourhood.",
      "You don't need a special occasion to stop and admire something pretty."
    ]
  },

  lamp: {
    title: "The Street Lamp",
    messages: [
      "A little pool of warm light falls onto the pavement.",
      "Someone once said this lamp makes the street feel like a hug.",
      "It quietly watches over everyone who walks home late."
    ]
  },

  bench: {
    title: "The Park Bench",
    messages: [
      "You sit for a moment. No plans, no hurry. Just a little rest.",
      "Someone left a tiny leaf on the bench. It looks like a bookmark.",
      "This is a good place to do absolutely nothing."
    ]
  },

  pond: {
    title: "The Little Pond",
    messages: [
      "A small ripple travels across the water. Something beneath the surface is swimming by.",
      "The pond reflects the sky. Even cloudy days look beautiful here.",
      "A little dragonfly lands near the edge and stays for a moment."
    ]
  }
};

const objectIndex = Object.fromEntries(
  Object.keys(objectStories).map(name => [name, 0])
);

function playObjectAnimation(type, element) {
  if (REDUCED_MOTION.matches || typeof element.animate !== "function") {
    return;
  }

  const animations = {
    cat: [
      { transform: "translateY(0) rotate(0)" },
      { transform: "translateY(-10px) rotate(-8deg)" },
      { transform: "translateY(0) rotate(0)" }
    ],

    tree: [
      { transform: "rotate(0deg)" },
      { transform: "rotate(-7deg)" },
      { transform: "rotate(5deg)" },
      { transform: "rotate(0deg)" }
    ],

    flowers: [
      { transform: "rotate(0deg) scale(1)" },
      { transform: "rotate(-8deg) scale(1.12)" },
      { transform: "rotate(7deg) scale(1.08)" },
      { transform: "rotate(0deg) scale(1)" }
    ],

    lamp: [
      { filter: "brightness(1)" },
      { filter: "brightness(1.8)" },
      { filter: "brightness(1.2)" },
      { filter: "brightness(1)" }
    ],

    bench: [
      { transform: "translateY(0)" },
      { transform: "translateY(-4px)" },
      { transform: "translateY(0)" }
    ],

    pond: [
      { boxShadow: "0 0 0 0 #dff7ff00" },
      { boxShadow: "0 0 18px 8px #dff7ff99" },
      { boxShadow: "0 0 0 0 #dff7ff00" }
    ]
  };

  const target = type === "tree"
    ? element.querySelector("b")
    : element;

  if (!target) return;

  target.animate(animations[type], {
    duration: type === "tree" ? 900 : 750,
    easing: "ease-in-out"
  });
}

function interactWithObject(type, element) {
  const story = objectStories[type];
  if (!story) return;

  const index = objectIndex[type];
  const message = story.messages[index];

  objectIndex[type] =
    (index + 1) % story.messages.length;

  playObjectAnimation(type, element);

  showDialogue(story.title, message, false, element);

  if (type === "cat") {
    element.textContent = "🐈";
    element.setAttribute("aria-label", "Visit the sleepy neighbourhood cat");
  }
}


// ========================================
// CLICK HANDLING
// One delegated listener handles the town.
// ========================================

world.addEventListener("click", event => {
  const character = event.target.closest("[data-character]");

  if (character) {
    event.stopPropagation();
    talkToCharacter(character.dataset.character, character);
    return;
  }

  const placeButton = event.target.closest("button[data-place]");

  if (placeButton) {
    event.stopPropagation();

    const story = places[placeButton.dataset.place];
    if (!story) return;

    activeCharacter = null;
    showDialogue(story.title, story.message, false, placeButton);
    return;
  }

  const object = event.target.closest("[data-object]");

  if (object) {
    event.stopPropagation();
    interactWithObject(object.dataset.object, object);
  }
});


// ========================================
// KEYBOARD ACCESS FOR TOWN OBJECTS
// ========================================

world.addEventListener("keydown", event => {
  const object = event.target.closest("[data-object]");

  if (!object) return;

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    interactWithObject(object.dataset.object, object);
  }
});

nextLineButton.addEventListener("click", () => {
  if (!activeCharacter) return;

  const characterElement = document.querySelector(
    `[data-character="${activeCharacter}"]`
  );

  if (characterElement) {
    talkToCharacter(activeCharacter, characterElement);
  }
});


// ========================================
// WORLD MOVEMENT
// ========================================

let cameraX = 0;
let direction = 0;
let targetDirection = 0;
let lastTime = 0;

let currentLocation = "";
// ========================================
// SKY PARALLAX
// ========================================

const parallaxLayers = [
  {
    elements: document.querySelectorAll(".world .distant-hills"),
    speed: 0.12
  },
  {
    elements: document.querySelectorAll(".sky .cloud"),
    speed: 0.22
  },
  {
    elements: document.querySelectorAll(".sky .bird-flock"),
    speed: 0.16
  },
  {
    elements: document.querySelectorAll(".sky .sun, .sky .moon"),
    speed: 0.04
  }
];

function updateParallax() {
  parallaxLayers.forEach(layer => {
    layer.elements.forEach(element => {
      element.style.setProperty(
        "--parallax-x",
        `${-cameraX * layer.speed}px`
      );
    });
  });
}

function setDirection(value) {
  targetDirection = value;
}

function updateLocation() {
  const middle = cameraX + viewport.clientWidth / 2;

  let label = "Somewhere in the neighbourhood";

  if (middle > 350 && middle < 850) {
    label = "Little Homes";
  } else if (middle >= 850 && middle < 1500) {
    label = "The Little Bakery";
  } else if (middle >= 1500 && middle < 2400) {
    label = "Petal & Posy";
  } else if (middle >= 2400 && middle < 3300) {
    label = "The Quiet Park";
  } else if (middle >= 3300) {
    label = "The other end of town";
  }

  const maxCamera = Math.max(
  0,
  world.offsetWidth - viewport.clientWidth
);

if (cameraX >= maxCamera - 2) {
  locationLabel.textContent = "You've reached the end of our little street ♡";
  currentLocation = "end";
  return;
}

  if (label !== currentLocation) {
    currentLocation = label;
    locationLabel.textContent = label;
  }
}

function moveWorld() {
  const maxCamera = Math.max(
    0,
    world.offsetWidth - viewport.clientWidth
  );

  const nextCamera = Math.max(
    0,
    Math.min(maxCamera, cameraX + direction)
  );

  cameraX = nextCamera;

  if (cameraX <= 0 || cameraX >= maxCamera) {
    direction = 0;
  }

  world.style.transform = `translate3d(${-cameraX}px, 0, 0)`;

  updateParallax();
  updateLocation();
}

function animate(time) {
  const delta = lastTime
    ? Math.min(time - lastTime, 32)
    : 16;

  lastTime = time;

  if (targetDirection !== 0) {
    direction = targetDirection * (delta * 0.28);
  } else {
    direction *= 0.75;

    if (Math.abs(direction) < 0.1) {
      direction = 0;
    }
  }

  if (direction !== 0) {
    moveWorld();
  }

  if (activeTarget) {
    positionDialogue();
  }

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);


// ========================================
// KEYBOARD MOVEMENT
// ========================================

document.addEventListener("keydown", event => {
  const tag = event.target.tagName;

  if (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    event.target.isContentEditable
  ) {
    return;
  }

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


// ========================================
// MOBILE MOVEMENT
// ========================================

function connectMovementButton(selector, value) {
  const button = document.querySelector(selector);

  if (!button) return;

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


// ========================================
// ATMOSPHERES
// ========================================

const atmosphereStates = [
  { name: "☀ Sunny", className: "" },
  { name: "☁ Cloudy", className: "cloudy" },
  { name: "☂ Rainy", className: "rainy" },
  { name: "❄ Snowy", className: "snowy" },
  { name: "🍃 Windy", className: "windy" },
  { name: "✦ Starry Night", className: "starry-night" }
];

const atmosphereClasses = atmosphereStates
  .map(state => state.className)
  .filter(Boolean);

let atmosphereIndex = 0;

weatherButton.addEventListener("click", () => {
  atmosphereIndex = (atmosphereIndex + 1) % atmosphereStates.length;

  document.body.classList.remove(...atmosphereClasses);

  const atmosphere = atmosphereStates[atmosphereIndex];

  if (atmosphere.className) {
    document.body.classList.add(atmosphere.className);
  }

  weatherButton.textContent = atmosphere.name;
  weatherButton.setAttribute(
    "aria-label",
    `Current atmosphere: ${atmosphere.name}. Change atmosphere.`
  );
});

// ========================================
// RESIDENT IDLE BEHAVIOUR
// ========================================

function scheduleResidentBlink(resident) {
  if (REDUCED_MOTION.matches) return;

  const delay = 2200 + Math.random() * 4800;

  setTimeout(() => {
    if (!resident.isConnected || REDUCED_MOTION.matches) return;

    resident.classList.add("is-blinking");

    setTimeout(() => {
      resident.classList.remove("is-blinking");
      scheduleResidentBlink(resident);
    }, 160);
  }, delay);
}

document.querySelectorAll(".resident").forEach(resident => {
  scheduleResidentBlink(resident);
});

// ========================================
// INITIAL STATE
// ========================================

updateLocation();

showDialogue(
  "Welcome to A Tiny Town ✿",
  "A little place to slow down. Wander around, visit the shops, and say hello to the neighbours."
);
