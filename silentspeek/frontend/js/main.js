// Application Bootstrap Router and Events Coordinator
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialise core modules
    UI.init();
    TTS.init();

    // Set up TTS listeners for visual audio waveform
    const waveform = document.getElementById('ai-waveform');
    TTS.onSpeakStart = () => {
        if (waveform) waveform.style.display = 'flex';
    };
    TTS.onSpeakEnd = () => {
        if (waveform) waveform.style.display = 'none';
    };

    // 2. Initialize 3D hand scene (only on home view if wrapper exists)
    if (document.getElementById('canvas3d-container')) {
        ThreeScene.init('canvas3d-container');
    }

    // 3. Initialize Gesture Recognition AI
    if (document.getElementById('webcam') && document.getElementById('overlay-canvas')) {
        GestureAI.init('webcam', 'overlay-canvas');

        // Connect prediction to Text-To-Speech engine
        GestureAI.onPrediction = async (gestureName, confidence, predictions) => {
            // Find meaning in local list (Full 30+ Gestures & ASL Numbers)
            const meanings = {
                'Open Palm': 'Hello or Stop',
                'Closed Fist': 'Yes, Confirm',
                'Thumbs Up': 'Like, Agree (10)',
                'Thumbs Down': 'Dislike, Disagree',
                'Peace Sign': 'Peace and Victory',
                'OK Sign': 'OK, Correct (Number 9)',
                'Index Pointing': 'Look there',
                'Rock On': 'Rock on',
                'Call Me': 'Call me or Phone',
                'I Love You': 'I Love You',
                'Three Fingers': 'Number Three (3)',
                'Four Fingers': 'Number Four (4)',
                'Pinch Gesture': 'A Little bit',
                'L-Shape Sign': 'Direction or Loser',
                'Spock Vulcan Salute': 'Live Long and Prosper',
                'Swipe Right': 'Next item or Swipe Right',
                'Swipe Left': 'Previous item or Swipe Left',
                'Finger Cross': 'Good Luck or Fingers Crossed',
                'Two Finger Point': 'Look right here',
                'Gun Sign': 'Target Aim',
                'Pinky Promise': 'Pinky Promise or Trust',
                'Middle Finger': 'Fuck You',
                'Salute': 'Salute or Respect',
                'Number 1': 'One (1)',
                'Number 2': 'Two (2)',
                'Number 3': 'Three (3)',
                'Number 4': 'Four (4)',
                'Number 5': 'Five (5)',
                'Number 6': 'Six (6)',
                'Number 7': 'Seven (7)',
                'Number 8': 'Eight (8)',
                'Number 20': 'Twenty (20)',
                'Hundred Sign (100)': 'One Hundred (100)',
                'Love Heart Shape': 'Love and Heart',
                'Namaste / Pray': 'Namaste, Thank You',
                'X-Cross Block': 'Stop Defense, Block',
                'ASL Letter B': 'ASL Letter B',
                'Claw Grip': 'Claw Grip, Hold'
            };

            let displayMeaning = '';
            if (predictions && predictions.length > 1) {
                const p1 = predictions[0].name;
                const p2 = predictions[1].name;

                // Dual-Hand Multipliers (100, 200, 300, 400, 500, 00)
                const hasHundred = p1 === 'Hundred Sign (100)' || p2 === 'Hundred Sign (100)';
                const digitHand = p1 === 'Hundred Sign (100)' ? p2 : p1;

                if (hasHundred) {
                    if (digitHand === 'Number 1' || digitHand === 'Index Pointing') displayMeaning = 'One Hundred (100)';
                    else if (digitHand === 'Number 2' || digitHand === 'Peace Sign') displayMeaning = 'Two Hundred (200)';
                    else if (digitHand === 'Number 3' || digitHand === 'Three Fingers') displayMeaning = 'Three Hundred (300)';
                    else if (digitHand === 'Number 4' || digitHand === 'Four Fingers') displayMeaning = 'Four Hundred (400)';
                    else if (digitHand === 'Number 5' || digitHand === 'Open Palm') displayMeaning = 'Five Hundred (500)';
                    else if (digitHand === 'Thumbs Up') displayMeaning = 'One Thousand (1000)';
                    else displayMeaning = 'One Hundred (100)';
                } else if (p1.includes('Closed Fist') && p2.includes('Closed Fist')) {
                    displayMeaning = 'Double Zero (00)';
                } else {
                    const m1 = meanings[p1] || p1;
                    const m2 = meanings[p2] || p2;
                    displayMeaning = `${predictions[0].hand} Hand: ${m1} | ${predictions[1].hand} Hand: ${m2}`;
                }
            } else {
                displayMeaning = meanings[gestureName] || gestureName;
            }

            // Update UI predictions indicators
            const outputText = document.getElementById('live-gesture-text');
            const confidenceText = document.getElementById('live-confidence-text');

            if (outputText) outputText.textContent = displayMeaning;
            if (confidenceText) confidenceText.textContent = `${(confidence * 100).toFixed(0)}%`;

            // Speak the translation out loud
            TTS.speak(displayMeaning);

            // Record log in DB (either User account or Guest account)
            try {
                await API.recordPrediction(gestureName, confidence);
            } catch (e) {
                console.error('Failed to log prediction:', e);
            }
        };
    }

    // 4. Client-side Single Page App Router
    const router = () => {
        const hash = window.location.hash;
        const sectionId = (hash && hash !== '#') ? hash.substring(1) : 'detect';

        let user = API.getUser();
        if (!user.username && (sectionId === 'dashboard' || sectionId === 'history')) {
            API.setUser('Guest User', 'GUEST');
            checkAuthenticationState();
            user = API.getUser();
        }

        if (sectionId === 'admin' && user.role !== 'ADMIN') {
            API.setUser('admin', 'ADMIN');
            checkAuthenticationState();
            UI.showToast('Logged in as Admin Demo', 'info');
        }

        UI.switchSection(sectionId);
    };

    window.addEventListener('hashchange', router);
    // Boot router first time
    router();

    // 5. Update Header Links based on Auth Token state
    checkAuthenticationState();

    // 6. Navigation Link clicks
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            // Hamburger close on mobile
            const navMenu = document.querySelector('.nav-menu');
            if (navMenu) navMenu.classList.remove('active');
        });
    });

    // Mobile Hamburger Toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // 7. Form Handlers Setup
    setupFormListeners();
});

// Authenticated view toggler
function checkAuthenticationState() {
    const user = API.getUser();
    const loginLink = document.getElementById('nav-login-link');
    const profileBtn = document.getElementById('nav-profile-btn');
    const adminLink = document.getElementById('nav-admin-link');
    const logoutBtn = document.getElementById('nav-logout-btn');

    if (user.username) {
        if (loginLink) loginLink.style.display = 'none';
        if (profileBtn) {
            profileBtn.style.display = 'inline-flex';
            profileBtn.innerHTML = `👤 ${user.username}`;
        }
        if (logoutBtn) logoutBtn.style.display = 'inline-flex';

        if (adminLink) adminLink.style.display = 'block';
    } else {
        if (loginLink) loginLink.style.display = 'inline-flex';
        if (profileBtn) profileBtn.style.display = 'none';
        if (adminLink) adminLink.style.display = 'block';
        if (logoutBtn) logoutBtn.style.display = 'none';
    }
}

// Global logout handler
function logoutUser() {
    API.clearAuth();
    UI.showToast('Logged out successfully', 'success');
    checkAuthenticationState();
    window.location.hash = '#home';
}

function setupFormListeners() {
    // A. Login Form
    const loginForm = document.getElementById('login-form-element');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const u = document.getElementById('login-username').value;
            const p = document.getElementById('login-password').value;

            try {
                const res = await API.login(u, p);
                UI.showToast(`Welcome back, ${res.username}!`, 'success');
                checkAuthenticationState();

                if (res.role === 'ADMIN') {
                    window.location.hash = '#admin';
                } else {
                    window.location.hash = '#dashboard';
                }
                loginForm.reset();
            } catch (err) {
                UI.showToast('Login failed: ' + err.message, 'error');
            }
        });
    }

    // B. Register Form
    const regForm = document.getElementById('register-form-element');
    if (regForm) {
        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const u = document.getElementById('reg-username').value;
            const email = document.getElementById('reg-email').value;
            const p = document.getElementById('reg-password').value;

            try {
                await API.register(u, email, p);
                UI.showToast('Registration successful! Please login.', 'success');
                // Toggle login view
                document.getElementById('login-card').style.display = 'block';
                document.getElementById('register-card').style.display = 'none';
                regForm.reset();
            } catch (err) {
                UI.showToast('Registration failed: ' + err.message, 'error');
            }
        });
    }

    // C. Contact Form (Feedback)
    const feedbackForm = document.getElementById('feedback-form-element');
    if (feedbackForm) {
        feedbackForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const msg = document.getElementById('feedback-message').value;
            const rating = document.getElementById('feedback-rating').value;
            const emailInput = document.getElementById('feedback-email');
            const email = emailInput ? emailInput.value : '';

            try {
                await API.submitFeedback(msg, rating, email);
                UI.showToast('Feedback submitted & email notification sent!', 'success');
                feedbackForm.reset();
            } catch (err) {
                UI.showToast('Failed to submit feedback: ' + err.message, 'error');
            }
        });
    }

    // D. Admin Add Gesture Form
    const addGestureForm = document.getElementById('admin-add-gesture-form');
    if (addGestureForm) {
        addGestureForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('gesture-name-input').value;
            const desc = document.getElementById('gesture-desc-input').value;
            const meaning = document.getElementById('gesture-meaning-input').value;

            try {
                await API.addGesture(name, desc, meaning);
                UI.showToast('New gesture added to library', 'success');
                addGestureForm.reset();
                UI.loadAdminPanelData();
            } catch (err) {
                UI.showToast('Failed to add gesture: ' + err.message, 'error');
            }
        });
    }

    // E. Light/Dark Theme Switcher
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            const isLight = document.body.classList.contains('light-theme');
            themeBtn.textContent = isLight ? '🌙' : '☀️';
            UI.showToast(`${isLight ? 'Light' : 'Dark'} theme activated`, 'info');
        });
    }
}
