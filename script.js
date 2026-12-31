(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progress = document.getElementById("progress-bar");

  window.addEventListener("scroll", () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${maxScroll > 0 ? window.scrollY / maxScroll * 100 : 0}%`;
  }, { passive: true });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

  document.getElementById("enter-button").addEventListener("click", () => {
    document.getElementById("story").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  });

  document.querySelectorAll(".tradition-card").forEach((card) => {
    card.addEventListener("click", () => {
      const opening = card.getAttribute("aria-expanded") !== "true";
      card.setAttribute("aria-expanded", String(opening));
    });
  });

  const toast = document.getElementById("toast");
  let toastTimer = 0;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  const wishInput = document.getElementById("wish-input");
  const wishResult = document.getElementById("wish-result");
  const wishButton = document.getElementById("wish-button");
  let wishSubmitting = false;
  async function submitWish() {
    if (wishSubmitting) return;
    const wish = wishInput.value.trim();
    if (!wish) {
      wishResult.textContent = "A wish becomes real the moment you give it a direction.";
      wishInput.focus();
      return;
    }

    wishSubmitting = true;
    wishButton.disabled = true;
    wishInput.disabled = true;
    try {
      await fetch("https://docs.google.com/forms/d/e/1FAIpQLSc90yLb8rTf5TsxWfaJ7rnyCP8m45vJqQTrnoagqc_OJRikXg/formResponse", {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: new URLSearchParams({ "entry.1622949281": wish })
      });
      wishResult.textContent = `“${wish}” — sent to the New Year Wishes form.`;
      wishInput.value = "";
      launchBurst(window.innerWidth * .5, window.innerHeight * .63, 36);
      showToast("Your wish was sent to the form");
    } catch (error) {
      console.error("Could not submit the New Year wish:", error);
      wishResult.textContent = "Your wish could not be sent. Please try again.";
      showToast("Could not send your wish");
    } finally {
      wishSubmitting = false;
      wishButton.disabled = false;
      wishInput.disabled = false;
    }
  }
  wishButton.addEventListener("click", submitWish);
  wishInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") wishButton.click();
  });

  const sparksCanvas = document.getElementById("sparkles");
  const sparksContext = sparksCanvas.getContext("2d");
  let sparks = [];
  function resizeCanvas(canvas) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    canvas.getContext("2d").setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function resizeCanvases() {
    resizeCanvas(document.getElementById("fireworks"));
    resizeCanvas(sparksCanvas);
  }
  resizeCanvases();
  window.addEventListener("resize", resizeCanvases);

  function launchSparkBurst() {
    const rect = document.getElementById("spark-button").getBoundingClientRect();
    launchBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
  }
  document.getElementById("spark-button").addEventListener("click", launchSparkBurst);

  function launchBurst(x, y, count) {
    const colors = ["#f4d994", "#d94b50", "#f7b66b", "#b8d5b0", "#e7a9bc"];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * .2;
      const speed = 1.5 + Math.random() * 4.2;
      sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: .012 + Math.random() * .016,
        size: 1.5 + Math.random() * 2.5,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function animateSparks() {
    sparksContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    sparks = sparks.filter((spark) => spark.life > 0);
    sparks.forEach((spark) => {
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.vy += .035;
      spark.vx *= .985;
      spark.life -= spark.decay;
      sparksContext.globalAlpha = Math.max(0, spark.life);
      sparksContext.fillStyle = spark.color;
      sparksContext.beginPath();
      sparksContext.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
      sparksContext.fill();
    });
    sparksContext.globalAlpha = 1;
    if (!reducedMotion) window.requestAnimationFrame(animateSparks);
  }
  animateSparks();

  const fireworkCanvas = document.getElementById("fireworks");
  const fireworkContext = fireworkCanvas.getContext("2d");
  let fireworks = [];
  let fireworkTimer = 0;

  function randomFirework() {
    const x = window.innerWidth * (.15 + Math.random() * .7);
    const y = window.innerHeight * (.12 + Math.random() * .38);
    const colors = ["#f2d68a", "#d54b55", "#e99a68", "#f4b6bc", "#b4cfa9"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 28; i += 1) {
      const angle = (Math.PI * 2 * i) / 28 + Math.random() * .08;
      const speed = 1.2 + Math.random() * 2.8;
      fireworks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, decay: .008 + Math.random() * .008, color });
    }
  }
  function animateFireworks() {
    fireworkContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    fireworks = fireworks.filter((particle) => particle.life > 0);
    fireworks.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += .018;
      particle.vx *= .992;
      particle.life -= particle.decay;
      fireworkContext.globalAlpha = particle.life;
      fireworkContext.fillStyle = particle.color;
      fireworkContext.beginPath();
      fireworkContext.arc(particle.x, particle.y, 1.7, 0, Math.PI * 2);
      fireworkContext.fill();
    });
    fireworkContext.globalAlpha = 1;
    if (!reducedMotion) window.requestAnimationFrame(animateFireworks);
  }
  animateFireworks();

  if (!reducedMotion) {
    fireworkTimer = window.setInterval(randomFirework, 2300);
  }

  const countdownNodes = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds")
  };
  function updateCountdown() {
    countdownNodes.days.textContent = "000";
    countdownNodes.hours.textContent = "00";
    countdownNodes.minutes.textContent = "00";
    countdownNodes.seconds.textContent = "00";
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  let audioContext = null;
  let masterGain = null;
  let melodyNodes = [];
  const soundToggle = document.getElementById("sound-toggle");
  soundToggle.addEventListener("click", async () => {
    const turningOn = soundToggle.getAttribute("aria-pressed") !== "true";
    if (turningOn) {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === "suspended") await audioContext.resume();
      masterGain ||= audioContext.createGain();
      masterGain.gain.setValueAtTime(.0001, audioContext.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(.035, audioContext.currentTime + .5);
      masterGain.connect(audioContext.destination);
      startMelody();
      soundToggle.setAttribute("aria-pressed", "true");
      soundToggle.setAttribute("aria-label", "Turn sound off");
      soundToggle.querySelector(".sound-label").textContent = "Sound on";
    } else {
      if (masterGain) masterGain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + .35);
      stopMelody();
      soundToggle.setAttribute("aria-pressed", "false");
      soundToggle.setAttribute("aria-label", "Turn sound on");
      soundToggle.querySelector(".sound-label").textContent = "Sound off";
    }
  });

  function startMelody() {
    if (!audioContext || melodyNodes.length) return;
    const frequencies = [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 392];
    let step = 0;
    const interval = window.setInterval(() => {
      if (!masterGain) return;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequencies[step % frequencies.length];
      gain.gain.setValueAtTime(.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.18, audioContext.currentTime + .04);
      gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + 1.1);
      oscillator.connect(gain).connect(masterGain);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 1.2);
      step += 1;
    }, 780);
    melodyNodes.push(interval);
  }
  function stopMelody() {
    melodyNodes.forEach(window.clearInterval);
    melodyNodes = [];
  }

  window.addEventListener("beforeunload", stopMelody);
})();
