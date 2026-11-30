
const music = new Audio("assets/music/Sudo-town-theme.mp3");

music.loop = true;
music.volume = 0.25;

let musicPlaying = false;

const musicButton = document.querySelector("#music-toggle");

musicButton.addEventListener("click", async () => {
  if (musicPlaying) {
    music.pause();
    music.currentTime = 0;
    musicPlaying = false;
    musicButton.textContent = "♫ Music off";
    return;
  }

  try {
    await music.play();
    musicPlaying = true;
    musicButton.textContent = "♫ Music on";
  } catch (error) {
    console.error("Could not play music:", error);
    musicButton.textContent = "♫ Try again";
  }
});
