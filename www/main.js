let screenWidth = 0;
let screenHeight = 0;
const maxWidth = 250;
const maxHeight = 200;
let imageCount = 0;
let candyCount = 0;
const quadrants = [];
let destructing = false;
let destructNumber = 10;
let selfDestructTimer;

const candies = [
	'snickers',
	'm-and-m',
	'gum',
	'gummies',
	'kit-kat',
	'candy-corn',
	'hersheys',
	'nerds',
	'reeses',
	'skittles'
];

const maxImages = {
	'red': 43,
	'blue': 43,
	'yellow': 25,
	'green': 43,
}

function addCandy(color) {
	// const { bpm } = soundConfig[color];
	// const delay = 60 / bpm * 1000;
	delay = 150;
	addImage(color);
	intervalID = window.setInterval(() => {
		addImage(color);
	}, delay);
}

function stopCandyDisplay() {
	clearInterval(intervalID);
	audioPlaying = false;
	imageCount = 0;
	destructing = false;
	window.setTimeout(() => {
		ws.emit('reset-board');
	}, 2000);
}

function addImage(color) {
	imageCount++;
	if (imageCount > maxImages[color]) {
		return;
	}
	candyCount++;
	if (candyCount == candies.length) {
		candyCount = 0;
	}
	const id = `img${imageCount}`;
	const newHTML = `<div id="${id}" class="candy-container"><img src="images/${candies[candyCount]}.png"></div>`;
	const quadrant = quadrants[imageCount % 4];
	const { minX, minY } = quadrant;
	const x = Math.floor(Math.random() * (screenWidth / 2 - maxWidth)) + minX;
	const y = Math.min(Math.floor(Math.random() * (screenHeight / 2 - maxHeight)) + minY, screenHeight - maxHeight - 70);
	$('body').append(newHTML);
	const newElement = $(`#${id}`);
	newElement
		.css('left', `${x}px`)
		.css('top', `${y}px`)
		.fadeIn();
	window.setTimeout(() => {
		newElement.fadeOut(400, function() {
			$(this).remove();
		});
	}, 700);
}

function setScreenSize() {
	screenWidth = $(document).width();
	screenHeight = $(document).height();
	quadrants.push({ minX: 0, minY: 0});
	quadrants.push({ minX: screenWidth / 2, minY: 0});
	quadrants.push({ minX: 0, minY: screenHeight / 2 - 250});
	quadrants.push({ minX: screenWidth / 2, minY: screenHeight / 2});
}

function addSmoke() {
	if (!destructing) return;
	setScreenSize();
	smoke.addSmoke(screenWidth / 2, screenHeight, 2);
	smoke.addSmoke(screenWidth / 2, screenHeight / 2, 3);
	setTimeout(() => {
		addSmoke();
	}, 1000);
}

const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d");
canvas.width = $(window).width();
canvas.height = $(window).height();
const smoke = new Smoke(context, [0, 0, 0]); // context canvas, smoke color

function displayDestructNumber() {
	if (!destructing) {
		clearTimeout(selfDestructTimer);
		return;
	}
	const numElement = $(`<div id="temp" class="grow">${destructNumber}</div>`);
	$('#countdown-number').append(numElement);
	window.setTimeout(() => {
		numElement.fadeOut(500, function() {
			$(this).remove();
		});
	}, 500);
	destructNumber--;
	if (destructNumber <= 0) {
		smoke.start();
		smoke.step(500);
		addSmoke(smoke);
	} else {
		selfDestructTimer = window.setTimeout(displayDestructNumber, 1000);
	}
}

function selfDestructEvent(destruct) {
	if (destructing) {
		destructing = false;
		abortSelfDestruct();
	} else {
		destructing = true;
		selfDestruct();
	}
}

function selfDestruct() {
	if (!destructing) {
		clearTimeout(selfDestructTimer);
		return;
	}
	if (audioPlaying) return;
	console.log('self destruct')
	selfDestructTimer = window.setTimeout(() => {
		selfDestructAudio.currentTime = 0;
		selfDestructAudio.play();
		destructNumber = 10;
		displayDestructNumber();
	}, 500);
}

function abortSelfDestruct() {
	console.log('abort self destruct')
	clearTimeout(selfDestructTimer);
	selfDestructAudio.pause();
}

function buttonPressed(colorIn) {
	const color = colorIn.toLowerCase();
	if (audioPlaying) {
		return;
	}
	audioPlaying = true;
	const delay = soundConfig[color]['buttonLength'];
	window.setTimeout(() => {
		updateStatus(2, color);
		addCandy(color);
		window.setTimeout(() => {
			updateStatus(3, color);
			dispenseCandy();
		}, soundConfig[color]['animationLength'] - motorDelay)
		window.setTimeout(() => {
			updateStatus(0, color);
			stopCandyDisplay();
		}, soundConfig[color]['animationLength'] - 500)
		playAnimationSound(color);
	}, delay);
	playButtonSound(color);
	updateStatus(1, color);
}

function dispenseCandy() {
	ws.emit('dispense-candy');
}

function showPerry() {
	if (audioPlaying || destructing) return;
	const x = Math.random() * (screenWidth - 300);
	$('#perry')
		.css('left', `${x}px`)
		.addClass('show-then-hide');
	window.setTimeout(() => {
		$('#perry').removeClass('show-then-hide');
	}, 4000);
}

function resetStati() {
	$('.status').removeClass('status-red status-yellow status-blue status-green');
}

function updateStatus(statusNumber, color) {
	resetStati();
	if (statusNumber === 0) {
		return;
	}
	$(`#status-${statusNumber}`).addClass(`status-${color}`);
}

let intervalID;
$(function() {
	setScreenSize();
	$(window).on('resize', setScreenSize);
	ws.emit('screen-ready');
	ws.on('button-pressed', buttonPressed);
	window.setInterval(showPerry, 30000);
	ws.on('self-destruct', selfDestructEvent)
});

