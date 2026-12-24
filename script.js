const canvas = document.querySelector('#canvas');
const canvasCtx = canvas.getContext('2d');
const youtubeEmbed = document.querySelector('#youtubeEmbed');

const youtubeInput = document.querySelector('#youtubeLink');
let youtubeID;
let currentVideo;

let audioCtx;
let source;
let analyzer;
let data;

const amplitudeSlider = document.querySelector('#aplitudeSlider');
const gapSlider = document.querySelector('#gapSlider');
const hueSlider = document.querySelector('#hueOffsetSlider');

let barAmplitudeMultiplier = 1;
let gapWidth = 0;
let hueOffset = 0;

amplitudeSlider.addEventListener("input", (event) => {
    barAmplitudeMultiplier = amplitudeSlider.value;
})

gapSlider.addEventListener("input", (event) => {
    gapWidth = gapSlider.value;
})

hueSlider.addEventListener("input", (event) => {
    hueOffset = Number(hueSlider.value);
})

playButton.addEventListener("click", (event) => {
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
    const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
    });
    const audioTracks = stream.getAudioTracks();

    if (audioTracks.length === 0) {
        alert('No audio track found. Make sure to check "Share tab audio" in the prompt.');
        stream.getTracks().forEach(track => track.stop());
        return;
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
    canvas.width = screen.width;
    canvas.height = screen.height;
    analyzer.getByteFrequencyData(data);
        
    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
        
    canvasCtx.translate(0, canvas.height);
    canvasCtx.scale(1, -1);
        
    //Set canvas size by volume
    getVolume(data);
    let canvasScale = calculateCanvasScaleMultiplier();
    console.log(canvasScale);
    canvasCtx.translate(canvas.width / 2, canvas.height / 2);
    canvasCtx.scale(canvasScale, canvasScale);
    canvasCtx.translate(-canvas.width / 2, -canvas.height / 2);

    const barWidth = (canvas.width - data.length * gapWidth) / data.length;
        
    for (let i = 0; i < data.length; i++) {
    canvasCtx.fillStyle = `hsl(${i / data.length * 360 + hueOffset}, 80%, 60%)`;
    
    canvasCtx.fillRect(barWidth * i + (gapWidth * i), data[i] * barAmplitudeMultiplier, barWidth, data[i] * barAmplitudeMultiplier);
    }
    requestAnimationFrame(draw);
}

function getVolume (data) {
    let dataTotal = 0;
    for (i = 0; i < data.length; i++) {
        dataTotal += data[i];
    }
    currentVolume = dataTotal / data.length;
}

function remap(value, inMin, inMax, outMin, outMax) {
    return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}

function calculateCanvasScaleMultiplier () {
    return remap(currentVolume, 0, 200, .5, 1.5);
}