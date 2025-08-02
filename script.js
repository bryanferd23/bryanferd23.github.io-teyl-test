// Game data
const vocabularyWords = [
    { word: 'CAT', emoji: '🐱', sound: 'cat' },
    { word: 'DOG', emoji: '🐶', sound: 'dog' },
    { word: 'TREE', emoji: '🌳', sound: 'tree' },
    { word: 'SUN', emoji: '☀️', sound: 'sun' },
    { word: 'HOUSE', emoji: '🏠', sound: 'house' },
    { word: 'CAR', emoji: '🚗', sound: 'car' },
    { word: 'APPLE', emoji: '🍎', sound: 'apple' },
    { word: 'BALL', emoji: '⚽', sound: 'ball' }
];

const phonicsLetters = [
    { letter: 'A', sound: 'ay', example: 'Apple' },
    { letter: 'B', sound: 'bee', example: 'Ball' },
    { letter: 'C', sound: 'see', example: 'Cat' },
    { letter: 'D', sound: 'dee', example: 'Dog' },
    { letter: 'E', sound: 'ee', example: 'Egg' },
    { letter: 'F', sound: 'eff', example: 'Fish' },
    { letter: 'G', sound: 'gee', example: 'Girl' },
    { letter: 'H', sound: 'aych', example: 'Hat' },
    { letter: 'I', sound: 'eye', example: 'Ice' },
    { letter: 'J', sound: 'jay', example: 'Jump' }
];

const spellingWords = [
    { word: 'CAT', emoji: '🐱' },
    { word: 'DOG', emoji: '🐶' },
    { word: 'SUN', emoji: '☀️' },
    { word: 'BAT', emoji: '🦇' },
    { word: 'HAT', emoji: '👒' },
    { word: 'BAG', emoji: '👜' },
    { word: 'CUP', emoji: '☕' },
    { word: 'PEN', emoji: '✏️' }
];

// Game state
let vocabScore = 0;
let spellingScore = 0;
let currentSpellingWord = 0;
let selectedWord = null;
let gameWords = [];

// Pronunciation dictionary for problematic words
const pronunciationDictionary = {
    'SUN': 'sun',
    'CAT': 'cat', 
    'DOG': 'dog',
    'BAT': 'bat',
    'HAT': 'hat',
    'BAG': 'bag',
    'CUP': 'cup',
    'PEN': 'pen',
    'CAR': 'car',
    'TREE': 'tree',
    'HOUSE': 'house',
    'APPLE': 'apple',
    'BALL': 'ball'
};

// Unified voice selection function
function getAmericanFemaleVoice() {
    if (!('speechSynthesis' in window)) return null;
    
    const voices = speechSynthesis.getVoices();
    
    // Priority list of American English female voices
    const preferredVoices = [
        'Microsoft Zira - English (United States)',
        'Google US English Female',
        'Alex',
        'Samantha',
        'Karen',
        'Victoria',
        'Ava'
    ];
    
    // First, try to find exact matches
    for (const voiceName of preferredVoices) {
        const voice = voices.find(v => v.name === voiceName);
        if (voice) return voice;
    }
    
    // Then try partial matches
    for (const voiceName of preferredVoices) {
        const voice = voices.find(v => v.name.includes(voiceName));
        if (voice) return voice;
    }
    
    // Fallback to any English US female voice
    const usEnglishFemale = voices.find(v => 
        v.lang.includes('en-US') && 
        (v.name.toLowerCase().includes('female') || v.gender === 'female')
    );
    if (usEnglishFemale) return usEnglishFemale;
    
    // Fallback to any English female voice
    const englishFemale = voices.find(v => 
        v.lang.includes('en') && 
        (v.name.toLowerCase().includes('female') || v.gender === 'female')
    );
    if (englishFemale) return englishFemale;
    
    // Last resort: any female voice
    const anyFemale = voices.find(v => v.gender === 'female');
    return anyFemale || null;
}

// Standard speech synthesis function
function speak(text, options = {}) {
    if (!('speechSynthesis' in window)) return;
    
    // Clear any existing speech
    speechSynthesis.cancel();
    
    // Get pronunciation from dictionary if available
    const upperText = text.toUpperCase();
    const pronounceText = pronunciationDictionary[upperText] || text.toLowerCase();
    
    const utterance = new SpeechSynthesisUtterance(pronounceText);
    
    // Default settings optimized for American English female voice
    utterance.lang = 'en-US';
    utterance.rate = options.rate || 0.7;
    utterance.pitch = options.pitch || 1.1;
    utterance.volume = options.volume || 0.8;
    
    // Set the voice
    const voice = getAmericanFemaleVoice();
    if (voice) {
        utterance.voice = voice;
    }
    
    speechSynthesis.speak(utterance);
}

// Navigation functions
function showMainMenu() {
    document.getElementById('mainMenu').classList.remove('hidden');
    document.getElementById('vocabularyGame').classList.add('hidden');
    document.getElementById('phonicsGame').classList.add('hidden');
    document.getElementById('spellingGame').classList.add('hidden');
}

function startVocabularyGame() {
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('vocabularyGame').classList.remove('hidden');
    initVocabularyGame();
}

function startPhonicsGame() {
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('phonicsGame').classList.remove('hidden');
    initPhonicsGame();
}

function startSpellingGame() {
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('spellingGame').classList.remove('hidden');
    initSpellingGame();
}

// Vocabulary Matching Game
function initVocabularyGame() {
    vocabScore = 0;
    document.getElementById('vocabScore').textContent = vocabScore;
    selectedWord = null;
    
    // Select 4 random words
    gameWords = shuffleArray([...vocabularyWords]).slice(0, 4);
    
    createWordCards();
    createPictureCards();
}

function createWordCards() {
    const container = document.getElementById('wordCards');
    container.innerHTML = '';
    
    gameWords.forEach((item, index) => {
        const col = document.createElement('div');
        col.className = 'col-6 mb-3';
        
        const card = document.createElement('div');
        card.className = 'word-card bg-light border border-primary';
        card.textContent = item.word;
        card.onclick = () => selectWord(index, card);
        
        col.appendChild(card);
        container.appendChild(col);
    });
}

function createPictureCards() {
    const container = document.getElementById('pictureCards');
    container.innerHTML = '';
    
    const shuffledPictures = shuffleArray([...gameWords]);
    
    shuffledPictures.forEach((item, index) => {
        const col = document.createElement('div');
        col.className = 'col-6 mb-3';
        
        const card = document.createElement('div');
        card.className = 'word-card bg-light border border-success';
        card.innerHTML = `<div style="font-size: 3rem;">${item.emoji}</div>`;
        card.onclick = () => selectPicture(item.word, card);
        
        col.appendChild(card);
        container.appendChild(col);
    });
}

function selectWord(index, card) {
    // Remove previous selection
    document.querySelectorAll('#wordCards .word-card').forEach(c => {
        c.classList.remove('bg-warning');
        c.classList.add('bg-light');
    });
    
    selectedWord = gameWords[index].word;
    card.classList.remove('bg-light');
    card.classList.add('bg-warning');
    
    playSound('click');
}

function selectPicture(word, card) {
    if (!selectedWord) {
        showMessage('Please select a word first!', 'warning');
        return;
    }
    
    if (selectedWord === word) {
        card.classList.add('correct');
        vocabScore += 10;
        document.getElementById('vocabScore').textContent = vocabScore;
        showMessage('Correct! Well done! 🎉', 'success');
        playSound('success');
        
        setTimeout(() => {
            initVocabularyGame();
        }, 1500);
    } else {
        card.classList.add('incorrect');
        showMessage('Try again! 🤔', 'danger');
        playSound('error');
        
        setTimeout(() => {
            card.classList.remove('incorrect');
        }, 1000);
    }
}

// Phonics Game
function initPhonicsGame() {
    const container = document.getElementById('phonicsLetters');
    container.innerHTML = '';
    
    phonicsLetters.forEach(item => {
        const button = document.createElement('button');
        button.className = 'phonics-btn btn btn-primary';
        button.textContent = item.letter;
        button.onclick = () => playPhonicsSound(item);
        
        container.appendChild(button);
    });
    
    document.getElementById('currentLetter').textContent = 'A';
}

function playPhonicsSound(letterObj) {
    document.getElementById('currentLetter').textContent = letterObj.letter;
    
    // Use the unified speech function for phonics
    speak(letterObj.sound, {
        rate: 0.7,
        pitch: 1.2,
        volume: 0.8
    });
    
    showMessage(`${letterObj.letter} says "${letterObj.sound}" like in ${letterObj.example}! 📚`, 'info');
    playSound('click');
}

// Spelling Game
function initSpellingGame() {
    spellingScore = 0;
    currentSpellingWord = 0;
    document.getElementById('spellingScore').textContent = spellingScore;
    showCurrentSpellingWord();
}

function showCurrentSpellingWord() {
    const word = spellingWords[currentSpellingWord];
    document.getElementById('spellingImage').innerHTML = 
        `<div class="bg-white rounded-circle d-inline-flex align-items-center justify-content-center" style="width: 200px; height: 200px; font-size: 6rem;">
            ${word.emoji}
        </div>`;
    
    document.getElementById('spellingInput').value = '';
    document.getElementById('spellingFeedback').innerHTML = '';
}

function playSpellingSound() {
    const word = spellingWords[currentSpellingWord];
    
    // Use the unified speech function with slower rate for spelling
    speak(word.word, {
        rate: 0.6, // Slower for spelling clarity
        pitch: 1.2, // Slightly higher for child-friendly voice
        volume: 0.9
    });
    
    playSound('click');
}

function checkSpelling() {
    const userInput = document.getElementById('spellingInput').value.toUpperCase().trim();
    const correctWord = spellingWords[currentSpellingWord].word;
    
    if (userInput === correctWord) {
        spellingScore += 10;
        document.getElementById('spellingScore').textContent = spellingScore;
        
        // Enhanced celebration
        createConfetti();
        createStarBurst();
        
        // Add celebration animations
        const scoreDisplay = document.querySelector('.score-display');
        const spellingImage = document.getElementById('spellingImage');
        
        scoreDisplay.classList.add('celebrate', 'rainbow-bg');
        spellingImage.classList.add('pulse-effect');
        
        // Play success sounds
        playSound('success');
        setTimeout(() => playSound('clapping'), 500);
        
        // Encouraging voice message
        setTimeout(() => {
            playEncouragingMessage();
        }, 1000);
        
        document.getElementById('spellingFeedback').innerHTML = 
            `<div class="alert alert-success rainbow-bg">🎉✨ FANTASTIC! "${correctWord}" is absolutely correct! ✨🎉</div>`;
        
        setTimeout(() => {
            // Clean up animations
            scoreDisplay.classList.remove('celebrate', 'rainbow-bg');
            spellingImage.classList.remove('pulse-effect');
            clearConfetti();
            nextSpellingWord();
        }, 3000);
    } else {
        document.getElementById('spellingFeedback').innerHTML = 
            `<div class="alert alert-danger">❌ Try again! The correct spelling is "${correctWord}"</div>`;
        playSound('error');
    }
}

function createConfetti() {
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffa500'];
    const container = document.body;
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 3 + 's';
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
        
        container.appendChild(confetti);
        
        // Remove confetti after animation
        setTimeout(() => {
            if (container.contains(confetti)) {
                container.removeChild(confetti);
            }
        }, 5000);
    }
}

function createStarBurst() {
    const stars = ['⭐', '✨', '🌟', '💫', '⭐'];
    const container = document.getElementById('spellingImage');
    
    stars.forEach((star, index) => {
        const starElement = document.createElement('div');
        starElement.innerHTML = star;
        starElement.style.position = 'absolute';
        starElement.style.fontSize = '2rem';
        starElement.style.left = (Math.random() * 200) + 'px';
        starElement.style.top = (Math.random() * 200) + 'px';
        starElement.style.animation = `bounce 0.8s ease-in-out ${index * 0.1}s 3`;
        starElement.style.pointerEvents = 'none';
        
        container.appendChild(starElement);
        
        setTimeout(() => {
            if (container.contains(starElement)) {
                container.removeChild(starElement);
            }
        }, 3000);
    });
}

function clearConfetti() {
    const confettiElements = document.querySelectorAll('.confetti');
    confettiElements.forEach(confetti => {
        if (document.body.contains(confetti)) {
            document.body.removeChild(confetti);
        }
    });
}

function playEncouragingMessage() {
    const messages = [
        'Great job!',
        'Excellent work!',
        'You are amazing!',
        'Fantastic spelling!',
        'Keep it up!'
    ];
    
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    // Use the unified speech function for encouragement with enthusiastic settings
    speak(message, {
        rate: 0.8,
        pitch: 1.3, // Enthusiastic but not too high
        volume: 0.8
    });
}

function nextSpellingWord() {
    currentSpellingWord = (currentSpellingWord + 1) % spellingWords.length;
    showCurrentSpellingWord();
}

// Utility functions
function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

function showMessage(message, type) {
    // Create temporary alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} position-fixed`;
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alert.innerHTML = message;
    
    document.body.appendChild(alert);
    
    setTimeout(() => {
        if (document.body.contains(alert)) {
            document.body.removeChild(alert);
        }
    }, 3000);
}

function playSound(type) {
    // Enhanced audio feedback using Web Audio API
    if ('AudioContext' in window || 'webkitAudioContext' in window) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const audioContext = new AudioContext();
        
        switch(type) {
            case 'success':
                playSuccessSound(audioContext);
                break;
            case 'clapping':
                playClapSound(audioContext);
                break;
            case 'error':
                playErrorSound(audioContext);
                break;
            case 'click':
                playClickSound(audioContext);
                break;
        }
    }
}

function playSuccessSound(audioContext) {
    // Create a cheerful melody for success
    const frequencies = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const times = [0, 0.15, 0.3, 0.45];
    
    frequencies.forEach((freq, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + times[index]);
        oscillator.type = 'triangle'; // Warmer sound
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime + times[index]);
        gainNode.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + times[index] + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + times[index] + 0.2);
        
        oscillator.start(audioContext.currentTime + times[index]);
        oscillator.stop(audioContext.currentTime + times[index] + 0.2);
    });
}

function playClapSound(audioContext) {
    // Create realistic clapping sound using multiple noise bursts
    const clapTimes = [0, 0.1, 0.18, 0.25, 0.32]; // Natural clapping rhythm
    
    clapTimes.forEach(time => {
        // Create noise for each clap
        const bufferSize = audioContext.sampleRate * 0.1; // 100ms buffer
        const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
        const output = buffer.getChannelData(0);
        
        // Generate noise for clap sound
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
        }
        
        const noise = audioContext.createBufferSource();
        const filter = audioContext.createBiquadFilter();
        const gainNode = audioContext.createGain();
        
        noise.buffer = buffer;
        noise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Shape the clap sound
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1000, audioContext.currentTime + time);
        filter.Q.setValueAtTime(1, audioContext.currentTime + time);
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + time);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + time + 0.1);
        
        noise.start(audioContext.currentTime + time);
        noise.stop(audioContext.currentTime + time + 0.1);
    });
}

function playErrorSound(audioContext) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(220, audioContext.currentTime); // A3
    oscillator.frequency.setValueAtTime(185, audioContext.currentTime + 0.1); // F#3
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

function playClickSound(audioContext) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Load voices for speech synthesis
    if ('speechSynthesis' in window) {
        // Wait for voices to be loaded
        if (speechSynthesis.getVoices().length === 0) {
            speechSynthesis.addEventListener('voiceschanged', function() {
                console.log('Voices loaded:', speechSynthesis.getVoices().length);
            });
        }
    }
    
    // Add enter key support for spelling game
    document.getElementById('spellingInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkSpelling();
        }
    });
    
    // Initialize main menu
    showMainMenu();
});

// Prevent right-click context menu for better game experience
document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        showMainMenu();
    }
});