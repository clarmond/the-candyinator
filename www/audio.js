const colors = ['red', 'blue', 'yellow', 'green'];
const motorDelay = 500;

const soundConfig = {
	red: {
		button: 'smb-jump.mp3',
		buttonLength: 790,
		animation: 'smb-flag-with-fireworks.mp3',
		animationLength: 7200,
		bpm: 156,
	},
	blue: {
		button: 'sonic-jump.mp3',
		buttonLength: 700,
		animation: 'sonic-intro.mp3',
		animationLength: 7540,
		bpm: 124,
	},
	green: {
		button: 'frogger-start.mp3',
		buttonLength: 1510,
		animation: 'frogger-intro.mp3',
		animationLength: 7030,
		bpm: 257,
	},
	yellow: {
		button: 'pacman-start.mp3',
		buttonLength: 480,
		animation: 'pacman-intro.mp3',
		animationLength: 4370,
		bpm: 205,
	},
}

const animationSound = {}
const buttonSound = {}
let audioPlaying = false;

const selfDestructAudio = new Audio('audio/10-second-countdown.mp3');

function loadAudio() {
	colors.forEach(color => {
		animationSound[color] = new Audio(`audio/${soundConfig[color]['animation']}`);
		buttonSound[color] = new Audio(`audio/${soundConfig[color]['button']}`);
	});
}

function playAnimationSound(color) {
	animationSound[color].play()
}

function playButtonSound(color) {
	buttonSound[color].play()
}

loadAudio()
