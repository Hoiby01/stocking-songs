const canvas = document.querySelector('#canvas');
const canvasCtx = canvas.getContext('2d');
const youtubeEmbed = document.querySelector('#youtubeEmbed');

const youtubeInput = document.querySelector('#youtubeLink');
let youtubeID;
let currentVideo;

playButton.addEventListener("click", (event) => {
    if (youtubeInput.value != currentVideo || !currentVideo) {
        currentVideo = toYouTubeEmbedUrl(youtubeInput.value);
        youtubeEmbed.src = currentVideo;
        console.log(currentVideo)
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