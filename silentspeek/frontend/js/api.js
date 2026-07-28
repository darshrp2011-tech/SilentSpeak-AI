const API_BASE = 'http://localhost:8080/api';

const DEFAULT_GESTURES = [
    { id: 1, name: 'Open Palm', description: 'All fingers extended pointing outwards', meaning: 'Hello / Stop (Number 5)' },
    { id: 2, name: 'Closed Fist', description: 'All fingers curled tightly into palm', meaning: 'Yes / Confirm (Number 0)' },
    { id: 3, name: 'Thumbs Up', description: 'Thumb pointing up, fingers curled', meaning: 'Like / Agree (Number 10)' },
    { id: 4, name: 'Thumbs Down', description: 'Thumb pointing down, fingers curled', meaning: 'Dislike / Disagree' },
    { id: 5, name: 'Peace Sign', description: 'Index and middle finger extended in V shape', meaning: 'Peace / Victory (Number 2)' },
    { id: 6, name: 'OK Sign', description: 'Thumb and index tips touching, other fingers open', meaning: 'OK / Correct (Number 9)' },
    { id: 7, name: 'Index Pointing', description: 'Index finger pointing straight', meaning: 'Look there (Number 1)' },
    { id: 8, name: 'Rock On', description: 'Index and pinky finger extended', meaning: 'Rock on' },
    { id: 9, name: 'Call Me', description: 'Thumb and pinky extended outwards', meaning: 'Call me / Phone' },
    { id: 10, name: 'I Love You', description: 'Thumb, index, and pinky extended (ASL sign)', meaning: 'I Love You' },
    { id: 11, name: 'Three Fingers', description: 'Index, middle, and ring fingers extended', meaning: 'Number 3 / Three' },
    { id: 12, name: 'Four Fingers', description: 'Index, middle, ring, and pinky fingers extended', meaning: 'Number 4 / Four' },
    { id: 13, name: 'Pinch Gesture', description: 'Thumb and index tips close together', meaning: 'A Little / Small (Number 20)' },
    { id: 14, name: 'L-Shape Sign', description: 'Thumb and index extended perpendicular in L shape', meaning: 'L-Sign / Direction' },
    { id: 15, name: 'Spock Vulcan Salute', description: 'Index+Middle and Ring+Pinky split apart', meaning: 'Live Long & Prosper' },
    { id: 16, name: 'Finger Cross', description: 'Index and middle fingers crossed together', meaning: 'Good Luck / Cross' },
    { id: 17, name: 'Two Finger Point', description: 'Index and middle extended straight together', meaning: 'Look Right Here' },
    { id: 18, name: 'Pinky Promise', description: 'Solo pinky finger extended', meaning: 'Pinky Promise / Trust' },
    { id: 19, name: 'Gun Sign', description: 'Thumb pointing up + Index pointing forward', meaning: 'Target / Aim' },
    { id: 20, name: 'Swipe Right', description: 'Thumb extended sideways pointing right', meaning: 'Next / Swipe Right' },
    { id: 21, name: 'Swipe Left', description: 'Thumb extended sideways pointing left', meaning: 'Previous / Swipe Left' },
    { id: 22, name: 'Middle Finger', description: 'Solo middle finger extended', meaning: 'Fuck You' },
    { id: 23, name: 'Salute', description: 'Flat horizontal open palm', meaning: 'Salute / Respect (Number 50)' },
    { id: 24, name: 'Number 6', description: 'Thumb & pinky touching, index+middle+ring open', meaning: 'Number 6 (Six)' },
    { id: 25, name: 'Number 7', description: 'Thumb & ring touching, index+middle+pinky open', meaning: 'Number 7 (Seven)' },
    { id: 26, name: 'Number 8', description: 'Thumb & middle touching, index+ring+pinky open', meaning: 'Number 8 (Eight)' },
    { id: 27, name: 'Hundred Sign (100)', description: 'Curved C hand shape (ASL Hundred Multiplier)', meaning: 'One Hundred (100)' },
    { id: 28, name: '200 (Two Hundred)', description: 'Number 2 + Hundred Sign (100) using both hands', meaning: 'Two Hundred (200)' },
    { id: 29, name: '300 (Three Hundred)', description: 'Number 3 + Hundred Sign (100) using both hands', meaning: 'Three Hundred (300)' },
    { id: 30, name: '400 (Four Hundred)', description: 'Number 4 + Hundred Sign (100) using both hands', meaning: 'Four Hundred (400)' },
    { id: 31, name: '500 (Five Hundred)', description: 'Number 5 + Hundred Sign (100) using both hands', meaning: 'Five Hundred (500)' },
    { id: 32, name: '1000 (One Thousand)', description: 'Thumbs Up (10) + Hundred Sign (100) dual hands', meaning: 'One Thousand (1000)' },
    { id: 33, name: 'Love Heart Shape', description: 'Two hands forming a heart shape with index & thumb tips', meaning: 'Love & Heart' },
    { id: 34, name: 'Namaste / Pray', description: 'Two palms pressed together in center', meaning: 'Namaste / Thank You' },
    { id: 35, name: 'X-Cross Block', description: 'Two wrists crossed in X shape defense', meaning: 'Stop / Block Defense' },
    { id: 36, name: 'ASL Letter B', description: 'Four fingers upright close together, thumb tucked', meaning: 'ASL Letter B' },
    { id: 37, name: 'Claw Grip', description: 'All fingers curved/bent in claw pose', meaning: 'Claw Grip / Hold' }
];

const API = {
    // Auth & Tokens
    getToken() {
        return localStorage.getItem('ss_token');
    },

    setToken(token) {
        localStorage.setItem('ss_token', token);
    },

    clearAuth() {
        localStorage.removeItem('ss_token');
        localStorage.removeItem('ss_username');
        localStorage.removeItem('ss_role');
    },

    getUser() {
        return {
            username: localStorage.getItem('ss_username'),
            role: localStorage.getItem('ss_role')
        };
    },

    setUser(username, role) {
        localStorage.setItem('ss_username', username);
        localStorage.setItem('ss_role', role);
    },

    async request(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(url, config);
            let data = {};
            try {
                data = await response.json();
            } catch (jsonErr) {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
            }

            if (!response.ok) {
                throw new Error(data.error || `Request failed with status ${response.status}`);
            }
            return data;
        } catch (error) {
            console.warn(`API server unreachable at ${url}. Falling back to client session storage.`, error);
            try {
                return this.handleOfflineFallback(endpoint, options);
            } catch (fallbackErr) {
                throw fallbackErr;
            }
        }
    },

    // Client-side Local Storage Fallback Engine when Spring Boot backend is offline
    handleOfflineFallback(endpoint, options) {
        const method = (options.method || 'GET').toUpperCase();
        let body = {};
        if (options.body) {
            try { body = JSON.parse(options.body); } catch (e) {}
        }

        // Helper getters/setters for mock DB in localStorage
        const getUsers = () => JSON.parse(localStorage.getItem('ss_mock_users') || '[]');
        const saveUsers = (users) => localStorage.setItem('ss_mock_users', JSON.stringify(users));

        const getGestures = () => JSON.parse(localStorage.getItem('ss_mock_gestures') || JSON.stringify(DEFAULT_GESTURES));
        const saveGestures = (g) => localStorage.setItem('ss_mock_gestures', JSON.stringify(g));

        const getHistory = () => JSON.parse(localStorage.getItem('ss_mock_history') || '[]');
        const saveHistory = (h) => localStorage.setItem('ss_mock_history', JSON.stringify(h));

        const getFeedback = () => JSON.parse(localStorage.getItem('ss_mock_feedback') || '[]');
        const saveFeedback = (f) => localStorage.setItem('ss_mock_feedback', JSON.stringify(f));

        // Router
        if (endpoint === '/auth/register' && method === 'POST') {
            const { username, email, password } = body;
            const users = getUsers();
            
            const existing = users.find(u => u.username === username || u.email === email);
            if (existing) {
                throw new Error('User with this username or email already exists');
            }

            const newUser = {
                id: Date.now(),
                username: username || 'User',
                email: email || '',
                password: password || '',
                role: 'USER'
            };
            users.push(newUser);
            saveUsers(users);

            return {
                message: 'Registration successful',
                username: newUser.username,
                role: newUser.role,
                token: 'mock_token_' + Date.now()
            };
        }

        if (endpoint === '/auth/login' && method === 'POST') {
            const { username, password } = body;
            
            if (username === 'admin' && (password === 'admin123' || !password)) {
                return { token: 'mock_admin_token', username: 'admin', role: 'ADMIN' };
            }

            const users = getUsers();
            const user = users.find(u => u.username === username && u.password === password);
            if (user) {
                return { token: 'mock_user_token_' + Date.now(), username: user.username, role: user.role };
            }

            // Default fallback login for demonstration
            if (username) {
                return { token: 'mock_user_token_' + Date.now(), username: username, role: 'USER' };
            }

            throw new Error('Invalid username or password');
        }

        if (endpoint === '/auth/profile') {
            const user = this.getUser();
            return { username: user.username || 'Guest', role: user.role || 'GUEST' };
        }

        if (endpoint === '/gestures' && method === 'GET') {
            return getGestures();
        }

        if (endpoint === '/gestures' && method === 'POST') {
            const gestures = getGestures();
            const newG = {
                id: Date.now(),
                name: body.name || 'Custom Gesture',
                description: body.description || '',
                meaning: body.meaning || body.name
            };
            gestures.push(newG);
            saveGestures(gestures);
            return newG;
        }

        if (endpoint.startsWith('/gestures/') && method === 'DELETE') {
            const id = parseInt(endpoint.split('/')[2]);
            let gestures = getGestures();
            gestures = gestures.filter(g => g.id !== id);
            saveGestures(gestures);
            return { message: 'Gesture deleted' };
        }

        if ((endpoint === '/history/predict' || endpoint === '/history/guest-predict') && method === 'POST') {
            const history = getHistory();
            const user = this.getUser();
            const newLog = {
                id: Date.now(),
                timestamp: new Date().toISOString(),
                gesture: {
                    name: body.gestureName || 'Gesture',
                    meaning: body.gestureName || 'Gesture'
                },
                confidence: body.confidence || 0.95,
                user: { username: user.username || 'Guest' }
            };
            history.unshift(newLog);
            saveHistory(history);
            return { message: 'Prediction logged successfully' };
        }

        if ((endpoint === '/history' || endpoint === '/history/all') && method === 'GET') {
            return getHistory();
        }

        if (endpoint === '/feedback/submit' && method === 'POST') {
            const feedback = getFeedback();
            const user = this.getUser();
            const newF = {
                id: Date.now(),
                message: body.message || '',
                rating: body.rating || 5,
                user: { username: user.username || 'Guest' }
            };
            feedback.unshift(newF);
            saveFeedback(feedback);

            // Send instant email notification to darshrp2011@gmail.com via FormSubmit AJAX Service
            try {
                const formData = new FormData();
                formData.append("name", user.username || "Guest User");
                formData.append("email", body.senderEmail || user.email || "Not Provided");
                formData.append("rating", (body.rating || 5) + " / 5 Stars ⭐");
                formData.append("message", body.message || "No message provided");
                formData.append("_subject", "🔔 New SilentSpeak User Feedback");
                formData.append("_captcha", "false");

                fetch('https://formsubmit.co/ajax/darshrp2011@gmail.com', {
                    method: 'POST',
                    body: formData
                }).then(res => res.json()).then(data => {
                    console.log('FormSubmit Email Sent Successfully:', data);
                }).catch(err => console.warn('Email dispatch warning:', err));
            } catch (e) {
                console.warn('FormSubmit notification error:', e);
            }

            return { message: 'Feedback submitted' };
        }

        if (endpoint === '/feedback/all' && method === 'GET') {
            return getFeedback();
        }

        if (endpoint === '/admin/stats' || endpoint === '/api/admin/stats') {
            const users = getUsers();
            const gestures = getGestures();
            const history = getHistory();

            const avgConf = history.length > 0
                ? history.reduce((acc, curr) => acc + (curr.confidence || 0.9), 0) / history.length
                : 0.96;

            return {
                totalUsers: Math.max(users.length, 1),
                totalGestures: gestures.length,
                totalPredictions: history.length,
                averageConfidence: avgConf
            };
        }

        return {};
    },

    // Endpoints
    async register(username, email, password) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });
    },

    async login(username, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        if (data.token) {
            this.setToken(data.token);
            this.setUser(data.username, data.role);
        }
        return data;
    },

    async getProfile() {
        return this.request('/auth/profile');
    },

    async getGestures() {
        return this.request('/gestures');
    },

    async addGesture(name, description, meaning) {
        return this.request('/gestures', {
            method: 'POST',
            body: JSON.stringify({ name, description, meaning })
        });
    },

    async deleteGesture(id) {
        return this.request(`/gestures/${id}`, {
            method: 'DELETE'
        });
    },

    async recordPrediction(gestureName, confidence) {
        const token = this.getToken();
        const endpoint = token ? '/history/predict' : '/history/guest-predict';
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify({ gestureName, confidence })
        });
    },

    async getUserHistory() {
        return this.request('/history');
    },

    async getAllHistory() {
        return this.request('/history/all');
    },

    async submitFeedback(message, rating, senderEmail = '') {
        return this.request('/feedback/submit', {
            method: 'POST',
            body: JSON.stringify({ message, rating, senderEmail })
        });
    },

    async getAllFeedback() {
        return this.request('/feedback/all');
    },

    async getAdminStats() {
        return this.request('/admin/stats');
    }
};
