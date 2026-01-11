const snippets = [
    "sudo nmap -sS -O 192.168.1.254",
    "payload = os.urandom(1024)",
    "docker run -it --rm alpine /bin/sh",
    "const gate = await Auth.bypass(admin_id);",
    "grep -r 'PASSWORD' /etc/shadow",
    "iptables -A INPUT -p tcp --dport 80 -j DROP"
];

const narratives = [
    "Breaching node firewall...",
    "Injecting secondary payload...",
    "Establishing encrypted tunnel...",
    "Scanning for open ports...",
    "Bypassing kernel auth..."
];

let charPointer = 0;
let mistakes = 0;
let startTime = null;

const display = document.getElementById('text-display');
const narrativeBox = document.getElementById('narrative');
const input = document.getElementById('input-field');
const wpmLabel = document.getElementById('wpm');
const accLabel = document.getElementById('accuracy');
const trigger = document.getElementById('mobile-trigger');

function initGame() {
    const text = snippets[Math.floor(Math.random() * snippets.length)];
    const hint = narratives[Math.floor(Math.random() * narratives.length)];
    
    narrativeBox.innerText = `> ${hint}`;
    display.innerHTML = text.split('').map(char => `<span class="char">${char}</span>`).join('');
    
    charPointer = 0;
    mistakes = 0;
    input.value = "";
    updateCursor();
}

function updateCursor() {
    const chars = display.querySelectorAll('.char');
    chars.forEach(c => c.classList.remove('current'));
    if (chars[charPointer]) chars[charPointer].classList.add('current');
}

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

input.addEventListener('input', () => {
    if (!startTime) startTime = Date.now();
    
    const chars = display.querySelectorAll('.char');
    const typedValue = input.value;
    const lastChar = typedValue[typedValue.length - 1];
    const targetChar = chars[charPointer].innerText;

    if (lastChar === targetChar) {
        chars[charPointer].classList.add('correct');
        playTone(400, 0.05);
        charPointer++;
    } else {
        chars[charPointer].classList.add('incorrect');
        mistakes++;
        playTone(100, 0.1);
        if (navigator.vibrate) navigator.vibrate(50);
        // Clean input so user can try the same character again
        input.value = typedValue.slice(0, -1);
    }

    // Stats Calculation
    const timeElapsed = (Date.now() - startTime) / 60000;
    const wpm = Math.round((charPointer / 5) / timeElapsed) || 0;
    const acc = Math.round(((charPointer - mistakes) / charPointer) * 100) || 100;
    
    wpmLabel.innerText = wpm;
    accLabel.innerText = acc < 0 ? 0 : acc;

    if (charPointer === chars.length) {
        completeLevel(wpm);
    } else {
        updateCursor();
    }
});

function completeLevel(wpm) {
    const overlay = document.getElementById('level-overlay');
    document.getElementById('final-stats').innerText = `INJECTION SPEED: ${wpm} WPM`;
    overlay.classList.remove('hidden');
    
    setTimeout(() => {
        overlay.classList.add('hidden');
        startTime = null;
        initGame();
    }, 2000);
}

// Mobile & Desktop Focus Support
trigger.addEventListener('click', () => input.focus());
document.addEventListener('keydown', () => input.focus());
document.getElementById('game-area').addEventListener('click', () => input.focus());

initGame();