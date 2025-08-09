const { GoogleGenerativeAI } = require("@google/generative-ai");

const API_KEY = 'AIzaSyBF8I2Kh2lGZ5eb8poS2Ei6qgo-8kU-SAY';

async function testGemini() {
    try {
        console.log('Testing Gemini API with key:', API_KEY.substring(0, 10) + '...');
        
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
        
        const prompt = "Hello, can you help me with anxiety?";
        console.log('Sending prompt:', prompt);
        
        const result = await model.generateContent(prompt);
        const response = result.response.text();
        
        console.log('Success! Response:', response.substring(0, 100) + '...');
        
    } catch (error) {
        console.error('Error testing Gemini API:', error.message);
        console.error('Full error:', error);
    }
}

testGemini(); 