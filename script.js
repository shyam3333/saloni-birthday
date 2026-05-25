// Dom Nodes Selectors
const qrBox = document.getElementById("qrBox");
const scannerScreen = document.getElementById("scannerScreen");
const introScreen = document.getElementById("introScreen");
const balloonScreen = document.getElementById("balloonScreen");
const candleScreen = document.getElementById("candleScreen");
const wishScreen = document.getElementById("wishScreen");
const bouquetScreen = document.getElementById("bouquetScreen");
const envelopeScreen = document.getElementById("envelopeScreen");
const letterScreen = document.getElementById("letterScreen");
const giftScreen = document.getElementById("giftScreen");
const finalCardScreen = document.getElementById("finalCardScreen");

const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const cakeContainer = document.getElementById("cakeContainer");
const flame = document.getElementById("flame");
const envelopeBtn = document.getElementById("envelopeBtn");
const closeLetterBtn = document.getElementById("closeLetterBtn");
const giftBoxBtn = document.getElementById("giftBoxBtn");

let poppedCount = 0;
let micStream = null;
let audioContext = null;

/* SCREEN NAVIGATION UTILITY */
function navigateTo(current, next) {
  current.classList.remove("active");
  next.classList.add("active");
}

/* SCREEN 1 -> SCREEN 2 (QR CODE) */
qrBox.addEventListener("click", () => {
  navigateTo(scannerScreen, introScreen);
});

/* SCREEN 2: NO BUTTON JUMP MECHANICS */
const buttonsContainer = document.querySelector(".buttons");
let currentX = 230;
let currentY = 40;

/* NO BUTTON MOVEMENT (PERFECT ALIGNMENT -> FULL SCREEN ESCAPE) */

function moveNoButton() {
  // Add the runaway class to switch position to fixed instantly
  noBtn.classList.add("runaway");

  const btnWidth = noBtn.offsetWidth;
  const btnHeight = noBtn.offsetHeight;
  const padding = 20; 

  // Calculate coordinates using the entire mobile window
  const maxX = window.innerWidth - btnWidth - padding;
  const maxY = window.innerHeight - btnHeight - padding;

  const randomX = Math.max(padding, Math.floor(Math.random() * maxX));
  const randomY = Math.max(padding, Math.floor(Math.random() * maxY));

  noBtn.style.left = `${randomX}px`;
  noBtn.style.top = `${randomY}px`;
}

/* Desktop Hover */
noBtn.addEventListener("mouseenter", moveNoButton);

/* Mobile Touch */
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  moveNoButton();
});

/* SCREEN 2 -> SCREEN 3 (YES BUTTON) */
yesBtn.addEventListener("click", () => {
  navigateTo(introScreen, balloonScreen);
});

/* POP BALLOONS LOGIC WITH VISIBILITY TOGGLES */

function popBalloon(balloon) {
  // Prevent clicking a balloon that is already popping
  if (balloon.classList.contains("popped")) return;

  // 1. Hide the top instructions text immediately on the very first balloon pop
  const instructionText = document.getElementById("balloonInstruction");
  if (instructionText) {
    instructionText.style.opacity = "0";
    setTimeout(() => {
      instructionText.style.display = "none";
    }, 400); // Fully clears out after transition ends
  }

  // 2. Run pop animation and count it
  balloon.classList.add("popped");
  poppedCount++;
  createConfetti(20);

  // 3. When all 4 are successfully popped
  if (poppedCount === 4) {
    setTimeout(() => {
      // Show the beautiful final message cleanly
      const finalMsg = document.getElementById("finalMessage");
      finalMsg.style.display = "block";
      megaConfetti(60);
      
      // Proceed seamlessly to the Candle Blowing page after 2.5 seconds
      setTimeout(() => {
        navigateTo(balloonScreen, candleScreen);
        initMicrophoneDetection(); 
      }, 2500);
    }, 500);
  }
}

/* SCREEN 4 & 5: MICROPHONE BLOW DETECTION & OVERLAY WISH */
function initMicrophoneDetection() {
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        micStream = stream;
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        function checkBlow() {
          if (!flame) return; // Already extinguished
          analyser.getByteFrequencyData(dataArray);
          
          // Calculate volume threshold spikes
          let sum = 0;
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
          }
          let averageVolume = sum / bufferLength;

          // If volume is high enough (blowing directly into mic)
          if (averageVolume > 65) { 
            extinguishCandle();
          } else {
            requestAnimationFrame(checkBlow);
          }
        }
        requestAnimationFrame(checkBlow);
      })
      .catch(err => {
        console.log("Mic access rejected or unavailable. Fallback to click enabled.", err);
      });
  }
}

// Fallback: Click/Tap cake container to blow out if microphone is restricted
cakeContainer.addEventListener("click", () => {
  extinguishCandle();
});

/* SCREEN 5 -> SCREEN 6 (CANDLE FINISH REVEAL TO BOUQUET) */
function extinguishCandle() {
  if (flame.style.display === "none") return; 
  
  flame.style.display = "none"; 
  document.getElementById("micText").innerText = "✨ Magic! It's out!";
  
  if (micStream) micStream.getTracks().forEach(track => track.stop());
  if (audioContext) audioContext.close();

  setTimeout(() => {
    wishScreen.classList.add("active"); // Displays the "Close eyes & make a wish" dark screen
    
    setTimeout(() => {
      wishScreen.classList.remove("active");
      navigateTo(candleScreen, bouquetScreen); // Activates bouquet screen and starts our staggered animations!
      createConfetti(15); // Add a small spray of beautiful falling particles behind the bouquet
    }, 3500);
  }, 1000);
}

/* SCREEN 6 -> SCREEN 7 (BOUQUET PASS-THROUGH) */
bouquetScreen.addEventListener("click", () => {
  navigateTo(bouquetScreen, envelopeScreen);
});

/* SCREEN 7 -> SCREEN 8 (OPEN ENVELOPE) */
envelopeBtn.addEventListener("click", () => {
  navigateTo(envelopeScreen, letterScreen);
});

/* SCREEN 8 -> SCREEN 9 (CLOSE LETTER) */
closeLetterBtn.addEventListener("click", () => {
  navigateTo(letterScreen, giftScreen);
});

/* SCREEN 9 -> SCREEN 10 (THE FINAL SHOWCASE CARD REVEAL) */
giftBoxBtn.addEventListener("click", () => {
  navigateTo(giftScreen, finalCardScreen);
  megaConfetti(150); // Burst fireworks confetti
  setInterval(() => { createConfetti(10); }, 800); // Continuous soft falling ambient sparkles
});


/* CONFETTI CONSTRUCTORS */
function createConfetti(count) {
  for (let i = 0; i < count; i++) {
    const confetti = document.createElement("div");
    confetti.style.position = "absolute";
    confetti.style.width = "10px";
    confetti.style.height = "10px";
    confetti.style.background = `hsl(${Math.random() * 360}, 100%, 70%)`;
    confetti.style.left = Math.random() * 100 + "vw";
    confetti.style.top = Math.random() * 100 + "vh";
    confetti.style.borderRadius = "50%";
    confetti.style.pointerEvents = "none";
    confetti.style.animation = "fall 2s linear forwards";
    document.body.appendChild(confetti);

    setTimeout(() => { confetti.remove(); }, 2000);
  }
}

function megaConfetti(count) {
  for (let i = 0; i < count; i++) {
    const confetti = document.createElement("div");
    confetti.style.position = "absolute";
    confetti.style.width = `${Math.random() * 6 + 8}px`;
    confetti.style.height = `${Math.random() * 6 + 8}px`;
    confetti.style.background = `hsl(${Math.random() * 360}, 100%, 65%)`;
    confetti.style.left = Math.random() * 100 + "vw";
    confetti.style.top = "-20px";
    confetti.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    confetti.style.animation = `fall ${Math.random() * 2 + 2}s linear forwards`;
    document.body.appendChild(confetti);

    setTimeout(() => { confetti.remove(); }, 4000);
  }
}

/* Falling Animation Runtime Generation Injector */
const styleElement = document.createElement("style");
styleElement.innerHTML = `
@keyframes fall{
  to{
    transform: translateY(120vh) rotate(720deg);
    opacity: 0;
  }
}
`;
document.head.appendChild(styleElement);

/* ==========================================================================
   FANCY LANDING TIME-LOCK ENGINE (TARGET: JUNE 9, 2026, 12:00 AM)
   ========================================================================== */

const timerLandingScreen = document.getElementById("timerLandingScreen");

// Configure the Target Date: June 9, 2026 @ 00:00:00 (Midnight)
const targetDate = new Date("June 9, 2026 00:00:00").getTime();

function updateLockTimer() {
  const now = new Date().getTime();
  const difference = targetDate - now;

  // If target time has already been passed/met, break lock immediately
  if (difference <= 0) {
    clearInterval(lockInterval);
    unlockSurprise();
    return;
  }

  // Time calculations for days, hours, minutes and seconds
  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((difference % (1000 * 60)) / 1000);

  // Inject numbers into DOM with leading zeros for visual layout symmetry
  document.getElementById("lockDays").innerText = days < 10 ? "0" + days : days;
  document.getElementById("lockHours").innerText = hours < 10 ? "0" + hours : hours;
  document.getElementById("lockMinutes").innerText = minutes < 10 ? "0" + minutes : minutes;
  document.getElementById("lockSeconds").innerText = seconds < 10 ? "0" + seconds : seconds;
}

function unlockSurprise() {
  // Seamless clean transition to the QR page
  timerLandingScreen.classList.remove("active");
  scannerScreen.classList.add("active");
  createConfetti(25); // Celebrate the unlock moment!
}

// Start tracking immediately on load
const lockInterval = setInterval(updateLockTimer, 1000);
updateLockTimer(); // Run immediately on mount to prevent layout shifts