import React, { useState, useRef, useEffect, useCallback } from 'react';
import apiService from '../services/api';
import './Chatbot.css';

const INITIAL_MESSAGE = {
    text: "Hi, I'm here to support you with PTSD, trauma, and related concerns. You can talk to me about:\n\n" +
          "• Coping with symptoms and triggers\n" +
          "• Managing anxiety and flashbacks\n" +
          "• Finding support resources\n" +
          "• Understanding PTSD and trauma\n" +
          "• Dealing with difficult emotions\n\n" +
          "How can I help you today?",
    sender: 'bot'
};

const CRISIS_MESSAGE = "I'm having trouble connecting right now. If you need immediate support, please call 988.";

function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([INITIAL_MESSAGE]);
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    // Focus input when chat opens
    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const toggleChat = useCallback(() => {
        setIsOpen(prev => !prev);
        setError(null);
    }, []);

    const handleInputChange = useCallback((e) => {
        setInputMessage(e.target.value);
        setError(null);
    }, []);

    const addMessage = useCallback((message) => {
        setMessages(prev => [...prev, message]);
    }, []);

    const getErrorMessage = useCallback((error) => {
        if (error.message.includes('Rate limit') || error.message.includes('quota')) {
            return "I'm currently experiencing high demand. Please try again in a few moments. If you need immediate support, please contact the Crisis Hotline at 988.";
        }
        if (error.message.includes('Network error') || error.message.includes('fetch')) {
            return "Connection error. Please check your internet connection and try again.";
        }
        if (error.message.includes('Server error') || error.message.includes('500')) {
            return "Server is temporarily unavailable. Please try again in a moment.";
        }
        return error.message || CRISIS_MESSAGE;
    }, []);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        if (!inputMessage.trim() || isLoading) return;

        const userMessage = { text: inputMessage.trim(), sender: 'user' };
        addMessage(userMessage);
        setInputMessage('');
        setIsTyping(true);
        setIsLoading(true);
        setError(null);

        try {
            const data = await apiService.sendChatMessage(userMessage.text);

            // Add bot response after a small delay to simulate typing
            setTimeout(() => {
                addMessage({ 
                    text: data.response, 
                    sender: 'bot' 
                });
                setIsTyping(false);
                setIsLoading(false);
            }, 500);

        } catch (error) {
            console.error('Chat error:', error);
            setTimeout(() => {
                const errorMessage = getErrorMessage(error);
                addMessage({ 
                    text: errorMessage, 
                    sender: 'bot',
                    isError: true
                });
                setIsTyping(false);
                setIsLoading(false);
                setError(errorMessage);
            }, 500);
        }
    }, [inputMessage, isLoading, addMessage, getErrorMessage]);

    const handleKeyPress = useCallback((e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    }, [handleSubmit]);

    const isSubmitDisabled = !inputMessage.trim() || isLoading;

    return (
        <div className="chatbot-container">
            <button 
                className="chat-toggle" 
                onClick={toggleChat}
                aria-label={isOpen ? 'Close chat' : 'Open chat'}
            >
                {isOpen ? '✕' : '💭 Chat Support'}
            </button>
            
            {isOpen && (
                <div className="chat-window">
                    <div className="chat-header">
                        <h3>CalmHaven Support</h3>
                        <p className="chat-subtitle">PTSD & Trauma Support</p>
                    </div>
                    
                    <div className="messages-container">
                        {messages.map((msg, index) => (
                            <div 
                                key={index} 
                                className={`message ${msg.sender} ${msg.isError ? 'error' : ''}`}
                            >
                                {msg.text.split('\n').map((line, i) => (
                                    <p key={i}>{line}</p>
                                ))}
                            </div>
                        ))}
                        {isTyping && (
                            <div className="message bot typing">
                                <div className="typing-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                    
                    {error && (
                        <div className="chat-error">
                            <p>⚠️ {error}</p>
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit} className="chat-input-container">
                        <textarea
                            ref={inputRef}
                            value={inputMessage}
                            onChange={handleInputChange}
                            onKeyPress={handleKeyPress}
                            placeholder="Type your message here..."
                            rows="1"
                            disabled={isLoading}
                            maxLength={1000}
                        />
                        <button 
                            type="submit" 
                            disabled={isSubmitDisabled}
                            aria-label="Send message"
                        >
                            {isLoading ? 'Sending...' : 'Send'}
                        </button>
                    </form>

                    <div className="chat-footer">
                        <p>For immediate crisis support:</p>
                        <p className="crisis-number">Call 988</p>
                        <p>Available 24/7</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Chatbot;