// ==================== FIREBASE CONFIGURATION ====================
const firebaseConfig = {
    apiKey: "AIzaSyDmsxKxwsSsVfBjGuSrY39ItiiOc5XNOp4",
    authDomain: "our-little-world-8633b.firebaseapp.com",
    databaseURL: "https://our-little-world-8633b-default-rtdb.firebaseio.com/",
    projectId: "our-little-world-8633b",
    storageBucket: "our-little-world-8633b.firebasestorage.app",
    messagingSenderId: "591619310490",
    appId: "1:591619310490:web:a7144b09a559a01b11f023"
};

// Initialize Firebase
let db, syncRef;
let syncEnabled = false;
let roomId = "noufyLulyRoom";

try {
    if (typeof firebase !== 'undefined' && firebase.apps) {
        let app;
        if (firebase.apps.length === 0) {
            app = firebase.initializeApp(firebaseConfig);
        } else {
            app = firebase.app();
        }
        db = firebase.database();
        syncRef = db.ref(`/coupleSpace/${roomId}`);
        syncEnabled = true;
        console.log("✅ Firebase connected! Real-time sync enabled!");
        const syncStatus = document.getElementById("syncStatus");
        if (syncStatus) syncStatus.innerText = "🔁 live sync (connected)";
    } else {
        console.log("Firebase not loaded");
        const syncStatus = document.getElementById("syncStatus");
        if (syncStatus) syncStatus.innerText = "📡 local only";
    }
} catch(e) {
    console.log("Firebase error:", e);
    syncEnabled = false;
    const syncStatus = document.getElementById("syncStatus");
    if (syncStatus) syncStatus.innerText = "📡 local only";
}

// ==================== SYNC FUNCTIONS ====================
function broadcastToPartner(data, key) {
    if (syncEnabled && syncRef) {
        syncRef.child(key).set(data).catch(err => console.log("Sync error:", err));
    }
    localStorage.setItem(key, JSON.stringify(data));
}

function listenToPartner(key, callback) {
    if (syncEnabled && syncRef) {
        syncRef.child(key).on("value", (snap) => {
            if (snap.val() !== null) callback(snap.val());
        });
    }
    const existing = localStorage.getItem(key);
    if (existing) {
        try { callback(JSON.parse(existing)); } catch(e) { callback(existing); }
    }
}

// ==================== DAILY RESET SYSTEM ====================
let dailySadIndex = parseInt(localStorage.getItem("dailySadIndex")) || 0;
let lastResetDate = localStorage.getItem("lastResetDate") || "";

function getDailyMissionIndex(moodKey) {
    const today = new Date().toDateString();
    const storageKey = `${moodKey}_mission_index`;
    const lastDateKey = `${moodKey}_last_date`;
    
    let index = parseInt(localStorage.getItem(storageKey)) || 0;
    let lastDate = localStorage.getItem(lastDateKey) || "";
    
    if (lastDate !== today) {
        index = (index + 1) % moodMissions[moodKey].missions.length;
        localStorage.setItem(storageKey, index);
        localStorage.setItem(lastDateKey, today);
    }
    return index;
}

function checkAndSyncDailyReset() {
    const today = new Date().toDateString();
    if (lastResetDate !== today) {
        lastResetDate = today;
        localStorage.setItem("lastResetDate", today);
        dailySadIndex = (dailySadIndex + 1) % 20;
        localStorage.setItem("dailySadIndex", dailySadIndex);
        broadcastToPartner({ reset: true, sadIndex: dailySadIndex, date: today }, "dailyReset");
        return true;
    }
    return false;
}

listenToPartner("dailyReset", (data) => {
    if (data && data.reset) {
        dailySadIndex = data.sadIndex;
        lastResetDate = data.date;
        localStorage.setItem("dailySadIndex", dailySadIndex);
        localStorage.setItem("lastResetDate", data.date);
        console.log("🔄 Synced daily reset from partner");
    }
});

checkAndSyncDailyReset();

function getRandomRecord() {
    return Math.floor(Math.random() * 20) + 1;
}

function getRandomQRCode() {
    return Math.floor(Math.random() * 15) + 1;
}

// ==================== SOUND EFFECTS ====================
const background = new Audio("background.mp3");
const choose = new Audio("choose.mp3");
const clickSound = new Audio("click.mp3");

background.volume = 0.25;
background.loop = true;
choose.volume = 0.4;
clickSound.volume = 0.4;

function playSound(sound) {
    if (!sound) return;
    sound.currentTime = 0;
    sound.play().catch(e => console.log("Sound blocked"));
}

let audioStarted = false;
function startAudio() {
    if (!audioStarted) {
        background.play().catch(e => console.log("Need user interaction"));
        audioStarted = true;
        document.removeEventListener('click', startAudio);
        document.removeEventListener('touchstart', startAudio);
    }
}
document.addEventListener('click', startAudio);
document.addEventListener('touchstart', startAudio);

// Store current mood for gift
let currentMoodForGift = null;
// ==================== MOOD MISSIONS ====================
const moodMissions = {
    sad: { 
        emoji: "😢", 
        name: "Sad", 
        missions: [
            { title: "Virtual Hug Delivery", desc: "Send a voice note comforting your lover." },
            { title: "Letter of 100 Steps", desc: "Write a tiny message or letter." },
            { title: "Nostalgia Therapy", desc: "Listen to a song that reminds you of each other." },
            { title: "Old Message", desc: "Read one of your oldest sweet conversations." },
            { title: "Future Promise", desc: "Write a promise for when you meet." },
            { title: "Soft Reassurance", desc: "Send a message starting with 'I'm here, even when...'." },
            { title: "Memory Hug", desc: "Describe a moment you felt safe with them." },
            { title: "Comfort Share", desc: "Share something that usually makes you feel better." },
            { title: "Hold Me Words", desc: "Write what you wish they would say to you right now." },
            { title: "Gentle Check-in", desc: "Ask how they feel and respond later." },

            { title: "Late Night Drop", desc: "Send a message when you miss them most." },
            { title: "Read When Sad", desc: "Write a message they can open when feeling down." },
            { title: "3 Words Feeling", desc: "Describe your emotions using only three words." },
            { title: "Healing Reminder", desc: "Send a message reminding them they are loved." }
        ]
    },

    happy: { 
        emoji: "😊", 
        name: "Happy", 
        missions: [
            { title: "Happy Memory", desc: "Share a photo from your happiest day." },
            { title: "Shared Playlist", desc: "Add 5 songs that represent your relationship." },
            { title: "Compliment Burst", desc: "Send 5 things you love about your partner." },
            { title: "Mini Celebration", desc: "Celebrate something small together." },
            { title: "Silly Moment", desc: "Send something that makes them laugh." },
            { title: "Inside Joke", desc: "Share your favorite inside joke." },
            { title: "Future Date Idea", desc: "Plan a dream date together." },
            { title: "Emoji Story", desc: "Tell a short story using emojis." },
            { title: "Gratitude Drop", desc: "Say 3 things you're grateful for today." },

            { title: "Random Thought", desc: "Send a happy thought about them." },
            { title: "Song Dedication", desc: "Send one song that reminds you of them." },
            { title: "Photo of the Day", desc: "Send a picture from your day." },
            { title: "Unexpected Text", desc: "Send a message at a random time." }
        ]
    },

    anxious: { 
        emoji: "😰", 
        name: "Anxious", 
        missions: [
            { title: "Breathing Together", desc: "Take slow breaths while thinking of each other." },
            { title: "Anchor Plan", desc: "Choose a time you will both check messages." },
            { title: "Safe Message", desc: "Send 'I'm here with you'." },
            { title: "Certainty List", desc: "List 3 things you're sure about." },
            { title: "Grounding Exercise", desc: "Name things you see, feel, hear." },
            { title: "Worst to Soft", desc: "Rewrite your fear in a softer way." },
            { title: "Control List", desc: "Name 3 things you can control." },
            { title: "Comfort Object", desc: "Send a picture of something comforting." },
            { title: "Presence Moment", desc: "Send a quiet 'I'm here' message." },
            { title: "Affirmation Swap", desc: "Write a calming sentence." },

            { title: "Slow Message", desc: "Write a message slowly, like you're speaking." },
            { title: "Tiny Win", desc: "Share one small thing you did today." },
            { title: "Reassurance Note", desc: "Write something that brings peace." },
            { title: "Heartbeat Thought", desc: "Send what calms your heart right now." }
        ]
    },

    lonely: { 
        emoji: "🥺", 
        name: "Lonely", 
        missions: [
            { title: "Goodnight Ritual", desc: "Leave a message before sleeping." },
            { title: "Poem for Two", desc: "Send a short love poem." },
            { title: "Parallel Time", desc: "Do the same activity at different times." },
            { title: "Miss You List", desc: "Say 5 things you miss." },
            { title: "Sky Moment", desc: "Send a picture of your sky." },
            { title: "Room Tour", desc: "Send a photo of your space." },
            { title: "Voice Letter", desc: "Send a one-minute voice note." },
            { title: "Photo Chain", desc: "Send a selfie for them to reply to." },
            { title: "Future Letter", desc: "Write something for when you meet." },

            { title: "Same World", desc: "Describe what you're doing right now." },
            { title: "Morning Message", desc: "Leave a message for their morning." },
            { title: "Night Thought", desc: "Send what you feel before sleeping." },
            { title: "Presence Text", desc: "Send a simple 'I'm with you'." }
        ]
    },

    loved: { 
        emoji: "🥰", 
        name: "Loved", 
        missions: [
            { title: "Appreciation Messages", desc: "Send 'I love when you...' messages." },
            { title: "Heart Drawing", desc: "Draw a heart and send it." },
            { title: "Love Note", desc: "Write why you love them." },
            { title: "Our Story", desc: "Share your favorite memory." },
            { title: "Future Us", desc: "Describe your future together." },
            { title: "Love Language", desc: "Say how you feel loved." },
            { title: "Pet Names", desc: "Create a new nickname." },
            { title: "Why You", desc: "Explain why you chose them." },
            { title: "Sweet Voice", desc: "Send a soft voice message." },
            { title: "Gratitude Note", desc: "Write 3 things you're grateful for." },

            { title: "Random Love Drop", desc: "Send love without any reason." },
            { title: "Forever Line", desc: "Write one sentence about forever." },
            { title: "Deep Feeling", desc: "Say something you've never said." },
            { title: "Soft Reminder", desc: "Remind them how important they are." }
        ]
    },

    tired: { 
        emoji: "😴", 
        name: "Tired", 
        missions: [
            { title: "Soft Goodnight", desc: "Share one cozy thought." },
            { title: "Quiet Presence", desc: "Send a calm message." },
            { title: "Sleepy Talk", desc: "Write softly about your day." },
            { title: "Dream Wish", desc: "Say what you want to dream." },
            { title: "Calm Sound", desc: "Share a relaxing sound." },
            { title: "Slow Breathing", desc: "Take slow breaths." },
            { title: "Cuddle Description", desc: "Describe how you'd cuddle." },
            { title: "Short Check-in", desc: "Say how you feel." },
            { title: "Dim Lights Moment", desc: "Relax and send a soft message." },
            { title: "Gentle Goodbye", desc: "Say a soft goodnight." },

            { title: "Sleep Message", desc: "Leave a message for them to read before sleep." },
            { title: "Morning Energy", desc: "Leave a message for their morning." },
            { title: "Rest Together", desc: "Send a calm message and disconnect peacefully." },
            { title: "Soft Ending", desc: "End the day with one loving sentence." }
        ]
    }
};

function getUniqueMission(moodKey) {
    const moodData = moodMissions[moodKey];
    if (!moodData) return null;
    const missionsArray = moodData.missions;
    const dailyIndex = getDailyMissionIndex(moodKey);
    return missionsArray[dailyIndex];
}

const introPage = document.getElementById("introPage");
const moodPage = document.getElementById("moodPage");
const moodEmojiSpan = document.getElementById("moodEmojiDisplay");
const moodNameSpan = document.getElementById("moodNameDisplay");
const missionTitleDiv = document.getElementById("missionTitle");
const missionDescDiv = document.getElementById("missionDesc");

function showMissionForMood(moodKey) {
    const moodData = moodMissions[moodKey];
    if (!moodData) return;
    const todayMission = getUniqueMission(moodKey);
    if (missionTitleDiv) missionTitleDiv.innerText = todayMission.title;
    if (missionDescDiv) missionDescDiv.innerText = todayMission.desc;
    if (moodEmojiSpan) moodEmojiSpan.innerText = moodData.emoji;
    if (moodNameSpan) moodNameSpan.innerText = moodData.name;
    currentMoodForGift = moodKey;
    
    const bonusContainer = document.getElementById("bonusGiftContainer");
    if (bonusContainer) bonusContainer.style.display = "block";
}

function buildMoodButtons() {
    const container = document.getElementById("dynamicMoodGrid");
    if (!container) return;
    container.innerHTML = "";
    for (let [key, data] of Object.entries(moodMissions)) {
        const btn = document.createElement("button");
        btn.className = "mood-btn";
        btn.innerHTML = `${data.emoji} ${data.name}`;
        btn.addEventListener("click", () => {
            playSound(clickSound);
            if (introPage) introPage.style.display = "none";
            if (moodPage) moodPage.style.display = "block";
            showMissionForMood(key);
        });
        container.appendChild(btn);
    }
}
buildMoodButtons();

// ==================== BONUS GIFT SYSTEM ====================
setTimeout(() => {
    const bonusBtn = document.getElementById("bonusGiftBtn");
    if (bonusBtn) {
        bonusBtn.addEventListener("click", () => {
            console.log("Bonus button clicked! Mood:", currentMoodForGift);
            if (currentMoodForGift === "sad") openSadGift();
            else if (currentMoodForGift === "happy") openHappyGift();
            else if (currentMoodForGift === "anxious") openAnxiousGift();
            else if (currentMoodForGift === "lonely") openLonelyGift();
            else if (currentMoodForGift === "loved") openLovedGift();
            else if (currentMoodForGift === "tired") openTiredGift();
            else {
                console.log("No mood selected!");
                alert("Please select a mood first!");
            }
        });
    } else {
        console.log("Bonus button not found!");
    }
}, 500);

// ==================== SAD GIFT ====================
function openSadGift() {
    const randomRecord = getRandomRecord();
    const modal = document.createElement("div");
    modal.className = "gift-modal";
    modal.innerHTML = `
        <div class="gift-content">
            <h2 style="color:#9b4b2c;">🎙️ A Voice Message for You</h2>
            <div class="sad-media">
                <audio controls style="width:100%; margin:20px 0;">
                    <source src="record-${randomRecord}.mp3" type="audio/mpeg">
                    Your browser doesn't support audio.
                </audio>
            </div>
            <p>Your partner left you this voice message 💕</p>
            <button class="closeGiftModal">Close</button>
        </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector(".closeGiftModal").onclick = () => modal.remove();
}

// ==================== HAPPY GIFT ====================
function openHappyGift() {
    console.log("Opening Happy Gift - Balloon Game");
    let score = 0;
    let timeLeft = 60;
    let gameActive = true;
    
    const modal = document.createElement("div");
    modal.className = "gift-modal";
    modal.innerHTML = `
        <div class="gift-content">
            <h2 style="color:#9b4b2c;">🎈 Pop the Balloons! 🎈</h2>
            <div class="timer-text" id="gameTimer">01:00</div>
            <div style="font-size:1.2rem;">Score: <span id="balloonScore" style="font-size:1.8rem; font-weight:bold; color:#cc6b4a;">0</span> / 30</div>
            <div id="balloonContainer" class="balloon-container"></div>
            <div id="gameResult"></div>
            <div id="screenshotDisplay" style="margin-top:20px; display:none; text-align:center; background:#fff0e5; padding:15px; border-radius:20px;">
                <p style="font-weight:bold; color:#9b4b2c; margin-bottom:10px;">🎉 Your Reward! 🎉</p>
                <img id="finalScreenshot" style="max-width:100%; border-radius:15px; border:3px solid #ffb08c;">
                <p id="screenshotLabel" style="margin-top:8px;"></p>
                <button id="closeRewardBtn" style="background:#ffb08c; border:none; padding:8px 20px; border-radius:40px; margin-top:10px; cursor:pointer;">Close</button>
            </div>
            <button class="closeGiftModal">Close Game</button>
        </div>
    `;
    document.body.appendChild(modal);
    
    const container = modal.querySelector("#balloonContainer");
    const scoreSpan = modal.querySelector("#balloonScore");
    const timerDisplay = modal.querySelector("#gameTimer");
    const resultDiv = modal.querySelector("#gameResult");
    const screenshotDisplay = modal.querySelector("#screenshotDisplay");
    const finalScreenshot = modal.querySelector("#finalScreenshot");
    const screenshotLabel = modal.querySelector("#screenshotLabel");
    
    let activeBalloons = [];
    
    function showFinalScreenshot(finalScore) {
        if (!screenshotDisplay) return;
        screenshotDisplay.style.display = "block";
        finalScreenshot.src = `screenshot-${finalScore}.jpeg`;
        screenshotLabel.innerHTML = `You popped ${finalScore} balloons! Memory #${finalScore}`;
        finalScreenshot.onerror = () => {
            finalScreenshot.src = "https://placekitten.com/300/200";
            screenshotLabel.innerHTML = `You popped ${finalScore} balloons! (Image not found)`;
        };
        const closeRewardBtn = document.getElementById("closeRewardBtn");
        if (closeRewardBtn) {
            closeRewardBtn.onclick = () => {
                screenshotDisplay.style.display = "none";
            };
        }
    }
    
    function endGame(isWin = false) {
        if (!gameActive) return;
        gameActive = false;
        clearInterval(timerInterval);
        clearInterval(balloonInterval);
        clearInterval(spawnObserver);
        activeBalloons.forEach(b => { if(b.parentNode) b.remove(); });
        
        if (isWin) {
            if (resultDiv) resultDiv.innerHTML = `<h3 style="color:green;">🎉 YOU WIN! 🎉<br>You popped all 30 balloons!</h3>`;
            showFinalScreenshot(30);
        } else if (score > 0) {
            if (resultDiv) resultDiv.innerHTML = `<h3 style="color:red;">⏰ Time's up! Score: ${score}/30 ⏰</h3>`;
            showFinalScreenshot(score);
        } else {
            if (resultDiv) resultDiv.innerHTML = `<h3 style="color:red;">⏰ Time's up! Score: 0/30 ⏰</h3>`;
        }
    }
    
    function createBalloon() {
        if (!gameActive || score >= 30) return;
        if (!container) return;
        
        const balloon = document.createElement("div");
        const size = 55 + Math.random() * 15;
        const left = Math.random() * (container.clientWidth - size - 20);
        balloon.style.cssText = `position:absolute; bottom:-80px; left:${left}px; width:${size}px; height:${size}px; cursor:pointer; z-index:10; background:radial-gradient(circle, #ff6b6b, #ff4757); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:${size * 0.6}px; box-shadow:0 5px 15px rgba(0,0,0,0.2);`;
        balloon.innerHTML = "🎈";
        const flySpeed = Math.max(1.2, 3 - (score / 25));
        
        balloon.onclick = () => {
            if (!gameActive) return;
            if (balloon.parentNode) {
                balloon.remove();
                score++;
                if (scoreSpan) scoreSpan.innerText = score;
                const index = activeBalloons.indexOf(balloon);
                if (index > -1) activeBalloons.splice(index, 1);
                if (score >= 30) endGame(true);
            }
        };
        
        container.appendChild(balloon);
        activeBalloons.push(balloon);
        
        let startTime = null;
        const startBottom = -80;
        const endTop = container.clientHeight + 100;
        
        function animate(now) {
            if (!balloon.parentNode) return;
            if (!startTime) startTime = now;
            const elapsed = (now - startTime) / 1000;
            const progress = Math.min(elapsed / flySpeed, 1);
            balloon.style.bottom = startBottom + (endTop - startBottom) * progress + "px";
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                if (balloon.parentNode) {
                    balloon.remove();
                    const idx = activeBalloons.indexOf(balloon);
                    if (idx > -1) activeBalloons.splice(idx, 1);
                }
            }
        }
        requestAnimationFrame(animate);
    }
    
    let balloonInterval;
    function updateSpawnRate() {
        if (balloonInterval) clearInterval(balloonInterval);
        let spawnDelay = Math.max(400, 900 - Math.floor(score * 15));
        balloonInterval = setInterval(() => {
            if (gameActive && score < 30) {
                createBalloon();
                if (score > 15 && Math.random() > 0.7) setTimeout(() => createBalloon(), 100);
            }
        }, spawnDelay);
    }
    
    updateSpawnRate();
    const spawnObserver = setInterval(updateSpawnRate, 2000);
    
    const timerInterval = setInterval(() => {
        if (!gameActive) return;
        timeLeft--;
        const sec = timeLeft % 60;
        const min = Math.floor(timeLeft / 60);
        if (timerDisplay) timerDisplay.innerText = `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
        if (timeLeft <= 0 && score < 30) endGame(false);
    }, 1000);
    
    const closeBtn = modal.querySelector(".closeGiftModal");
    if (closeBtn) {
        closeBtn.onclick = () => {
            clearInterval(timerInterval);
            clearInterval(balloonInterval);
            clearInterval(spawnObserver);
            activeBalloons.forEach(b => { if(b.parentNode) b.remove(); });
            modal.remove();
        };
    }
    
    for (let i = 0; i < 3; i++) {
        setTimeout(() => createBalloon(), i * 300);
    }
}

// ==================== ANXIOUS GIFT ====================
function openAnxiousGift() {
    const modal = document.createElement("div");
    modal.className = "gift-modal";
    modal.innerHTML = `<div class="gift-content"><h2 style="color:#9b4b2c;">🧘 Breathe Slowly 🧘</h2><div class="breathing-circle" id="breathCircle"><span id="breathText">🌬️</span></div><div id="breathInstruction">Inhale...</div><div id="breathCount">4</div><div id="breathCycle">Cycle 1 of 3</div><button class="closeGiftModal">Close</button></div>`;
    document.body.appendChild(modal);
    
    let cycle = 1, step = "inhale", timeLeft = 4;
    const circle = modal.querySelector("#breathCircle");
    const text = modal.querySelector("#breathText");
    const instruction = modal.querySelector("#breathInstruction");
    const countDisplay = modal.querySelector("#breathCount");
    const cycleDisplay = modal.querySelector("#breathCycle");
    
    function updateBreath() {
        if (step === "inhale") { 
            if(circle) circle.classList.add("breathing-animate"); 
            if(circle) circle.classList.remove("breathing-contract"); 
            if(text) text.innerHTML = "🌬️"; 
            if(instruction) instruction.innerText = "Breathe in..."; 
        } else if (step === "hold") { 
            if(text) text.innerHTML = "🌀"; 
            if(instruction) instruction.innerText = "Hold..."; 
        } else if (step === "exhale") { 
            if(circle) circle.classList.add("breathing-contract"); 
            if(circle) circle.classList.remove("breathing-animate"); 
            if(text) text.innerHTML = "🌊"; 
            if(instruction) instruction.innerText = "Breathe out..."; 
        }
    }
    
    const interval = setInterval(() => {
        timeLeft--;
        if(countDisplay) countDisplay.innerText = timeLeft;
        if (timeLeft === 0) {
            if (step === "inhale") { step = "hold"; timeLeft = 7; updateBreath(); }
            else if (step === "hold") { step = "exhale"; timeLeft = 8; updateBreath(); }
            else if (step === "exhale") { 
                cycle++; 
                if (cycle > 3) { 
                    clearInterval(interval); 
                    if(instruction) instruction.innerText = "✨ Complete! ✨"; 
                    if(countDisplay) countDisplay.innerText = "❤️"; 
                    if(text) text.innerHTML = "✨"; 
                    return; 
                } 
                step = "inhale"; 
                timeLeft = 4; 
                updateBreath(); 
                if(cycleDisplay) cycleDisplay.innerText = `Cycle ${cycle} of 3`; 
            }
        }
    }, 1000);
    
    updateBreath();
    const closeBtn = modal.querySelector(".closeGiftModal");
    if(closeBtn) closeBtn.onclick = () => { clearInterval(interval); modal.remove(); };
}

// ==================== LONELY GIFT - Message Board (Syncs across all devices) ====================
function openLonelyGift() {
    const modal = document.createElement("div");
    modal.className = "gift-modal";
    modal.innerHTML = `
        <div class="gift-content">
            <h2 style="color:#9b4b2c;">💌 Message Board for Your Love 💌</h2>
            <div style="margin-bottom:10px;">
                <p style="font-size:0.8rem; color:#9b4b2c;">💕 Messages from both of you appear here instantly 💕</p>
            </div>
            <div id="savedMessages" style="margin-bottom:15px; max-height:250px; overflow-y:auto; background:#fff0e5; padding:10px; border-radius:20px;">
                <p style="color:#9b4b2c; font-style:italic;">Loading messages...</p>
            </div>
            <textarea id="loveMessage" placeholder="Write a message to your partner... (anyone with the link can see it)" style="width:100%; padding:12px; border-radius:20px; border:2px solid #ffb08c; margin:10px 0; min-height:100px; font-family:inherit;"></textarea>
            <button id="sendMessageBtn" class="game-btn" style="background:#ffb08c; border:none; padding:10px 20px; border-radius:40px; font-weight:bold; cursor:pointer;">💌 Send Message</button>
            <button class="closeGiftModal" style="margin-top:15px;">Close</button>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Load messages from Firebase (syncs across all devices)
    function loadMessages() {
        const messagesDiv = modal.querySelector("#savedMessages");
        if (syncEnabled && syncRef) {
            syncRef.child("loveMessagesList").on("value", (snap) => {
                const messages = snap.val() || [];
                if (messages.length === 0) {
                    messagesDiv.innerHTML = '<p style="color:#9b4b2c; font-style:italic;">No messages yet. Send one to your partner! 💕</p>';
                } else {
                    // Show messages from newest to oldest
                    const reversedMessages = [...messages].reverse();
                    messagesDiv.innerHTML = reversedMessages.map((msg, idx) => 
                        `<div style="background:white; padding:10px; margin:8px 0; border-radius:15px; box-shadow:0 1px 3px rgba(0,0,0,0.1);">
                            <p style="font-size:0.85rem; color:#6b4a38; word-wrap:break-word;">💬 ${msg}</p>
                            <p style="font-size:0.6rem; color:#bc8868; margin-top:5px;">❤️ ${new Date().toLocaleString()}</p>
                        </div>`
                    ).join('');
                }
            });
        } else {
            const savedMessages = JSON.parse(localStorage.getItem("loveMessages")) || [];
            if (savedMessages.length === 0) {
                messagesDiv.innerHTML = '<p style="color:#9b4b2c; font-style:italic;">No messages yet. Send one to your partner! 💕</p>';
            } else {
                const reversedMessages = [...savedMessages].reverse();
                messagesDiv.innerHTML = reversedMessages.map(msg => 
                    `<div style="background:white; padding:10px; margin:8px 0; border-radius:15px;">
                        <p style="font-size:0.85rem; color:#6b4a38;">💬 ${msg}</p>
                    </div>`
                ).join('');
            }
        }
    }
    
    loadMessages();
    
    const sendBtn = modal.querySelector("#sendMessageBtn");
    if(sendBtn) sendBtn.onclick = () => { 
        const msg = modal.querySelector("#loveMessage").value; 
        if (msg && msg.trim() !== "") { 
            if (syncEnabled && syncRef) {
                syncRef.child("loveMessagesList").transaction((current) => {
                    const messages = current || [];
                    messages.push(msg);
                    return messages;
                });
            } else {
                const savedMessages = JSON.parse(localStorage.getItem("loveMessages")) || [];
                savedMessages.push(msg);
                localStorage.setItem("loveMessages", JSON.stringify(savedMessages));
            }
            playSound(clickSound);
            alert(`💕 Message sent! It will appear for your partner when they open the website. 💕`); 
            modal.querySelector("#loveMessage").value = "";
            loadMessages();
        } else {
            alert("Please write a message first!");
        }
    };
    
    const closeBtn = modal.querySelector(".closeGiftModal");
    if(closeBtn) closeBtn.onclick = () => modal.remove();
}

// ==================== LOVED GIFT - Daily Sweet Phrases (50+ phrases) ====================
const sweetPhrases = [
    "you proved to me how much of a sappy romantic i am",
    "Every day with you feels like one step closer to forever",
    "You make my heart smile in ways words can't describe ",
    "I fall in love with you a little more every single day ",
    "You are the best thing that has ever happened to me ",
    "My world is brighter because you're in it ",
    "You are my happy place ",
    "You are my favorite notification and call",
    "I didn't know what love was until I met you ",
    "You are the reason I believe in soulmates ",
    "My heart is yours, today and always ",
    "You make ordinary moments feel magical ",
    "Being loved by you is my greatest treasure ",
    "You are my today and all of my tomorrows ",
    "Every love song makes sense when I think of you ",
    "I love you more than all the stars in the sky ",
    "Your love is the best gift I've ever received ",
    "You are my home, no matter where we are ",
    "Loving you is my favorite thing to do ",
    "My love for you grows stronger with every heartbeat ",
    "Every moment with you is a moment I cherish ",
    "I am so grateful for your love every single day ",
    "i thank the universe for bringing you into my life and making me the luckiest person alive ",
    "I love you to the moon and back ",
    "You are the sweetest dream I never want to wake up from ",
    "I am endlessly in love with you ♾️",
    "Every day im grateful to the consequances that led us to each others",
    "You are my forever and always",
    "You make everything better just by being you ",
    "You are the best part of every day ",
    "I love you more than words can ever express ",
    "You are my one and only ",
    "Your love is my greatest blessing ",
    "I would find you in every lifetime ",
    "You are my favorite thought during the day and my sweetest dream at night ",
];

function getDailyLovedPhrase() {
    const today = new Date().toDateString();
    const storedDate = localStorage.getItem("lovedPhraseDate");
    let phraseIndex = parseInt(localStorage.getItem("lovedPhraseIndex")) || 0;
    
    if (storedDate !== today) {
        phraseIndex = (phraseIndex + 1) % sweetPhrases.length;
        localStorage.setItem("lovedPhraseIndex", phraseIndex);
        localStorage.setItem("lovedPhraseDate", today);
        // Broadcast to partner
        broadcastToPartner({ phraseIndex: phraseIndex, date: today }, "lovedPhraseSync");
    }
    return sweetPhrases[phraseIndex];
}

// Listen for loved phrase sync
listenToPartner("lovedPhraseSync", (data) => {
    if (data && data.phraseIndex !== undefined && data.date) {
        localStorage.setItem("lovedPhraseIndex", data.phraseIndex);
        localStorage.setItem("lovedPhraseDate", data.date);
        console.log("🔄 Synced loved phrase from partner");
    }
});

function openLovedGift() {
    // Get today's sweet phrase
    const todayPhrase = getDailyLovedPhrase();
    
    // Create falling hearts and kisses from TOP to BOTTOM
    for (let i = 0; i < 80; i++) {
        setTimeout(() => {
            const isHeart = Math.random() > 0.4;
            const element = document.createElement("div");
            element.className = isHeart ? "falling-heart" : "falling-kiss";
            element.innerHTML = isHeart ? "❤️" : "😙";
            element.style.cssText = `position:fixed; top:-50px; left:${Math.random() * 95}%; font-size:${25 + Math.random() * 45}px; animation:fallDown ${2 + Math.random() * 3}s ease-in forwards; animation-delay:${Math.random() * 0.5}s; z-index:20001; pointer-events:none;`;
            document.body.appendChild(element);
            setTimeout(() => element.remove(), 5000);
        }, i * 60);
    }
    
    // Special love message popup with daily phrase
    const msgDiv = document.createElement("div");
    msgDiv.className = "love-message-popup";
    msgDiv.innerHTML = `
        <h2 style="color: #9b4b2c; font-size: 1.5rem; margin: 10px 0;">no matter how much i express it will never be enough to describe how much i love you </h2>
        <p style="color: #6b4a38; font-size: 1.2rem; margin: 15px 0; font-weight: bold;">"${todayPhrase}"</p>
        <div style="font-size: 1.5rem; margin: 10px 0;"></div>
        <button onclick="this.parentElement.remove()" style="background:#ffb08c; border:none; padding:10px 25px; border-radius:40px; margin-top:15px; cursor:pointer; font-size:1rem;">Close</button>
    `;
    document.body.appendChild(msgDiv);
    setTimeout(() => msgDiv.remove(), 8000);
}
// ==================== TIRED GIFT - Random Spotify QR Code ====================
function openTiredGift() {
    const randomQR = getRandomQRCode();
    const modal = document.createElement("div");
    modal.className = "gift-modal";
    modal.innerHTML = `
        <div class="gift-content">
            <h2 style="color:#9b4b2c;">🌙 Time to Rest</h2>
            <div class="qr-code">
                <img src="spotify-${randomQR}.png" alt="QR Code" style="max-width:200px; margin:15px auto; border-radius:20px;" onerror="this.src='https://placekitten.com/150/150'">
            </div>
            <p>Scan this QR code for a relaxing song from your partner! 🎵</p>
            <p style="font-size:0.8rem; color:#6b4a38;">Spotify QR Code #${randomQR}</p>
            <button class="closeGiftModal">Close</button>
        </div>
    `;
    document.body.appendChild(modal);
    const closeBtn = modal.querySelector(".closeGiftModal");
    if(closeBtn) closeBtn.onclick = () => modal.remove();
}

// ==================== INTRO STORY ====================
const storyBubble = document.getElementById("storyBubble");
const moodButtonsDiv = document.getElementById("moodButtonsContainer");
const skipBtn = document.getElementById("skipIntroBtn");

let introTexts = [ 
    "hello, my name is noufnouf , but you can call me noufy",
    "this is my lover Luly",
    "we love each other a lot",
    "but we are a long distance couple and that sucks :(",
    "sometime noufy doesnt know how luly feels",
    "and other times luly doesnt know how to react to noufy",
    "but most of time we just miss each other a lot and want cuddles",
    "hopefully this website can help a little",
    "can you tell me what mood you are in right now ?"
];

let introIndex = 0;

function updateStory() {
    if (!storyBubble) return;
    storyBubble.innerHTML = `💬 ${introTexts[introIndex]} 💬`;
    if (introTexts[introIndex] && introTexts[introIndex].toLowerCase().includes("luly")) {
        const lulyCard = document.getElementById("lulyCard");
        if (lulyCard) { 
            lulyCard.classList.remove("hidden-character"); 
            lulyCard.classList.add("visible-character"); 
            playSound(choose); 
        }
    }
    if (moodButtonsDiv) {
        if (introIndex === introTexts.length - 1) moodButtonsDiv.style.display = "block";
        else moodButtonsDiv.style.display = "none";
    }
}

if (storyBubble) {
    storyBubble.addEventListener("click", () => {
        playSound(clickSound);
        if (introIndex < introTexts.length - 1) { 
            introIndex++; 
            updateStory(); 
        } else if (moodButtonsDiv) {
            moodButtonsDiv.style.display = "block";
        }
    });
}

if (skipBtn) {
    skipBtn.addEventListener("click", () => {
        playSound(clickSound);
        introIndex = introTexts.length - 1;
        updateStory();
        if (moodButtonsDiv) moodButtonsDiv.style.display = "block";
    });
}

updateStory();

const backHomeBtn = document.getElementById("backHomeBtn");
if (backHomeBtn) {
    backHomeBtn.addEventListener("click", () => {
        playSound(clickSound);
        if (moodPage) moodPage.style.display = "none";
        if (introPage) introPage.style.display = "block";
    });
}

// ==================== WHITEBOARD WITH SMOOTH DRAWING & PERSISTENT STORAGE ====================
function renderWhiteboard() {
    if (!gameContainer) return;
    gameContainer.innerHTML = `
        <canvas id="syncCanvas" width="500" height="350" style="width:100%; border-radius:20px; background:#fff7f0; border:2px solid #ffcfb0; cursor:crosshair; touch-action:none;"></canvas>
        <div class="whiteboard-tools" style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; justify-content:center;">
            <button class="color-btn" data-color="#cc5a3a" style="background:#cc5a3a; width:38px; height:38px; border-radius:50%; border:2px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.2); cursor:pointer;" title="Red"></button>
            <button class="color-btn" data-color="#3b7a5e" style="background:#3b7a5e; width:38px; height:38px; border-radius:50%; border:2px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.2); cursor:pointer;" title="Green"></button>
            <button class="color-btn" data-color="#b56576" style="background:#b56576; width:38px; height:38px; border-radius:50%; border:2px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.2); cursor:pointer;" title="Pink"></button>
            <button class="color-btn" data-color="#e9b35f" style="background:#e9b35f; width:38px; height:38px; border-radius:50%; border:2px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.2); cursor:pointer;" title="Yellow"></button>
            <button class="color-btn" data-color="#4a6fa5" style="background:#4a6fa5; width:38px; height:38px; border-radius:50%; border:2px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.2); cursor:pointer;" title="Blue"></button>
            <button class="color-btn" data-color="#c40c0c" style="background:#c40c0c; width:38px; height:38px; border-radius:50%; border:2px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.2); cursor:pointer;" title="Dark Red"></button>
            <button class="color-btn" data-color="#000000" style="background:#000000; width:38px; height:38px; border-radius:50%; border:2px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.2); cursor:pointer;" title="Black"></button>
            <button class="color-btn" data-color="#6b3f2a" style="background:#6b3f2a; width:38px; height:38px; border-radius:50%; border:2px solid white; box-shadow:0 2px 5px rgba(0,0,0,0.2); cursor:pointer;" title="Brown"></button>
            <button id="clearBtnW" style="background:#ffd9c4; border:none; padding:8px 16px; border-radius:30px; cursor:pointer; font-weight:bold;">🧽 Clear All</button>
        </div>
        <p style="font-size:0.7rem; text-align:center; margin-top:8px; color:#bc8868;">✨ Draw together! Drawings save automatically and stay forever ✨</p>
    `;
    
    const canvas = document.getElementById("syncCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = 500; 
    canvas.height = 350;
    
    // Set up drawing styles
    ctx.strokeStyle = "#6b3f2a";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    let drawing = false;
    let lastX = 0, lastY = 0;
    let currentColor = "#6b3f2a";
    let strokePoints = []; // Store strokes for smooth sync
    
    // Load saved drawing from Firebase or localStorage
    function loadSavedDrawing() {
        if (syncEnabled && syncRef) {
            syncRef.child("whiteboardDrawing").once("value", (snap) => {
                const drawingData = snap.val();
                if (drawingData && drawingData !== "clear" && drawingData !== "") {
                    const img = new Image();
                    img.onload = () => {
                        ctx.clearRect(0, 0, canvas.width, canvas.height);
                        ctx.drawImage(img, 0, 0);
                    };
                    img.src = drawingData;
                } else {
                    ctx.fillStyle = "#fff7f0";
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
            });
        } else {
            const savedDrawing = localStorage.getItem("whiteboardDrawing");
            if (savedDrawing && savedDrawing !== "clear") {
                const img = new Image();
                img.onload = () => {
                    ctx.drawImage(img, 0, 0);
                };
                img.src = savedDrawing;
            } else {
                ctx.fillStyle = "#fff7f0";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
        }
    }
    
    // Save drawing (debounced to avoid too many saves)
    let saveTimeout;
    function saveDrawing() {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            const drawingData = canvas.toDataURL();
            if (syncEnabled && syncRef) {
                syncRef.child("whiteboardDrawing").set(drawingData);
            }
            localStorage.setItem("whiteboardDrawing", drawingData);
        }, 300); // Save 0.3 seconds after drawing stops
    }
    
    // Smooth drawing function
    function drawSmooth(x, y, lx, ly) {
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(x, y);
        ctx.stroke();
    }
    
    function getCoords(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        let cx, cy;
        if (e.touches) { 
            cx = e.touches[0].clientX; 
            cy = e.touches[0].clientY; 
            e.preventDefault();
        } else { 
            cx = e.clientX; 
            cy = e.clientY; 
        }
        return { 
            x: Math.max(0, Math.min(canvas.width, (cx - rect.left) * scaleX)), 
            y: Math.max(0, Math.min(canvas.height, (cy - rect.top) * scaleY))
        };
    }
    
    function startDraw(e) {
        drawing = true;
        const coords = getCoords(e);
        lastX = coords.x;
        lastY = coords.y;
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(lastX + 0.5, lastY + 0.5);
        ctx.stroke();
        e.preventDefault();
    }
    
    function drawMove(e) {
        if (!drawing) return;
        e.preventDefault();
        
        const coords = getCoords(e);
        const currentX = coords.x;
        const currentY = coords.y;
        
        // Draw the line
        drawSmooth(currentX, currentY, lastX, lastY);
        
        // Broadcast to partner (throttled for performance)
        if (syncEnabled && syncRef && (!window.lastStrokeTime || Date.now() - window.lastStrokeTime > 30)) {
            syncRef.child("whiteboardStroke").set({
                x: currentX, y: currentY,
                lx: lastX, ly: lastY,
                color: currentColor
            });
            window.lastStrokeTime = Date.now();
        }
        
        lastX = currentX;
        lastY = currentY;
        
        // Schedule save
        saveDrawing();
    }
    
    function endDraw() { 
        drawing = false; 
        saveDrawing();
    }
    
    // Mouse events
    canvas.addEventListener("mousedown", startDraw);
    canvas.addEventListener("mousemove", drawMove);
    canvas.addEventListener("mouseup", endDraw);
    canvas.addEventListener("mouseleave", endDraw);
    
    // Touch events for mobile
    canvas.addEventListener("touchstart", startDraw);
    canvas.addEventListener("touchmove", drawMove);
    canvas.addEventListener("touchend", endDraw);
    
    // Color picker buttons
    document.querySelectorAll(".color-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            currentColor = btn.dataset.color;
            ctx.strokeStyle = currentColor;
        });
    });
    
    // Clear button - ERASES EVERYTHING PERMANENTLY
    const clearBtn = document.getElementById("clearBtnW");
    if (clearBtn) {
        clearBtn.onclick = () => {
            if (confirm("⚠️ Are you sure? you want to delete this art ⚠️")) {
                ctx.fillStyle = "#fff7f0";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                saveDrawing();
                if (syncEnabled && syncRef) {
                    syncRef.child("whiteboardDrawing").set("clear");
                    syncRef.child("whiteboardStroke").set("clear");
                }
                playSound(clickSound);
            }
        };
    }
    
    // Listen for real-time strokes from partner
    if (syncEnabled && syncRef) {
        syncRef.child("whiteboardStroke").on("value", (snap) => {
            const stroke = snap.val();
            if (stroke && stroke !== "clear" && stroke.x && stroke.y) {
                const prevColor = ctx.strokeStyle;
                ctx.strokeStyle = stroke.color || "#6b3f2a";
                drawSmooth(stroke.x, stroke.y, stroke.lx, stroke.ly);
                ctx.strokeStyle = prevColor;
                saveDrawing();
            }
        });
    }
    
    // Load the saved drawing when page loads
    loadSavedDrawing();
}

// ==================== PUZZLE GAME ====================
let puzzleTiles = [1,2,3,4,5,6,7,8,9];
function renderPuzzle() {
    if (!gameContainer) return;
    gameContainer.innerHTML = `<div class="puzzle-grid" id="puzzleGrid"></div><button class="reset-game" id="shuffleSync">🔄 Shuffle</button>`;
    
    function updateGrid() {
        const grid = document.getElementById("puzzleGrid");
        if (!grid) return;
        grid.innerHTML = "";
        for (let i = 0; i < 9; i++) {
            const val = puzzleTiles[i];
            const tile = document.createElement("div");
            tile.className = "puzzle-tile" + (val === 9 ? " empty" : "");
            tile.innerText = val === 9 ? "⬜" : val;
            tile.onclick = () => tryMove(i);
            grid.appendChild(tile);
        }
        if (checkWin()) setTimeout(() => alert("🎉 Puzzle solved! 🎉"), 100);
    }
    
    function tryMove(idx) {
        const emptyIdx = puzzleTiles.indexOf(9);
        const rowC = Math.floor(idx / 3), colC = idx % 3;
        const rowE = Math.floor(emptyIdx / 3), colE = emptyIdx % 3;
        if (Math.abs(rowC - rowE) + Math.abs(colC - colE) === 1) {
            [puzzleTiles[idx], puzzleTiles[emptyIdx]] = [puzzleTiles[emptyIdx], puzzleTiles[idx]];
            updateGrid();
            broadcastToPartner(puzzleTiles, "puzzleSync");
        }
    }
    
    function checkWin() {
        for (let i = 0; i < 8; i++) if (puzzleTiles[i] !== i + 1) return false;
        return puzzleTiles[8] === 9;
    }
    
    const shuffleBtn = document.getElementById("shuffleSync");
    if (shuffleBtn) {
        shuffleBtn.onclick = () => {
            for (let i = 0; i < 30; i++) { 
                let a = Math.floor(Math.random() * 9), b = Math.floor(Math.random() * 9); 
                [puzzleTiles[a], puzzleTiles[b]] = [puzzleTiles[b], puzzleTiles[a]]; 
            }
            updateGrid();
            broadcastToPartner(puzzleTiles, "puzzleSync");
        };
    }
    
    listenToPartner("puzzleSync", (data) => { if (Array.isArray(data)) { puzzleTiles = data; updateGrid(); } });
    updateGrid();
}

// ==================== WOULD YOU RATHER ====================
const wyrQuestions = [
    "Would you rather have a cozy indoor date or outdoor adventure?",
    "Would you rather give up sweets or memes for a month?",
    "Would you rather live 5 minutes closer or get 5 extra hugs per day?",
    "Would you rather travel to the past or future together?",
    "Would you rather cook together or order takeout?",
    "Would you rather have telepathy or teleportation to see each other?",
    "Would you rather sing karaoke or dance together on video call?",
    "Would you rather call every night or text all day?",
    "Would you rather watch a movie together or play a game together?",
    "Would you rather fall asleep on call or wake up together on call?",
    "Would you rather send voice notes or send long texts?",
    "Would you rather relive your first conversation or skip to your first meeting?",
    "Would you rather hug for 1 minute or hold hands for 1 hour?",
    "Would you rather have a surprise visit or plan the perfect meeting?",
    "Would you rather cook together or order food and chill?",
    "Would you rather go on a beach date or a cozy rainy date?",
    "Would you rather take cute selfies or record silly videos together?",
    "Would you rather be the clingy one or the calm one?",
    "Would you rather get a long love letter or a deep voice message?",
    "Would you rather know everything about their past or discover things slowly?",
    "Would you rather have the same hobbies or teach each other new ones?",
    "Would you rather talk all night or sit in comfortable silence together?",
    "Would you rather travel the world together or build a cozy home together?",
    "Would you rather laugh a lot or have deep emotional talks?",
    "Would you rather be with them in a crowd or alone somewhere quiet?",
    "Would you rather replay your favorite memory or create a new one?",
    "Would you rather meet sooner but messy or later but perfect?"
];
function renderWouldRather() {
    if (!gameContainer) return;
    gameContainer.innerHTML = `<div class="question-box" id="wyrQ">${wyrQuestions[0]}</div><button class="game-btn" id="wyrNew">✨ New Question ✨</button>`;
    
    listenToPartner("wouldRather", (q) => { 
        const wyrQ = document.getElementById("wyrQ");
        if (q && wyrQ) wyrQ.innerText = q; 
    });
    
    const newBtn = document.getElementById("wyrNew");
    if (newBtn) {
        newBtn.onclick = () => { 
            const q = wyrQuestions[Math.floor(Math.random() * wyrQuestions.length)]; 
            const wyrQ = document.getElementById("wyrQ");
            if (wyrQ) wyrQ.innerText = q;
            broadcastToPartner(q, "wouldRather"); 
        };
    }
}

// ==================== TIC TAC TOE ====================
let tttBoard = ["", "", "", "", "", "", "", "", ""], tttTurn = "X";

function renderTicTacToe() {
    if (!gameContainer) return;
    gameContainer.innerHTML = `<div class="ttt-grid" id="tttGrid"></div><div class="ttt-status" id="tttStatus">Turn: X</div><button class="game-btn" id="resetTtt">🔄 Reset Game</button>`;
    
    function updateBoard() {
        const grid = document.getElementById("tttGrid");
        if (!grid) return;
        grid.innerHTML = "";
        for (let i = 0; i < 9; i++) { 
            const cell = document.createElement("div"); 
            cell.className = "ttt-cell"; 
            cell.innerText = tttBoard[i]; 
            cell.onclick = () => makeMove(i); 
            grid.appendChild(cell); 
        }
        const status = document.getElementById("tttStatus");
        if (status) status.innerText = `Turn: ${tttTurn}`;
    }
    
    function makeMove(idx) {
        if (tttBoard[idx] !== "") return;
        tttBoard[idx] = tttTurn;
        let winner = checkWinT();
        if (winner) { 
            alert(winner === "tie" ? "It's a tie! 🤝" : `🎉 ${winner} wins! 🎉`); 
            resetGame(); 
        } else { 
            tttTurn = tttTurn === "X" ? "O" : "X"; 
            broadcastToPartner({ board: tttBoard, turn: tttTurn }, "tttSync"); 
            updateBoard(); 
        }
    }
    
    function checkWinT() {
        const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (let l of lines) { 
            const a = tttBoard[l[0]], b = tttBoard[l[1]], c = tttBoard[l[2]]; 
            if (a && a === b && b === c) return a; 
        }
        if (tttBoard.every(v => v !== "")) return "tie";
        return null;
    }
    
    function resetGame() { 
        tttBoard = ["", "", "", "", "", "", "", "", ""]; 
        tttTurn = "X"; 
        broadcastToPartner({ board: tttBoard, turn: tttTurn }, "tttSync"); 
        updateBoard(); 
    }
    
    listenToPartner("tttSync", (data) => { 
        if (data && data.board) { 
            tttBoard = data.board; 
            tttTurn = data.turn; 
            updateBoard(); 
        } 
    });
    
    const resetBtn = document.getElementById("resetTtt");
    if (resetBtn) resetBtn.onclick = () => resetGame();
    updateBoard();
}

// ==================== MEMORY MATCH ====================
const memoryIcons = ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼"];
let memoryCards = [], memoryMatched = [], memoryLock = false;

function renderMemoryMatch() {
    if (!gameContainer) return;
    memoryCards = [...memoryIcons, ...memoryIcons];
    for (let i = memoryCards.length - 1; i > 0; i--) { 
        const j = Math.floor(Math.random() * (i + 1)); 
        [memoryCards[i], memoryCards[j]] = [memoryCards[j], memoryCards[i]]; 
    }
    memoryMatched = []; 
    memoryLock = false;
    gameContainer.innerHTML = `<div class="memory-grid" id="memoryGrid"></div><button class="game-btn" id="resetMem">🔄 New Game</button>`;
    
    let selectedIdx = null, openCards = [];
    
    function updateGrid() {
        const grid = document.getElementById("memoryGrid");
        if (!grid) return;
        grid.innerHTML = "";
        for (let i = 0; i < memoryCards.length; i++) {
            const card = document.createElement("div");
            card.className = "memory-card" + (memoryMatched.includes(i) ? " matched" : "");
            card.innerText = (openCards.includes(i) || memoryMatched.includes(i) || selectedIdx === i) ? memoryCards[i] : "?";
            card.onclick = () => handleClick(i);
            grid.appendChild(card);
        }
    }
    
    function handleClick(i) {
        if (memoryLock || memoryMatched.includes(i) || selectedIdx === i || openCards.includes(i)) return;
        if (selectedIdx === null) { 
            selectedIdx = i; 
            updateGrid(); 
        } else {
            const a = memoryCards[selectedIdx], b = memoryCards[i];
            if (a === b && selectedIdx !== i) {
                memoryMatched.push(selectedIdx, i);
                broadcastToPartner(memoryMatched, "memoryMatched");
                selectedIdx = null;
                updateGrid();
                if (memoryMatched.length === memoryCards.length) setTimeout(() => alert("🎉 Memory complete! 🎉"), 100);
            } else {
                memoryLock = true;
                openCards = [selectedIdx, i];
                updateGrid();
                setTimeout(() => { 
                    selectedIdx = null; 
                    openCards = []; 
                    memoryLock = false; 
                    updateGrid(); 
                }, 700);
            }
        }
    }
    
    listenToPartner("memoryMatched", (data) => { 
        if (Array.isArray(data)) { 
            memoryMatched = data; 
            updateGrid(); 
        } 
    });
    
    const resetBtn = document.getElementById("resetMem");
    if (resetBtn) resetBtn.onclick = () => { 
        renderMemoryMatch(); 
        broadcastToPartner([], "memoryMatched"); 
    };
    updateGrid();
}

// Start the whiteboard
renderWhiteboard(); 

// ==================== CALM SPACE - AFTER A FIGHT (COMPLETE) ====================
let calmSpaceTimeout;
let completedActivities = JSON.parse(localStorage.getItem("completedCalmActivities")) || [];

// Add Calm Space button to mood grid
function addCalmSpaceButton() {
    const moodGrid = document.getElementById("dynamicMoodGrid");
    if (moodGrid && !document.getElementById("calmSpaceBtn")) {
        const calmBtn = document.createElement("button");
        calmBtn.id = "calmSpaceBtn";
        calmBtn.className = "mood-btn";
        calmBtn.innerHTML = "🌙 After a Fight";
        calmBtn.style.background = "#4A4550";
        calmBtn.style.color = "#E8DFD8";
        calmBtn.addEventListener("click", () => {
            playSound(clickSound);
            if (introPage) introPage.style.display = "none";
            if (moodPage) moodPage.style.display = "none";
            const calmPage = document.getElementById("calmSpacePage");
            if (calmPage) {
                calmPage.style.display = "block";
                resetCalmSpace();
            }
        });
        moodGrid.appendChild(calmBtn);
    }
}

// Reset calm space
function resetCalmSpace() {
    const msg1 = document.getElementById("calmMessage1");
    const msg2 = document.getElementById("calmMessage2");
    const invitation = document.getElementById("calmInvitation");
    const actions = document.getElementById("calmActions");
    const noteArea = document.getElementById("calmNoteArea");
    const moreOptions = document.getElementById("calmMoreOptions");
    const extraActivities = document.getElementById("calmExtraActivities");
    
    if (msg1) msg1.style.opacity = "1";
    if (msg2) msg2.style.opacity = "0";
    if (invitation) invitation.style.opacity = "0";
    if (actions) actions.style.display = "none";
    if (noteArea) noteArea.style.display = "none";
    if (moreOptions) moreOptions.style.display = "block";
    if (extraActivities) extraActivities.style.display = "none";
    
    if (calmSpaceTimeout) clearTimeout(calmSpaceTimeout);
    
    setTimeout(() => {
        if (msg2) msg2.style.opacity = "1";
    }, 2000);
    
    calmSpaceTimeout = setTimeout(() => {
        if (invitation) invitation.style.opacity = "1";
    }, 5000);
    
    setTimeout(() => {
        loadCalmNotes();
        updateActivityButtons();
    }, 1000);
}

// Update activity buttons with checkmarks
function updateActivityButtons() {
    document.querySelectorAll(".calm-activity").forEach(btn => {
        const activity = btn.getAttribute("data-activity");
        // Remove existing checkmark
        let text = btn.innerHTML.replace(/✓ /g, "").replace(/ ✓/g, "");
        if (completedActivities.includes(activity)) {
            btn.innerHTML = `✓ ${text}`;
            btn.style.opacity = "0.6";
            btn.style.textDecoration = "line-through";
        } else {
            btn.innerHTML = text;
            btn.style.opacity = "1";
            btn.style.textDecoration = "none";
        }
    });
}

// Save completed activity
function saveCompletedActivity(activity) {
    if (!completedActivities.includes(activity)) {
        completedActivities.push(activity);
        localStorage.setItem("completedCalmActivities", JSON.stringify(completedActivities));
    }
    updateActivityButtons();
}

// Load notes from partner
function loadCalmNotes() {
    const notesContainer = document.querySelector(".received-notes-container");
    const receivedNotesDiv = document.getElementById("calmReceivedNotes");
    
    if (!notesContainer) return;
    
    if (syncEnabled && syncRef) {
        syncRef.child("calmNotes").on("value", (snap) => {
            const notes = snap.val() || [];
            if (notes.length > 0) {
                receivedNotesDiv.style.display = "block";
                notesContainer.innerHTML = notes.slice().reverse().map((note) => `
                    <div class="received-note">
                        🌙 ${escapeHtml(note.text)}
                        <small>${new Date(note.time).toLocaleString()}</small>
                    </div>
                `).join('');
            } else {
                receivedNotesDiv.style.display = "none";
            }
        });
    } else {
        const notes = JSON.parse(localStorage.getItem("calmNotes")) || [];
        if (notes.length > 0) {
            receivedNotesDiv.style.display = "block";
            notesContainer.innerHTML = notes.slice().reverse().map((note) => `
                <div class="received-note">
                    🌙 ${escapeHtml(note.text)}
                    <small>${new Date(note.time).toLocaleString()}</small>
                </div>
            `).join('');
        } else {
            receivedNotesDiv.style.display = "none";
        }
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function sendCalmNote(noteText) {
    if (!noteText || noteText.trim() === "") return;
    
    const note = {
        text: noteText.trim(),
        time: Date.now()
    };
    
    if (syncEnabled && syncRef) {
        syncRef.child("calmNotes").transaction((current) => {
            const notes = current || [];
            notes.push(note);
            if (notes.length > 20) notes.shift();
            return notes;
        });
    } else {
        const notes = JSON.parse(localStorage.getItem("calmNotes")) || [];
        notes.push(note);
        if (notes.length > 20) notes.shift();
        localStorage.setItem("calmNotes", JSON.stringify(notes));
    }
    
    showCalmFeedback("🌙 left. that's all.");
}

function showCalmFeedback(message) {
    const feedback = document.createElement("div");
    feedback.className = "calm-feedback";
    feedback.textContent = message;
    document.body.appendChild(feedback);
    setTimeout(() => feedback.remove(), 2000);
}

// Send virtual hug
function sendVirtualHug() {
    showCalmFeedback("🤗 hug sent. no reply needed.");
    broadcastToPartner({ type: "calmHug", time: Date.now() }, "calmHug");
}

// Breathing exercise
function startBreathing() {
    const breathDiv = document.createElement("div");
    breathDiv.className = "gift-modal";
    breathDiv.innerHTML = `
        <div class="gift-content" style="background:#3A3740;">
            <h2 style="color:#E8DFD8;">🧘 just breathe</h2>
            <div id="breathCircle" style="width:100px; height:100px; border-radius:50%; background:rgba(232,223,216,0.1); margin:30px auto; display:flex; align-items:center; justify-content:center; transition:all 0.3s;">
                <span id="breathText" style="font-size:1.2rem; color:#E8DFD8;">🌬️</span>
            </div>
            <div id="breathInstruction" style="color:#C8BFB0;">inhale...</div>
            <div id="breathCount" style="font-size:2rem; color:#E8DFD8;">4</div>
            <button id="closeBreathBtn" style="background:#5A4F55; border:none; padding:8px 20px; border-radius:40px; margin-top:15px; cursor:pointer; color:#E8DFD8;">close</button>
        </div>
    `;
    document.body.appendChild(breathDiv);
    
    let step = "inhale", timeLeft = 4;
    const circle = breathDiv.querySelector("#breathCircle");
    const text = breathDiv.querySelector("#breathText");
    const instruction = breathDiv.querySelector("#breathInstruction");
    const countDisplay = breathDiv.querySelector("#breathCount");
    
    const interval = setInterval(() => {
        timeLeft--;
        countDisplay.innerText = timeLeft;
        if (timeLeft === 0) {
            if (step === "inhale") { step = "hold"; timeLeft = 7; text.innerHTML = "🌀"; instruction.innerText = "hold..."; }
            else if (step === "hold") { step = "exhale"; timeLeft = 8; circle.style.transform = "scale(0.8)"; text.innerHTML = "🌊"; instruction.innerText = "breathe out..."; }
            else if (step === "exhale") { step = "inhale"; timeLeft = 4; circle.style.transform = "scale(1)"; text.innerHTML = "🌬️"; instruction.innerText = "inhale..."; }
        }
    }, 1000);
    
    breathDiv.querySelector("#closeBreathBtn").onclick = () => {
        clearInterval(interval);
        breathDiv.remove();
        playSound(clickSound);
    };
}

// Journal prompt
function showJournalPrompt() {
    const prompts = [
        "what's one small thing that felt okay today?",
        "what can you let go of right now?",
        "what does rest look like for you today?",
        "name one thing you can hear right now",
        "what's a color that feels safe to you?",
        "what's something you're looking forward to?",
        "what would feel comforting right now?",
        "what's a tiny moment of peace you had recently?",
        "what's something you don't need to figure out today?"
    ];
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    
    const promptDiv = document.createElement("div");
    promptDiv.className = "gift-modal";
    promptDiv.innerHTML = `
        <div class="gift-content" style="background:#3A3740;">
            <h2 style="color:#E8DFD8;">📔 just a thought</h2>
            <p style="color:#C8BFB0; margin:20px 0; font-style:italic;">${randomPrompt}</p>
            <textarea id="journalResponse" style="width:100%; background:#4A4550; border:1px solid #5A4F55; border-radius:20px; padding:12px; color:#E8DFD8; margin:10px 0; font-family:inherit;" rows="3" placeholder="anything... or nothing..."></textarea>
            <button id="saveJournalBtn" style="background:#5A4F55; border:none; padding:8px 20px; border-radius:40px; margin:5px; cursor:pointer; color:#E8DFD8;">keep</button>
            <button id="closeJournalBtn" style="background:none; border:none; padding:8px 20px; margin:5px; cursor:pointer; color:#C8BFB0;">skip</button>
        </div>
    `;
    document.body.appendChild(promptDiv);
    
    promptDiv.querySelector("#saveJournalBtn").onclick = () => {
        const response = promptDiv.querySelector("#journalResponse").value;
        if (response.trim()) {
            localStorage.setItem(`journal_${Date.now()}`, response);
            showCalmFeedback("📔 kept. just for you.");
        }
        promptDiv.remove();
        playSound(clickSound);
    };
    promptDiv.querySelector("#closeJournalBtn").onclick = () => {
        promptDiv.remove();
        playSound(clickSound);
    };
}

// Do activity with checkmark
function doActivity(activity) {
    const messages = {
        listen: "🌧️ you listened to the rain. that was gentle.",
        stretch: "🧘 you stretched. your body thanks you.",
        water: "💧 you drank water. small things matter.",
        window: "🪟 you looked outside. the world is still there."
    };
    
    saveCompletedActivity(activity);
    showCalmFeedback(`✓ ${messages[activity] || "✨ that's enough."}`);
}

// Listen for hugs from partner
listenToPartner("calmHug", () => {
    showCalmFeedback("🤗 your partner sent a silent hug. just so you know.");
});

// Initialize Calm Space
function initCalmSpace() {
    const calmPage = document.getElementById("calmSpacePage");
    if (!calmPage) return;
    
    // Back button
    const existingBack = document.getElementById("backFromCalmBtn");
    if (existingBack) {
        existingBack.style.position = "fixed";
        existingBack.style.top = "16px";
        existingBack.style.left = "16px";
        existingBack.style.background = "none";
        existingBack.style.boxShadow = "none";
        existingBack.style.padding = "8px";
        existingBack.style.fontSize = "0.7rem";
        existingBack.style.opacity = "0.4";
        existingBack.style.color = "#C8BFB0";
        existingBack.style.border = "none";
        existingBack.textContent = "← leave";
        existingBack.addEventListener("click", () => {
            playSound(clickSound);
            calmPage.style.display = "none";
            if (introPage) introPage.style.display = "block";
            if (moodButtonsDiv) moodButtonsDiv.style.display = "block";
        });
    }
    
    // Elements
    const invitationDiv = document.getElementById("calmInvitation");
    const actionsDiv = document.getElementById("calmActions");
    const noteArea = document.getElementById("calmNoteArea");
    const extraActivities = document.getElementById("calmExtraActivities");
    const moreToggle = document.getElementById("calmMoreToggle");
    
    // Show actions when invitation clicked
    if (invitationDiv) {
        invitationDiv.addEventListener("click", () => {
            if (actionsDiv) actionsDiv.style.display = "flex";
            playSound(clickSound);
        });
    }
    
    // More options toggle
    if (moreToggle) {
        moreToggle.addEventListener("click", () => {
            if (extraActivities) {
                if (extraActivities.style.display === "flex") {
                    extraActivities.style.display = "none";
                    moreToggle.textContent = "⋯ more things";
                } else {
                    extraActivities.style.display = "flex";
                    moreToggle.textContent = "⋯ less things";
                }
            }
            playSound(clickSound);
        });
    }
    
    // Extra activities buttons with checkmark
    document.querySelectorAll(".calm-activity").forEach(btn => {
        const activity = btn.getAttribute("data-activity");
        if (completedActivities.includes(activity)) {
            btn.innerHTML = `✓ ${btn.innerHTML}`;
            btn.style.opacity = "0.6";
            btn.style.textDecoration = "line-through";
        }
        
        btn.addEventListener("click", () => {
            const act = btn.getAttribute("data-activity");
            if (!completedActivities.includes(act)) {
                saveCompletedActivity(act);
            }
            doActivity(act);
            playSound(clickSound);
        });
    });
    
    // Main action buttons
    const leaveBtn = document.getElementById("calmLeaveBtn");
    const hugBtn = document.getElementById("calmHugBtn");
    const breatheBtn = document.getElementById("calmBreatheBtn");
    const journalBtn = document.getElementById("calmJournalBtn");
    const closeBtn = document.getElementById("calmCloseBtn");
    const noteSend = document.getElementById("calmNoteSend");
    const noteCancel = document.getElementById("calmNoteCancel");
    const noteInput = document.getElementById("calmNoteInput");
    
    if (leaveBtn) {
        leaveBtn.addEventListener("click", () => {
            if (noteArea) noteArea.style.display = "block";
            if (actionsDiv) actionsDiv.style.display = "none";
            playSound(clickSound);
        });
    }
    
    if (hugBtn) {
        hugBtn.addEventListener("click", () => {
            sendVirtualHug();
            if (actionsDiv) actionsDiv.style.display = "none";
            playSound(clickSound);
        });
    }
    
    if (breatheBtn) {
        breatheBtn.addEventListener("click", () => {
            startBreathing();
            if (actionsDiv) actionsDiv.style.display = "none";
            playSound(clickSound);
        });
    }
    
    if (journalBtn) {
        journalBtn.addEventListener("click", () => {
            showJournalPrompt();
            if (actionsDiv) actionsDiv.style.display = "none";
            playSound(clickSound);
        });
    }
    
    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            if (actionsDiv) actionsDiv.style.display = "none";
            calmPage.style.display = "none";
            if (introPage) introPage.style.display = "block";
            if (moodButtonsDiv) moodButtonsDiv.style.display = "block";
            playSound(clickSound);
        });
    }
    
    if (noteSend) {
        noteSend.addEventListener("click", () => {
            const noteText = noteInput ? noteInput.value : "";
            if (noteText.trim()) {
                sendCalmNote(noteText);
                if (noteArea) noteArea.style.display = "none";
                if (noteInput) noteInput.value = "";
                showCalmFeedback("🌙 left. that's all.");
            } else {
                showCalmFeedback("nothing to leave. that's okay too.");
                if (noteArea) noteArea.style.display = "none";
            }
            playSound(clickSound);
        });
    }
    
    if (noteCancel) {
        noteCancel.addEventListener("click", () => {
            if (noteArea) noteArea.style.display = "none";
            playSound(clickSound);
        });
    }
    
    // Reload notes when page becomes visible
    const observer = new MutationObserver(() => {
        if (calmPage.style.display === "block") {
            loadCalmNotes();
            updateActivityButtons();
        }
    });
    observer.observe(calmPage, { attributes: true, attributeFilter: ["style"] });
    
    loadCalmNotes();
    updateActivityButtons();
}

// Initialize everything
setTimeout(() => {
    addCalmSpaceButton();
    initCalmSpace();
}, 500);