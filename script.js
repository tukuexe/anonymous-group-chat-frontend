const API_BASE = 'https://anonymous-chat-backend-jp0l.onrender.com/'; // You'll update this after deploying backend

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const chatScreen = document.getElementById('chatScreen');
const usernameInput = document.getElementById('usernameInput');
const continueBtn = document.getElementById('continueBtn');
const userIndicator = document.getElementById('userIndicator');
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

let currentUser = '';
let messagePollingInterval;

// Check if user is already logged in
function checkExistingUser() {
    const savedUser = localStorage.getItem('anonymousChatUser');
    if (savedUser) {
        currentUser = savedUser;
        showChatScreen();
        startMessagePolling();
    }
}

// Show chat screen
function showChatScreen() {
    loginScreen.classList.add('hidden');
    chatScreen.classList.remove('hidden');
    userIndicator.textContent = `Logged in as: ${currentUser}`;
    messageInput.focus();
    loadMessages();
}

// Login function
continueBtn.addEventListener('click', () => {
    const username = usernameInput.value.trim();
    if (username) {
        currentUser = username;
        localStorage.setItem('anonymousChatUser', username);
        showChatScreen();
        startMessagePolling();
    }
});

// Also allow Enter key to continue
usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        continueBtn.click();
    }
});

// Send message function
function sendMessage() {
    const text = messageInput.value.trim();
    if (text && currentUser) {
        const message = {
            sender: currentUser,
            text: text,
            timestamp: new Date().toISOString()
        };

        fetch(`${API_BASE}/api/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(message)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                messageInput.value = '';
                addMessageToUI(message, true);
            }
        })
        .catch(error => {
            console.error('Error sending message:', error);
            alert('Failed to send message. Please try again.');
        });
    }
}

// Send message on button click
sendBtn.addEventListener('click', sendMessage);

// Send message on Enter key
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Add message to UI
function addMessageToUI(message, isOwnMessage = false) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${isOwnMessage ? 'own' : 'other'}`;
    
    const time = new Date(message.timestamp).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
    });

    messageElement.innerHTML = `
        <div class="message-sender">${isOwnMessage ? 'You' : message.sender}</div>
        <div class="message-text">${message.text}</div>
        <div class="message-time">${time}</div>
    `;

    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Load messages from server
function loadMessages() {
    fetch(`${API_BASE}/api/messages`)
        .then(response => response.json())
        .then(messages => {
            messagesContainer.innerHTML = '';
            messages.forEach(message => {
                const isOwnMessage = message.sender === currentUser;
                addMessageToUI(message, isOwnMessage);
            });
        })
        .catch(error => {
            console.error('Error loading messages:', error);
        });
}

// Start polling for new messages
function startMessagePolling() {
    messagePollingInterval = setInterval(loadMessages, 2000); // Poll every 2 seconds
}

// Stop polling when page is hidden
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        clearInterval(messagePollingInterval);
    } else {
        startMessagePolling();
    }
});

// Initialize app
checkExistingUser();
