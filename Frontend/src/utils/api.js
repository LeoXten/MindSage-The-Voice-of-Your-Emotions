import axios from 'axios';

// Backend API base URL
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add request interceptor to inject auth token
api.interceptors.request.use(
    async (config) => {
        try {
            const userData = localStorage.getItem('mindsage_user');
            if (userData) {
                const user = JSON.parse(userData);
                if (user && user.token) {
                    config.headers.Authorization = `Bearer ${user.token}`;
                }
            }
        } catch (error) {
            console.error('Error setting auth token:', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add response interceptor for error handling
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        console.error('API Error:', {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });
        
        // Handle specific error cases
        if (error.response?.status === 401) {
            console.error('Authentication failed - redirecting to login');
            // Clear invalid token
            localStorage.removeItem('mindsage_user');
            // Redirect to auth page
            window.location.href = '/auth';
        }
        
        return Promise.reject(error);
    }
);

// Health check
export const checkBackendHealth = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/health`, { timeout: 5000 });
        return response.data;
    } catch (error) {
        console.error('Backend health check failed:', error.message);
        return {
            status: 'ERROR',
            message: 'Backend not reachable',
            error: error.message
        };
    }
};

// Journal API methods
export const journalAPI = {
    // Get all journals for current user
    getJournals: () => api.get('/journals'),
    
    // Create a new journal
    createJournal: (journalData) => api.post('/journals', journalData),
    
    // Update a journal
    updateJournal: (id, journalData) => api.put(`/journals/${id}`, journalData),
    
    // Delete a journal
    deleteJournal: (id) => api.delete(`/journals/${id}`),
    
    // Get single journal
    getJournal: (id) => api.get(`/journals/${id}`)
};

// User API methods
export const userAPI = {
    // Initialize user in MongoDB
    initializeUser: (userData) => api.post('/users/initialize', userData),
    
    // Get user profile
    getUserProfile: () => api.get('/users/profile')
};

// Test endpoints (for development)
export const testAPI = {
    // Test journal creation (no auth required)
    testJournal: (journalData) => api.post('/test/journal', journalData),
    
    // Memory store operations
    getMemoryJournals: () => api.get('/memory/journals'),
    createMemoryJournal: (journalData) => api.post('/memory/journals', journalData)
};


// ML Analysis API methods
export const mlAPI = {
    // Analyze text with ML model
    analyzeText: (text) => {
        return axios.post('http://localhost:5001/analyze', { text }, {
            timeout: 15000, // Longer timeout for ML processing
            headers: {
                'Content-Type': 'application/json'
            }
        });
    },
    
    // Check ML server health
    checkMLHealth: () => {
        return axios.get('http://localhost:5001/health', { timeout: 5000 });
    }
};

export default api;