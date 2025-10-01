document.addEventListener('DOMContentLoaded', function() {
    const chatMessages = document.getElementById('chatMessages');
    const userInput = document.getElementById('userInput');
    const sendButton = document.getElementById('sendButton');
    
    // Focus on input field when page loads
    userInput.focus();
    
    // Function to add a message to the chat
    // Function to add a message to the chat
function addMessage(text, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const paragraph = document.createElement('div');

    if (isUser) {
        // User messages stay as plain text
        paragraph.textContent = text;
    } else {
        // Bot messages get rendered as Markdown (with code formatting)
        paragraph.innerHTML = marked.parse(text);
    }

    contentDiv.appendChild(paragraph);
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
    
    // Function to show typing indicator
    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message';
        typingDiv.id = 'typingIndicator';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const typingContainer = document.createElement('div');
        typingContainer.className = 'typing-indicator';
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'typing-dot';
            typingContainer.appendChild(dot);
        }
        
        contentDiv.appendChild(typingContainer);
        typingDiv.appendChild(contentDiv);
        chatMessages.appendChild(typingDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    // Function to remove typing indicator
    function removeTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }
    
    // Function to send message to backend
    async function sendMessageToBackend(message) {
        try {
            // Show typing indicator
            showTypingIndicator();
            
            // Send the message to your Python backend
            const response = await fetch('http://localhost:5000/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: message })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Remove typing indicator
            removeTypingIndicator();
            
            // Add the bot's response to the chat
            addMessage(data.response, false);
        } catch (error) {
            console.error('Error:', error);
            
            // Remove typing indicator
            removeTypingIndicator();
            
            // Show error message
            addMessage("Sorry, I'm having trouble connecting to the server. Please make sure your backend is running.", false);
        }
    }
    
    // Function to handle user message
    function handleUserMessage() {
        const message = userInput.value.trim();
        
        if (message === '') return;
        
        // Add user message to chat
        addMessage(message, true);
        
        // Clear input field
        userInput.value = '';
        
        // Check if user wants to exit
        if (message.toLowerCase() === 'exit') {
            addMessage("Goodbye! Feel free to come back if you have more questions.", false);
            userInput.disabled = true;
            sendButton.disabled = true;
            return;
        }
        
        // Send message to backend
        sendMessageToBackend(message);
    }
    
    // Event listeners
    sendButton.addEventListener('click', handleUserMessage);
    
    userInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleUserMessage();
        }
    });
});