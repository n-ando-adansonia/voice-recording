
const transcriptArea = document.getElementById('transcript');
const toggleBtn = document.getElementById('toggleBtn');
const toggleText = document.getElementById('toggleText');
const statusIndicator = document.getElementById('statusIndicator');
const copyBtn = document.getElementById('copyBtn');

// Check browser support
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
  alert('Sorry, your browser does not support the Web Speech API. Please try Google Chrome.');
  toggleBtn.disabled = true;
  toggleText.textContent = 'Not Supported';
} else {
  const recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'ja-JP'; // Default to Japanese

  let isRecording = false;

  toggleBtn.addEventListener('click', () => {
    if (isRecording) {
      recognition.stop();
    } else {
      recognition.start();
    }
  });

  recognition.onstart = () => {
    isRecording = true;
    toggleText.textContent = 'Stop';
    toggleBtn.classList.add('recording');
    statusIndicator.classList.add('recording');
    statusIndicator.querySelector('.status-text').textContent = 'Recording...';
  };

  recognition.onend = () => {
    isRecording = false;
    toggleText.textContent = 'Start';
    toggleBtn.classList.remove('recording');
    statusIndicator.classList.remove('recording');
    statusIndicator.querySelector('.status-text').textContent = 'Ready';
  };

  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    // Append final results to the textarea
    if (finalTranscript) {
        // Add a newline if there is already text and we are appending
        const currentText = transcriptArea.value;
        transcriptArea.value = currentText + (currentText && !currentText.endsWith('\n') ? '\n' : '') + finalTranscript;
        transcriptArea.scrollTop = transcriptArea.scrollHeight;
    }
    
    // Note: We are not displaying interim results in the textarea to avoid flickering/duplication issues 
    // in this simple implementation, but the API provides them. 
    // If we wanted to show them, we'd need a separate UI element or complex cursor management.
  };

  recognition.onerror = (event) => {
    console.error('Speech recognition error', event.error);
    if (event.error === 'not-allowed') {
        alert('Microphone access denied. Please allow microphone access to use this feature.');
    }
    isRecording = false;
    toggleText.textContent = 'Start';
    toggleBtn.classList.remove('recording');
    statusIndicator.classList.remove('recording');
    statusIndicator.querySelector('.status-text').textContent = 'Error';
  };
}

// Copy functionality
copyBtn.addEventListener('click', async () => {
  const text = transcriptArea.value;
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    
    // Visual feedback
    const originalText = copyBtn.querySelector('span').textContent;
    copyBtn.querySelector('span').textContent = 'Copied!';
    copyBtn.classList.add('success');
    
    setTimeout(() => {
      copyBtn.querySelector('span').textContent = originalText;
      copyBtn.classList.remove('success');
    }, 2000);
  } catch (err) {
    console.error('Failed to copy text: ', err);
    alert('Failed to copy text to clipboard.');
  }
});
