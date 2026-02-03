document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const micBtn = document.getElementById('mic-btn');
    const clearBtn = document.getElementById('clear-btn');

    let conversation = JSON.parse(localStorage.getItem('chatHistory')) || [];

    // --- 1. Load History saat dibuka ---
    conversation.forEach(msg => addMessageToUI(msg.role, msg.text, false));

    // --- 2. Fitur Speech Recognition (Mic) ---
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US'; // Bisa diganti 'id-ID'
        
        micBtn.addEventListener('click', () => {
            if (micBtn.classList.contains('mic-active')) {
                recognition.stop();
            } else {
                recognition.start();
            }
        });

        recognition.onstart = () => micBtn.classList.add('mic-active');
        recognition.onend = () => micBtn.classList.remove('mic-active');
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            userInput.value = transcript;
            chatForm.dispatchEvent(new Event('submit')); // Auto send
        };
    } else {
        micBtn.style.display = 'none'; // Sembunyikan jika browser tidak support
    }

    // --- 3. Fungsi Bicara (Text to Speech) ---
    function speak(text) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 1;
        window.speechSynthesis.speak(utterance);
    }

    // --- 4. Logic UI ---
    function addMessageToUI(role, text, save = true) {
        const div = document.createElement('div');
        div.className = `message ${role}-message`;
        
        // Format Markdown sederhana
        let formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
            
        div.innerHTML = formattedText;
        chatBox.appendChild(div);
        chatBox.scrollTop = chatBox.scrollHeight;

        if (save) {
            conversation.push({ role: role === 'user' ? 'user' : 'model', text });
            localStorage.setItem('chatHistory', JSON.stringify(conversation));
        }
    }

    // --- 5. Kirim Pesan ---
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = userInput.value.trim();
        if (!text) return;

        addMessageToUI('user', text);
        userInput.value = '';

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ conversation: conversation.map(c => ({ role: c.role, text: c.text })) })
            });
            
            const data = await res.json();
            
            if (data.result) {
                addMessageToUI('bot', data.result);
                speak(data.result.replace(/[*_]/g, '')); // Baca jawaban bot (hapus simbol markdown)
            }
        } catch (err) {
            addMessageToUI('bot', '⚠️ Error connecting to AI');
        }
    });

    // --- 6. Clear History ---
    clearBtn.addEventListener('click', () => {
        localStorage.removeItem('chatHistory');
        conversation = [];
        chatBox.innerHTML = '';
    });
});