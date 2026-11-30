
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
