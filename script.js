
const stories = {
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
    }
};

const visitButtons = document.querySelectorAll(".visit-button");
const storyMessage = document.querySelector(".story-message");

visitButtons.forEach(button => {
    button.addEventListener("click", () => {
        const place = button.parentElement.dataset.place;
        const story = stories[place];

        storyMessage.innerHTML = `
            <strong>${story.title}</strong>
            <br><br>
            ${story.message}
        `;
    });
});


const conversations = {
    milo: [
        "Hello, little friend. Would you like a cinnamon roll?",
        "I spent the morning watching clouds. One looked like a very sleepy cat.",
        "You know, it's nice when someone stops by just to say hello."
    ],

    poppy: [
        "Oh, hello! I was just arranging these flowers. Which one is your favourite?",
        "I think flowers make even ordinary Tuesdays feel special.",
        "I left a little flower outside your door. It's yours!"
    ],

    pip: [
        "Hello! Important question: do you think clouds ever get tired of floating?",
        "I tried counting the stars last night. I fell asleep at seventeen.",
        "What if doing nothing is actually doing something? Hmm!"
    ]
};

const conversationIndex = {
    milo: 0,
    poppy: 0,
    pip: 0
};

document.querySelectorAll(".talk-button").forEach(button => {
    button.addEventListener("click", () => {
        const character = button.dataset.character;
        const lines = conversations[character];

        storyMessage.innerHTML = `
            <strong>${character.charAt(0).toUpperCase() + character.slice(1)}</strong>
            <br><br>
            "${lines[conversationIndex[character]]}"
        `;

        conversationIndex[character] =
            (conversationIndex[character] + 1) % lines.length;

        document.querySelector("#story-panel").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });
});


/* DAY AND NIGHT TOGGLE */

const timeToggle = document.querySelector("#time-toggle");
const townTime = document.querySelector("#town-time");
const townWeather = document.querySelector("#town-weather");

let isNight = false;

timeToggle.addEventListener("click", () => {
    isNight = !isNight;

    document.body.classList.toggle("night-mode", isNight);

    if (isNight) {
        townTime.textContent = "8:30 PM";
        townWeather.textContent = "☾ A peaceful evening";
        timeToggle.textContent = "☀ Visit during the day";
    } else {
        townTime.textContent = "10:00 AM";
        townWeather.textContent = "☀ A lovely day";
        timeToggle.textContent = "🌙 Visit at night";
    }
});
