const { GoogleGenerativeAI } = require("@google/generative-ai");
const config = require('../config');

class ChatService {
    constructor() {
        this.genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);
        this.model = this.genAI.getGenerativeModel({ model: config.GEMINI_MODEL || 'gemini-1.5-pro' });
        this.requestCount = 0;
        this.lastResetTime = Date.now();
        
        // PTSD and trauma-specific keywords and phrases
        this.relevantKeywords = {
            symptoms: [
                'flashback', 'nightmare', 'panic attack', 'anxiety', 'hypervigilance',
                'startle', 'avoidance', 'numbness', 'detachment', 'memory loss',
                'concentration', 'sleep', 'insomnia', 'irritable', 'angry outburst'
            ],
            triggers: [
                'trigger', 'reminded', 'memory', 'sound', 'smell', 'sight',
                'loud noise', 'crowd', 'firework', 'accident', 'news', 'movie'
            ],
            traumaTypes: [
                'accident', 'assault', 'abuse', 'violence', 'combat', 'war',
                'disaster', 'emergency', 'death', 'loss', 'medical', 'surgery'
            ],
            emotions: [
                'scared', 'afraid', 'terrified', 'anxious', 'panicked', 'overwhelmed',
                'helpless', 'hopeless', 'guilty', 'ashamed', 'angry', 'numb'
            ],
            treatment: [
                'therapy', 'counseling', 'treatment', 'medication', 'support group',
                'psychiatrist', 'psychologist', 'mental health', 'professional help'
            ],
            coping: [
                'cope', 'coping', 'grounding', 'breathing', 'meditation', 'mindfulness',
                'exercise', 'self-care', 'calm', 'relax', 'safe place', 'support'
            ]
        };
    }

    // Rate limiting check
    checkRateLimit() {
        const now = Date.now();
        if (now - this.lastResetTime > 60000) { // Reset every minute
            this.requestCount = 0;
            this.lastResetTime = now;
        }
        
        if (this.requestCount >= (config.CHAT_RATE_LIMIT_PER_MINUTE || 10)) {
            throw new Error('Rate limit exceeded. Please try again in a moment.');
        }
        
        this.requestCount++;
    }

    // Validate message
    validateMessage(message) {
        if (!message || typeof message !== 'string') {
            throw new Error('Message is required and must be a string');
        }
        
        if (message.length > (config.CHAT_MAX_MESSAGE_LENGTH || 1000)) {
            throw new Error(`Message too long. Maximum length is ${config.CHAT_MAX_MESSAGE_LENGTH || 1000} characters`);
        }
        
        return message.trim();
    }

    // Check if message is relevant to PTSD or trauma
    isRelevantTopic(message) {
        const lowercaseMsg = message.toLowerCase();
        
        // Check for greetings (only allow initial contact)
        if (/^(hi|hello|hey|good\s+(morning|evening|afternoon)|how\s+are\s+you)$/i.test(lowercaseMsg)) {
            return true;
        }

        // Check for emotional expressions
        const emotionalPatterns = [
            /\b(i'?m|i\s+am|i\s+feel)\s+(feeling\s+)?(scared|afraid|terrified|anxious|panicked|overwhelmed|helpless|hopeless|guilty|ashamed|angry|numb)\b/i,
            /\b(can'?t|having|having\s+trouble|difficulty)\s+(sleep|focus|concentrate|remember|cope|deal|handle)\b/i,
            /\b(need|want|looking\s+for)\s+(help|support|advice|guidance|someone\s+to\s+talk)\b/i
        ];

        if (emotionalPatterns.some(pattern => pattern.test(lowercaseMsg))) {
            return true;
        }

        // Check for PTSD-specific keywords
        return Object.values(this.relevantKeywords).some(category =>
            category.some(keyword => lowercaseMsg.includes(keyword))
        );
    }

    // Generate trauma-informed prompt
    generatePrompt(message) {
        return `You are CalmHaven's trauma-informed AI assistant, specifically trained for PTSD and trauma support. Respond to: "${message}"

Key Guidelines:
1. ONLY discuss PTSD, trauma, and directly related mental health topics
2. Use trauma-informed principles:
   - Emphasize safety and trust
   - Recognize the impact of trauma
   - Support empowerment and choice
   - Be culturally sensitive
3. For crisis signs:
   - Express immediate concern
   - Provide crisis hotline numbers
   - Encourage professional help
4. When discussing symptoms:
   - Normalize the experience
   - Validate feelings
   - Suggest grounding techniques
5. For trauma memories:
   - Acknowledge the difficulty
   - Focus on present safety
   - Offer simple coping strategies
6. Language guidelines:
   - Use gentle, non-judgmental terms
   - Avoid graphic details
   - Be clear but sensitive
7. Always include:
   - Validation of feelings
   - Hope for recovery
   - Emphasis on professional support

Remember: You're providing support, not therapy. Keep responses warm, hopeful, and focused on safety and coping.`;
    }

    // Clean response text
    cleanResponse(response) {
        return response
            .replace(/^(Response:|Answer:|AI:|Assistant:)/i, '')
            .replace(/^As an AI assistant,?/i, '')
            .trim();
    }

    // Add crisis resources if needed
    addCrisisResources(message, response) {
        if (/\b(suicid|kill|harm|die|end.*life|can'?t\s+go\s+on)\b/i.test(message)) {
            return response + "\n\nIf you're in immediate crisis:\n" +
                      "🆘 National Crisis Hotline (24/7): 988\n" +
                      "🆘 Crisis Text Line: Text HOME to 741741\n" +
                      "Please reach out - help is always available.";
        }
        return response;
    }

    // Generate fallback responses when API is unavailable
    generateFallbackResponse(message) {
        const lowercaseMsg = message.toLowerCase();
        
        // Crisis detection
        if (/\b(suicid|kill|harm|die|end.*life|can'?t\s+go\s+on)\b/i.test(lowercaseMsg)) {
            return {
                response: "I'm here to listen and support you. Your feelings are valid, and you don't have to face this alone.\n\n" +
                         "🆘 **Immediate Support Available:**\n" +
                         "• National Crisis Hotline (24/7): 988\n" +
                         "• Crisis Text Line: Text HOME to 741741\n" +
                         "• Emergency Services: 911\n\n" +
                         "Please reach out to one of these resources right now. You matter, and help is available."
            };
        }
        
        // Exercise and physical activity
        if (/\b(exercis|workout|physical|movement|walk|run|yoga|meditation)\b/i.test(lowercaseMsg)) {
            return {
                response: "Physical activity can be incredibly helpful for PTSD recovery! Here are some gentle options:\n\n" +
                         "🏃‍♀️ **Low-Impact Activities:**\n" +
                         "• Walking in nature\n" +
                         "• Gentle yoga or stretching\n" +
                         "• Swimming or water exercises\n" +
                         "• Tai chi or qigong\n\n" +
                         "🧘‍♀️ **Mind-Body Practices:**\n" +
                         "• Deep breathing exercises\n" +
                         "• Progressive muscle relaxation\n" +
                         "• Guided meditation\n" +
                         "• Mindful movement\n\n" +
                         "Start slowly and listen to your body. Even 10 minutes a day can make a difference!"
            };
        }
        
        // Anxiety and stress
        if (/\b(anxious|anxiety|stressed|overwhelmed|panic|scared|afraid)\b/i.test(lowercaseMsg)) {
            return {
                response: "I understand anxiety can feel overwhelming. Here are some immediate grounding techniques:\n\n" +
                         "🌬️ **Quick Breathing Exercise:**\n" +
                         "• Breathe in for 4 counts\n" +
                         "• Hold for 4 counts\n" +
                         "• Breathe out for 4 counts\n" +
                         "• Repeat 5 times\n\n" +
                         "🎯 **5-4-3-2-1 Grounding:**\n" +
                         "• 5 things you can see\n" +
                         "• 4 things you can touch\n" +
                         "• 3 things you can hear\n" +
                         "• 2 things you can smell\n" +
                         "• 1 thing you can taste\n\n" +
                         "Remember: This feeling will pass. You're safe right now."
            };
        }
        
        // Sleep issues
        if (/\b(sleep|insomnia|nightmare|flashback|dream)\b/i.test(lowercaseMsg)) {
            return {
                response: "Sleep difficulties are common with PTSD. Here are some helpful strategies:\n\n" +
                         "🌙 **Sleep Hygiene Tips:**\n" +
                         "• Create a consistent bedtime routine\n" +
                         "• Keep your bedroom cool and dark\n" +
                         "• Avoid screens 1 hour before bed\n" +
                         "• Try relaxation techniques\n\n" +
                         "💭 **For Nightmares/Flashbacks:**\n" +
                         "• Remind yourself you're safe now\n" +
                         "• Use grounding techniques\n" +
                         "• Consider keeping a journal\n" +
                         "• Practice imagery rehearsal therapy\n\n" +
                         "If sleep problems persist, please consult a mental health professional."
            };
        }
        
        // General PTSD symptoms
        if (/\b(trigger|reminded|memory|avoid|numb|detached|ptsd|trauma)\b/i.test(lowercaseMsg)) {
            return {
                response: "What you're experiencing is a normal response to trauma. Here's what might help:\n\n" +
                         "🛡️ **Coping Strategies:**\n" +
                         "• Recognize your triggers\n" +
                         "• Practice self-compassion\n" +
                         "• Use grounding techniques\n" +
                         "• Connect with support systems\n\n" +
                         "💪 **Remember:**\n" +
                         "• Your feelings are valid\n" +
                         "• Recovery is possible\n" +
                         "• Professional help is available\n\n" +
                         "Consider reaching out to a trauma-informed therapist."
            };
        }
        
        // Therapy and treatment questions
        if (/\b(therap|treatment|counsel|psycholog|psychiatr|medication|help)\b/i.test(lowercaseMsg)) {
            return {
                response: "Getting professional help is a brave and important step. Here are some options:\n\n" +
                         "👨‍⚕️ **Types of Therapy for PTSD:**\n" +
                         "• Cognitive Behavioral Therapy (CBT)\n" +
                         "• Eye Movement Desensitization (EMDR)\n" +
                         "• Prolonged Exposure Therapy\n" +
                         "• Trauma-Focused Therapy\n\n" +
                         "🔍 **Finding a Therapist:**\n" +
                         "• Ask your doctor for referrals\n" +
                         "• Check Psychology Today's therapist finder\n" +
                         "• Contact local mental health organizations\n" +
                         "• Look for trauma-informed specialists\n\n" +
                         "Remember: It's okay to try different therapists until you find the right fit."
            };
        }
        
        // Greetings and general support
        if (/^(hi|hello|hey|good\s+(morning|evening|afternoon)|how\s+are\s+you)$/i.test(lowercaseMsg)) {
            return {
                response: "Hello! I'm here to support you with PTSD, trauma, and related concerns.\n\n" +
                         "I can help you with:\n" +
                         "• Understanding PTSD symptoms\n" +
                         "• Coping with anxiety and stress\n" +
                         "• Managing triggers and flashbacks\n" +
                         "• Finding support resources\n" +
                         "• Grounding techniques\n" +
                         "• Exercise and wellness tips\n\n" +
                         "How can I support you today?"
            };
        }
        
        // Questions about symptoms
        if (/\b(symptom|sign|feel|experienc|happen)\b/i.test(lowercaseMsg)) {
            return {
                response: "PTSD symptoms can vary from person to person. Common symptoms include:\n\n" +
                         "😰 **Intrusion Symptoms:**\n" +
                         "• Flashbacks and nightmares\n" +
                         "• Intrusive thoughts\n" +
                         "• Physical reactions to reminders\n\n" +
                         "🚫 **Avoidance:**\n" +
                         "• Avoiding places, people, or activities\n" +
                         "• Avoiding thoughts or feelings\n\n" +
                         "😤 **Arousal & Reactivity:**\n" +
                         "• Hypervigilance\n" +
                         "• Irritability or anger\n" +
                         "• Difficulty sleeping\n" +
                         "• Startle response\n\n" +
                         "💭 **Cognition & Mood:**\n" +
                         "• Negative thoughts\n" +
                         "• Memory problems\n" +
                         "• Feeling detached\n\n" +
                         "If these symptoms persist, consider professional help."
            };
        }
        
        // Default supportive response
        return {
            response: "I'm here to listen and support you. While I'm experiencing some technical difficulties, I want you to know:\n\n" +
                     "💙 **You're not alone** in your journey\n" +
                     "💪 **Recovery is possible** with the right support\n" +
                     "🛡️ **Your feelings are valid** and understandable\n\n" +
                     "I can help with:\n" +
                     "• PTSD symptoms and coping strategies\n" +
                     "• Anxiety and stress management\n" +
                     "• Sleep and nightmare issues\n" +
                     "• Finding professional help\n" +
                     "• Exercise and wellness tips\n\n" +
                     "For immediate support:\n" +
                     "• Crisis Hotline: 988\n" +
                     "• Crisis Text Line: Text HOME to 741741\n\n" +
                     "What would you like to know more about?"
        };
    }

    // Main chat method
    async processMessage(message) {
        let validatedMessage;
        
        try {
            // Rate limiting
            this.checkRateLimit();
            
            // Validate message
            validatedMessage = this.validateMessage(message);
            
            // Check relevance
            if (!this.isRelevantTopic(validatedMessage)) {
                return {
                    response: "I'm here specifically to help with PTSD, trauma, and related mental health concerns. While I can't provide information about other topics, I'm ready to support you with:\n\n- Understanding PTSD and trauma\n- Coping with symptoms and triggers\n- Finding support and resources\n- Managing anxiety and stress\n- Dealing with flashbacks or nightmares\n\nPlease feel free to ask about any of these topics, and I'll do my best to help."
                };
            }

            // Generate prompt
            const prompt = this.generatePrompt(validatedMessage);
            
            // Call Gemini API
            const result = await this.model.generateContent(prompt);
            let response = this.cleanResponse(result.response.text());
            
            // Add crisis resources if needed
            response = this.addCrisisResources(validatedMessage, response);
            
            return { response };
            
        } catch (error) {
            console.error('Chat service error:', error);
            
            // Handle rate limiting and API errors with fallback responses
            if (error.status === 429 || error.message.includes('Rate limit') || error.message.includes('quota')) {
                console.log('Using fallback response due to rate limiting');
                return this.generateFallbackResponse(validatedMessage || message);
            }
            
            // For other errors, also use fallback
            console.log('Using fallback response due to API error');
            return this.generateFallbackResponse(validatedMessage || message);
        }
    }
}

module.exports = new ChatService(); 