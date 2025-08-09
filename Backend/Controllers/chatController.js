const chatService = require('../services/chatService');

const chatController = {
    async chat(req, res) {
        try {
            console.log('Received chat request:', req.body);
            const { message } = req.body;
            
            if (!message) {
                console.log('No message provided');
                return res.status(400).json({ error: 'Message is required' });
            }

            // Process message through chat service
            const result = await chatService.processMessage(message);
            
            console.log('Generated response length:', result.response.length);
            return res.json(result);

        } catch (error) {
            console.error('Chat controller error:', error);
            
            // Handle specific error types
            if (error.status === 429) {
                return res.status(429).json({ error: error.message });
            }
            
            return res.status(error.status || 500).json({ 
                error: error.message || 'Internal server error' 
            });
        }
    }
};

module.exports = chatController;
