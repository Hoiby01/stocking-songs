const firebaseConfig = {
    apiKey: "AIzaSyDILvtYfueb6L1-rMErnhIvauGiWl07LKA",
    authDomain: "stocking-songs.firebaseapp.com",
    databaseURL: "https://stocking-songs-default-rtdb.firebaseio.com",
    projectId: "stocking-songs",
    storageBucket: "stocking-songs.firebasestorage.app",
    messagingSenderId: "844069565448",
    appId: "1:844069565448:web:75ec969722b66f45cdcdbd"
};

firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("stockings");

const canvas = document.querySelector('#canvas');
const canvasCtx = canvas.getContext('2d');
const youtubeEmbed = document.querySelector('#youtubeEmbed');
const loadButton = document.querySelector('#loadButton');
const stockingArea = document.querySelector('#stockingArea');
const writeBox = document.querySelector('#writeBox');
const cancelButton = document.querySelector('#cancelButton');
const formCancel = document.querySelector('#formCancel');
const form = document.querySelector('#form');
const nameInput = document.querySelector('#nameInput');
const messageInput = document.querySelector('#messageInput');
const readMessage = document.querySelector('#readMessage');
const readName = document.querySelector('#readName');
const closeButton = document.querySelector('#closeButton');
const hint = document.querySelector('#hint');

const stockingButton = document.querySelector('#stockingButton');

const youtubeInput = document.querySelector('#youtubeLink');
let youtubeID;
let currentVideo;

let audioCtx;
let source;
let analyzer;
let data;
let stream;
let audioTracks;

let placing = false;
let tapX = 0;
let tapY = 0;
let stockingCount = 0;

const amplitudeSlider = document.querySelector('#amplitudeSlider');
const gapSlider = document.querySelector('#gapSlider');
const hueSlider = document.querySelector('#hueOffsetSlider');

let barAmplitudeMultiplier = 1;
let gapWidth = 0;
let hueOffset = 0;

let capturedAudio = false;

closeButton.addEventListener("click", (event) => {
    readBox.close();
})

cancelButton.addEventListener("click", (event) => {
    stopPlacing();
})

function stopPlacing () {
    placing = false;
    stockingArea.classList.remove("placing");
    stockingButton.hidden = false;
    cancelButton.hidden = true;
    hint.hidden = true;
}

formCancel.addEventListener("click", (event) => {
    writeBox.close();
})

form.addEventListener("submit", (event) => {
    event.preventDefault();
    notebook.push({
        name: nameInput.value.trim(),
        message: messageInput.value.trim(),
        song: currentVideo,
        amplitude: Number(barAmplitudeMultiplier),
        gapwidth: Number(gapWidth),
        x: tapX,
        y: tapY
    })

    messageInput.value = "";
    writeBox.close();
});

function showStocking(stocking) {
    const image = document.createElement("img");
    image.src = "./images/Stocking.png";
    image.className = "stocking";
    image.style.left = stocking.x + "%";
    image.style.top = stocking.y + "%";

    stockingArea.appendChild(image);

    stockingCount += 1;
    
    image.addEventListener("click", function () {
        console.log("clicked on stocking");
        readMessage.textContent = stocking.message;
        readName.textContent = stocking.name;
        youtubeInput.value = stocking.song;
        captureAudio();
        youtubeEmbed.src = stocking.song;
        amplitudeSlider.value = stocking.amplitude;
        amplitudeSlider.dispatchEvent(new Event('input', { bubbles: true }));
        gapSlider.value = stocking.gapwidth;
        gapSlider.dispatchEvent(new Event('input', { bubbles: true }));
        readBox.showModal();
    })
}

notebook.on("child_added", function (snapshot) {
    showStocking(snapshot.val());
})

stockingButton.addEventListener("click", (event) => {
    placing = true;
    stockingArea.classList.add("placing");
    stockingButton.hidden = true;
    cancelButton.hidden = false;
    hint.hidden = false;
})

stockingArea.addEventListener("click", (event) => {
    if (!placing) return;

    const box = stockingArea.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);

    console.log("placed");
    stopPlacing();
    writeBox.showModal();
});

amplitudeSlider.addEventListener("input", (event) => {
    barAmplitudeMultiplier = amplitudeSlider.value;
});

gapSlider.addEventListener("input", (event) => {
    gapWidth = gapSlider.value;
})

loadButton.addEventListener("click", (event) => {
    if (youtubeInput.value != currentVideo || !currentVideo) {
        currentVideo = toYouTubeEmbedUrl(youtubeInput.value);
        youtubeEmbed.src = currentVideo;
        console.log(currentVideo)
        captureAudio();

    }
})

function toYouTubeEmbedUrl(input) {
  // Matches the 11-character video ID across standard, share, shorts, and embed URLs
  const regex = /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = input.trim().match(regex);

  if (match && match[1]) {
    return "https://youtube.com/embed/" + match[1];
  }

  return null; // Invalid YouTube URL
}

async function captureAudio () {
    if (!capturedAudio || !stream) {
        stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true
        });
        audioTracks = stream.getAudioTracks();
    
        if (audioTracks.length === 0) {
            alert('No audio track found. Make sure to check "Share tab audio" in the prompt.');
            stream.getTracks().forEach(track => track.stop());
            return;
        }
        capturedAudio = true;
    }

    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    source = audioCtx.createMediaStreamSource(stream);
    analyzer = audioCtx.createAnalyser();

    source.connect(analyzer);
    analyzer.fftSize = 128;

    data = new Uint8Array(analyzer.frequencyBinCount);

    audioCtx.resume();
    
    console.log(data);
    requestAnimationFrame(draw);
}

function draw () {
    analyzer.getByteFrequencyData(data);
        
    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = (canvas.width - data.length * gapWidth) / data.length;
        
    for (let i = 0; i < data.length; i++) {
    canvasCtx.fillStyle = `rgb(255, 153, 0)`;

    console.log(data);
    
    canvasCtx.fillRect(barWidth * i + (gapWidth * i), canvas.height - data[i] * barAmplitudeMultiplier, barWidth, data[i] * barAmplitudeMultiplier);
    }
    requestAnimationFrame(draw);
}