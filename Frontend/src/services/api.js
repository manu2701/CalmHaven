const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

class ApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };

        // Add auth token if available
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                // Handle specific error types
                if (response.status === 429) {
                    throw new Error(data.error || 'Rate limit exceeded. Please try again in a moment.');
                }
                if (response.status === 500) {
                    throw new Error(data.error || 'Server error. Please try again later.');
                }
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API request failed:', error);
            
            // Handle network errors
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Network error. Please check your connection and try again.');
            }
            
            // Re-throw the error with the original message
            throw error;
        }
    }

    // Chat API
    async sendChatMessage(message) {
        return this.request('/chat', {
            method: 'POST',
            body: JSON.stringify({ message }),
        });
    }

    // Auth API
    async login(credentials) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
    }

    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    }

    // Todo API
    async generateTodos() {
        return this.request('/todos/generate', {
            method: 'POST',
        });
    }

    async getTodos() {
        return this.request('/todos');
    }

    async updateTodo(id, updates) {
        return this.request(`/todos/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates),
        });
    }

    // Health check
    async healthCheck() {
        return this.request('/health');
    }
}

export default new ApiService(); 