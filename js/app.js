(function () {
  const page = document.body.dataset.page;
  let audioContext;
  let musicTimer;
  let isMusicPlaying = false;
  let confettiApi;

  document.addEventListener("DOMContentLoaded", () => {
    document.body.classList.add("is-entering");
    confettiApi = setupConfetti();
    setupTransitions();
    setupMusicButtons();

    if (page === "memories") setupLightbox();
    if (page === "fun") setupBalloonGame();
    if (page === "cake") setupCake();
    if (page === "final") setupFinale();
  });

  function setupTransitions() {
    document.querySelectorAll(".transition-link").forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        if (!href || href.startsWith("#")) return;

        event.preventDefault();
        document.body.classList.add("is-leaving");
        setTimeout(() => {
          window.location.href = href;
        }, 280);
      });
    });
  }

  function setupLightbox() {
    const modal = document.querySelector("[data-lightbox-modal]");
    const image = modal.querySelector("img");
    const caption = modal.querySelector("p");
    const close = modal.querySelector("[data-lightbox-close]");

    document.querySelectorAll("[data-lightbox]").forEach((button) => {
      button.addEventListener("click", () => {
        image.src = button.dataset.lightbox;
        image.alt = button.querySelector("img").alt;
        caption.textContent = button.dataset.caption;
        modal.hidden = false;
        playTone(680, 0.08, "triangle");
      });
    });

    close.addEventListener("click", () => {
      modal.hidden = true;
    });

    modal.addEventListener("click", (event) => {
      if (event.target === modal) modal.hidden = true;
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") modal.hidden = true;
    });
  }

  function setupBalloonGame() {
    const balloons = [...document.querySelectorAll(".pop-balloon")];
    const board = document.querySelector("[data-message-board]");
    const nextLink = document.querySelector("[data-requires-balloons]");
    const popup = document.querySelector("[data-balloon-popup]");
    const popupImage = popup.querySelector("img");
    const popupCaption = popup.querySelector("[data-balloon-popup-caption]");
    const popupClose = popup.querySelector("[data-balloon-popup-close]");
    let popped = 0;

    balloons.forEach((balloon) => {
      balloon.addEventListener("click", () => {
        if (balloon.classList.contains("is-popped")) return;

        balloon.classList.add("is-popped");
        board.textContent = balloon.dataset.message;
        popupImage.src = balloon.dataset.image;
        popupCaption.textContent = balloon.dataset.message;
        popup.hidden = false;
        popped += 1;
        playPop();
        confettiApi.burst(28);

        if (popped === balloons.length) {
          nextLink.classList.remove("locked");
          board.textContent = "All the sweet notes are open. Your candle wish is ready.";
          localStorage.setItem("birthdayBalloonsPopped", "true");
        }
      });
    });

    popupClose.addEventListener("click", () => {
      popup.hidden = true;
    });

    popup.addEventListener("click", (event) => {
      if (event.target === popup) popup.hidden = true;
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") popup.hidden = true;
    });

    if (localStorage.getItem("birthdayBalloonsPopped") === "true") {
      nextLink.classList.remove("locked");
    }
  }

  function setupCake() {
    const scene = document.querySelector("[data-cake-scene]");
    const button = document.querySelector("[data-blow-candles]");
    const status = document.querySelector("[data-cake-status]");
    const finalWrap = document.querySelector("[data-final-link-wrap]");

    button.addEventListener("click", () => {
      scene.classList.add("is-blown");
      button.disabled = true;
      button.textContent = "Wish Sent";
      status.textContent = "Candles out. May that beautiful wish find its way to you.";
      finalWrap.hidden = false;
      localStorage.setItem("birthdayCandlesBlown", "true");
      playWishSound();
      confettiApi.burst(130);
    });

    if (localStorage.getItem("birthdayCandlesBlown") === "true") {
      finalWrap.hidden = false;
    }
  }

  function setupFinale() {
    const countdown = document.querySelector("[data-countdown]");
    const reveal = document.querySelector("[data-final-reveal]");
    const title = document.querySelector("#final-title");
    const shareButton = document.querySelector("[data-share-surprise]");
    const shareNote = document.querySelector("[data-share-note]");
    let count = 3;
    const name = new URLSearchParams(window.location.search).get("name");

    if (name) {
      title.textContent = `Happy Birthday, ${name}!`;
    }

    const countdownTimer = setInterval(() => {
      count -= 1;
      countdown.textContent = count;

      if (count === 0) {
        clearInterval(countdownTimer);
        countdown.hidden = true;
        reveal.hidden = false;
        confettiApi.burst(220);
        playWishSound();
        localStorage.setItem("birthdaySurpriseSeen", new Date().toISOString());
      }
    }, 850);

    shareButton.addEventListener("click", async () => {
      const url = window.location.href;
      try {
        if (navigator.share) {
          await navigator.share({ title: "Birthday Surprise", url });
          return;
        }

        await navigator.clipboard.writeText(url);
        shareNote.textContent = "Surprise link copied.";
      } catch (error) {
        shareNote.textContent = "Copy this page link from the address bar.";
      }

      setTimeout(() => {
        shareNote.textContent = "";
      }, 2600);
    });
  }

  function setupMusicButtons() {
    document.querySelectorAll("[data-music-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        if (isMusicPlaying) {
          stopMusic();
          button.setAttribute("aria-label", "Play birthday melody");
          return;
        }

        startMusic();
        button.setAttribute("aria-label", "Pause birthday melody");
      });
    });
  }

  function getAudioContext() {
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      audioContext = new AudioCtor();
    }

    return audioContext;
  }

  function playTone(frequency, duration, type) {
    const context = getAudioContext();
    if (!context) return;
    if (context.state === "suspended") {
      context.resume();
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type || "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration + 0.02);
  }

  function playPop() {
    playTone(180, 0.06, "square");
    setTimeout(() => playTone(520, 0.05, "triangle"), 45);
  }

  function playWishSound() {
    [523, 659, 784, 1046].forEach((frequency, index) => {
      setTimeout(() => playTone(frequency, 0.12, "triangle"), index * 120);
    });
  }

  function startMusic() {
    if (isMusicPlaying) return;
    isMusicPlaying = true;
    const notes = [392, 392, 440, 392, 523, 494, 392, 392, 440, 392, 587, 523];
    let index = 0;

    const playNext = () => {
      if (!isMusicPlaying) return;
      playTone(notes[index % notes.length], 0.18, "triangle");
      index += 1;
      musicTimer = setTimeout(playNext, index % 6 === 0 ? 420 : 240);
    };

    playNext();
  }

  function stopMusic() {
    isMusicPlaying = false;
    clearTimeout(musicTimer);
  }

  function setupConfetti() {
    const canvas = document.querySelector(".confetti-canvas");
    const context = canvas.getContext("2d");
    const colors = ["#f6c8d8", "#f8dfc8", "#d8c3ff", "#e9c77f", "#fff7ef", "#cbb4f6"];
    const pieces = [];
    const mode = canvas.dataset.confetti;
    const baseCount = mode === "finale" ? 120 : 42;

    function resize() {
      canvas.width = window.innerWidth * window.devicePixelRatio;
      canvas.height = window.innerHeight * window.devicePixelRatio;
      context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    }

    function addPiece(fromBurst) {
      pieces.push({
        x: fromBurst ? window.innerWidth / 2 : Math.random() * window.innerWidth,
        y: fromBurst ? window.innerHeight * 0.42 : -20,
        size: 5 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        speed: fromBurst ? -6 - Math.random() * 7 : 1 + Math.random() * 2.2,
        drift: fromBurst ? (Math.random() - 0.5) * 9 : (Math.random() - 0.5) * 1.2,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.22,
        gravity: fromBurst ? 0.24 : 0.018,
        opacity: 0.72 + Math.random() * 0.28
      });
    }

    function draw() {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);

      pieces.forEach((piece, index) => {
        piece.speed += piece.gravity;
        piece.x += piece.drift;
        piece.y += piece.speed;
        piece.rotation += piece.spin;

        context.save();
        context.globalAlpha = piece.opacity;
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.fillStyle = piece.color;
        context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.62);
        context.restore();

        if (piece.y > window.innerHeight + 40 || piece.x < -80 || piece.x > window.innerWidth + 80) {
          pieces.splice(index, 1);
          if (mode === "ambient" || mode === "finale") addPiece(false);
        }
      });

      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    for (let index = 0; index < baseCount; index += 1) addPiece(false);
    draw();

    return {
      burst(amount) {
        for (let index = 0; index < amount; index += 1) addPiece(true);
      }
    };
  }
})();
