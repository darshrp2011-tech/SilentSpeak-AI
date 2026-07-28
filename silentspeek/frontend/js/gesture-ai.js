// MediaPipe Hands AI Classifier Wrapper
const GestureAI = {
    hands: null,
    camera: null,
    videoElement: null,
    canvasElement: null,
    canvasCtx: null,
    isDetecting: false,
    onPrediction: null, // Callback(gestureName, confidence)
    lastPredictionTime: 0,
    predictionThrottleMs: 1200, // Debounce speak
    consecutiveFrames: {}, // To smooth predictions
    requiredFrames: 8,

    showCameraError(msg) {
        const errorContainer = document.getElementById('camera-error-msg');
        const errorText = document.getElementById('camera-error-text');
        if (errorContainer && errorText) {
            errorText.textContent = msg;
            errorContainer.style.display = 'flex';
        }
    },

    hideCameraError() {
        const errorContainer = document.getElementById('camera-error-msg');
        if (errorContainer) {
            errorContainer.style.display = 'none';
        }
    },

    async loadMediaPipeScripts() {
        if (typeof Hands !== 'undefined') return true;

        const loadScript = (src) => new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.crossOrigin = 'anonymous';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });

        try {
            if (typeof Hands === 'undefined') {
                await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
            }
            return typeof Hands !== 'undefined';
        } catch (e) {
            console.error('Failed to load MediaPipe script fallback:', e);
            return false;
        }
    },

    async init(videoId, canvasId) {
        this.videoElement = document.getElementById(videoId);
        this.canvasElement = document.getElementById(canvasId);
        if (!this.videoElement || !this.canvasElement) return false;

        this.canvasCtx = this.canvasElement.getContext('2d');

        if (typeof Hands === 'undefined') {
            await this.loadMediaPipeScripts();
        }

        if (typeof Hands === 'undefined') {
            console.warn('MediaPipe Hands library not loaded');
            return false;
        }

        if (!this.hands) {
            try {
                this.hands = new Hands({
                    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
                });

                this.hands.setOptions({
                    maxNumHands: 2,
                    modelComplexity: 1,
                    minDetectionConfidence: 0.6,
                    minTrackingConfidence: 0.6
                });

                this.hands.onResults((results) => this.onHandResults(results));
            } catch (err) {
                console.error('Error instantiating Hands:', err);
                return false;
            }
        }
        return true;
    },
    stop() {
        this.isDetecting = false;
        if (this.videoElement && this.videoElement.srcObject) {
            try {
                const tracks = this.videoElement.srcObject.getTracks();
                tracks.forEach(track => track.stop());
            } catch (e) {
                console.warn('Error stopping video tracks:', e);
            }
            this.videoElement.srcObject = null;
        }
    },

    animFrameId: null,

    latestLandmarks: null,
    latestHandedness: null,
    isProcessingFrame: false,

    async start() {
        this.hideCameraError();

        // 1. Check environment constraints (file:// protocol & Secure Contexts)
        if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
            const msg = 'Camera access is restricted over file:// URLs in modern browsers. Please run a local web server (e.g. Live Server or "npx serve") and access via http://localhost.';
            this.showCameraError(msg);
            throw new Error(msg);
        }

        if (typeof window !== 'undefined' && !window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
            const msg = 'Camera access requires a Secure Context (HTTPS or http://localhost).';
            this.showCameraError(msg);
            throw new Error(msg);
        }

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            const msg = 'Webcam access (navigator.mediaDevices) is not supported by your browser or environment.';
            this.showCameraError(msg);
            throw new Error(msg);
        }

        // 2. Ensure elements and MediaPipe Hands are initialized
        const initialized = await this.init('webcam', 'overlay-canvas');
        if (!initialized) {
            const msg = 'MediaPipe AI library is loading or blocked by network. Please verify your internet connection.';
            this.showCameraError(msg);
            throw new Error(msg);
        }

        this.isDetecting = true;
        this.consecutiveFrames = {};
        this.latestLandmarks = null;
        this.latestHandedness = null;

        // Acquire HTML5 getUserMedia camera stream
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
            });
            this.videoElement.srcObject = stream;
            
            await new Promise((resolve) => {
                if (this.videoElement.readyState >= 1) {
                    resolve();
                } else {
                    this.videoElement.onloadedmetadata = () => resolve();
                }
            });

            await this.videoElement.play();

            // 1. Immediate continuous 60fps video canvas preview loop
            this.startRenderLoop();

            // 2. Asynchronous background AI inference frame loop
            this.startProcessingLoop();

            return true;
        } catch (err) {
            console.error('Camera stream error:', err);
            this.isDetecting = false;
            let msg = err.message || 'Camera permission denied or camera unavailable.';
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                msg = 'Camera permission was denied. Please allow camera access in your browser settings and try again.';
            } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                msg = 'No camera device found on your system. Please attach a webcam.';
            } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
                msg = 'Camera is currently in use by another application.';
            }
            this.showCameraError(msg);
            throw new Error(msg);
        }
    },

    startProcessingLoop() {
        const process = async () => {
            if (!this.isDetecting) return;
            if (!this.isProcessingFrame && this.hands && this.videoElement && this.videoElement.readyState >= 2) {
                this.isProcessingFrame = true;
                try {
                    await this.hands.send({ image: this.videoElement });
                } catch (e) {
                    console.warn('MediaPipe send error:', e);
                } finally {
                    this.isProcessingFrame = false;
                }
            }
            if (this.isDetecting) {
                setTimeout(process, 40); // ~25 AI passes/sec
            }
        };
        process();
    },

    startRenderLoop() {
        const render = () => {
            if (!this.isDetecting) return;

            if (this.canvasCtx && this.canvasElement && this.videoElement && this.videoElement.readyState >= 2) {
                this.canvasCtx.save();
                this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);

                // Mirror canvas horizontally for natural video feel
                this.canvasCtx.translate(this.canvasElement.width, 0);
                this.canvasCtx.scale(-1, 1);

                // Draw live camera feed
                this.canvasCtx.drawImage(this.videoElement, 0, 0, this.canvasElement.width, this.canvasElement.height);

                // Draw hand landmark overlay if available for all detected hands
                if (this.latestLandmarks && Array.isArray(this.latestLandmarks)) {
                    this.latestLandmarks.forEach((handLm, index) => {
                        const handednessObj = this.latestHandedness ? this.latestHandedness[index] : null;
                        const label = handednessObj ? handednessObj.label : (index === 0 ? 'Left' : 'Right');
                        this.drawHandOverlay(handLm, label, index);
                    });
                }

                this.canvasCtx.restore();
            }

            if (this.isDetecting) {
                this.animFrameId = requestAnimationFrame(render);
            }
        };
        this.animFrameId = requestAnimationFrame(render);
    },

    stop() {
        this.isDetecting = false;
        this.isProcessingFrame = false;
        this.latestLandmarks = null;
        this.latestHandedness = null;
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }
        if (this.camera && typeof this.camera.stop === 'function') {
            try { this.camera.stop(); } catch(e) {}
            this.camera = null;
        }
        if (this.videoElement && this.videoElement.srcObject) {
            try {
                const tracks = this.videoElement.srcObject.getTracks();
                tracks.forEach(track => track.stop());
                this.videoElement.srcObject = null;
            } catch (e) {}
        }
        if (this.canvasCtx && this.canvasElement) {
            this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
        }
    },

    onHandResults(results) {
        if (!this.isDetecting) return;

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            this.latestLandmarks = results.multiHandLandmarks;
            this.latestHandedness = results.multiHandedness || [];

            const predictions = [];
            results.multiHandLandmarks.forEach((landmarks, index) => {
                const handednessObj = results.multiHandedness ? results.multiHandedness[index] : null;
                const handednessLabel = handednessObj ? handednessObj.label : (index === 0 ? 'Left' : 'Right');
                const pred = this.classifyHandGesture(landmarks);
                if (pred) {
                    predictions.push({
                        hand: handednessLabel,
                        name: pred.name,
                        confidence: pred.confidence
                    });
                }
            });

            if (predictions.length > 0) {
                let combinedName = '';
                let avgConfidence = 0;

                if (predictions.length === 1) {
                    combinedName = predictions[0].name;
                    avgConfidence = predictions[0].confidence;
                } else if (predictions.length >= 2) {
                    const h1 = results.multiHandLandmarks[0];
                    const h2 = results.multiHandLandmarks[1];
                    const dist = (p1, p2) => Math.hypot(p1.x - p2.x, p1.y - p2.y);
                    const pSize = dist(h1[0], h1[9]) || 0.1;

                    const indexTipDist = dist(h1[8], h2[8]) / pSize;
                    const thumbTipDist = dist(h1[4], h2[4]) / pSize;
                    const wristDist = dist(h1[0], h2[0]) / pSize;

                    // 1. Two-Hand Heart Shape (Index tips touch & Thumb tips touch)
                    if (indexTipDist < 0.38 && thumbTipDist < 0.38) {
                        combinedName = 'Love Heart Shape';
                        avgConfidence = 0.98;
                    }
                    // 2. Namaste / Pray / Thank You (Wrists close & open palms pressed)
                    else if (wristDist < 1.25 && indexTipDist < 0.45) {
                        combinedName = 'Namaste / Pray';
                        avgConfidence = 0.97;
                    }
                    // 3. X-Cross Block / Stop Defense
                    else if (wristDist < 0.55) {
                        combinedName = 'X-Cross Block';
                        avgConfidence = 0.95;
                    }
                    else {
                        combinedName = `${predictions[0].hand} Hand: ${predictions[0].name} | ${predictions[1].hand} Hand: ${predictions[1].name}`;
                        avgConfidence = (predictions[0].confidence + predictions[1].confidence) / 2;
                    }
                }

                this.consecutiveFrames[combinedName] = (this.consecutiveFrames[combinedName] || 0) + 1;

                for (const g in this.consecutiveFrames) {
                    if (g !== combinedName) this.consecutiveFrames[g] = 0;
                }

                if (this.consecutiveFrames[combinedName] >= this.requiredFrames) {
                    const now = Date.now();
                    if (now - this.lastPredictionTime > this.predictionThrottleMs) {
                        this.lastPredictionTime = now;
                        if (typeof this.onPrediction === 'function') {
                            this.onPrediction(combinedName, avgConfidence, predictions);
                        }
                    }
                }
            }
        } else {
            this.latestLandmarks = null;
            this.latestHandedness = null;
            for (const g in this.consecutiveFrames) {
                this.consecutiveFrames[g] = Math.max(0, this.consecutiveFrames[g] - 1);
            }
        }
    },

    drawHandOverlay(landmarks, handLabel = 'Hand', handIndex = 0) {
        // Draw connections safely
        const connections = (typeof HAND_CONNECTIONS !== 'undefined' && HAND_CONNECTIONS) 
            || (typeof window !== 'undefined' && window.HAND_CONNECTIONS)
            || [
                [0,1],[1,2],[2,3],[3,4], // Thumb
                [0,5],[5,6],[6,7],[7,8], // Index
                [5,9],[9,10],[10,11],[11,12], // Middle
                [9,13],[13,14],[14,15],[15,16], // Ring
                [13,17],[0,17],[17,18],[18,19],[19,20] // Pinky
            ];

        // Color styling per hand: Hand 1 (Cyan/Blue) vs Hand 2 (Pink/Purple)
        const lineColor = handIndex === 0 ? '#00f3ff' : '#ff007f';
        const pointGlow = handIndex === 0 ? 'rgba(0, 243, 255, 0.4)' : 'rgba(255, 0, 127, 0.4)';
        const pointCenter = handIndex === 0 ? '#00f3ff' : '#ff007f';

        this.drawConnectors(landmarks, connections, { color: lineColor, lineWidth: 3 });
        
        // Draw landmarks
        landmarks.forEach(lm => {
            const x = lm.x * this.canvasElement.width;
            const y = lm.y * this.canvasElement.height;
            
            // Outer glow ring
            this.canvasCtx.beginPath();
            this.canvasCtx.arc(x, y, 7, 0, 2 * Math.PI);
            this.canvasCtx.fillStyle = pointGlow;
            this.canvasCtx.fill();

            // Inner solid center
            this.canvasCtx.beginPath();
            this.canvasCtx.arc(x, y, 4, 0, 2 * Math.PI);
            this.canvasCtx.fillStyle = pointCenter;
            this.canvasCtx.fill();
        });

        // Draw label for the hand near wrist
        const wrist = landmarks[0];
        if (wrist) {
            const wx = wrist.x * this.canvasElement.width;
            const wy = wrist.y * this.canvasElement.height + 22;

            this.canvasCtx.save();
            // Counter-act canvas mirror for text rendering readability
            this.canvasCtx.scale(-1, 1);
            this.canvasCtx.font = 'bold 13px sans-serif';
            this.canvasCtx.fillStyle = lineColor;
            this.canvasCtx.shadowColor = 'rgba(0, 0, 0, 0.9)';
            this.canvasCtx.shadowBlur = 4;
            this.canvasCtx.fillText(`${handLabel} Hand`, -wx + 10, wy);
            this.canvasCtx.restore();
        }
    },

    // Standard drawing connector logic mapping helper
    drawConnectors(landmarks, connections, style) {
        if (!connections) return;
        this.canvasCtx.strokeStyle = style.color;
        this.canvasCtx.lineWidth = style.lineWidth;
        this.canvasCtx.lineCap = 'round';

        connections.forEach(conn => {
            const start = landmarks[conn[0]];
            const end = landmarks[conn[1]];
            if (start && end) {
                this.canvasCtx.beginPath();
                this.canvasCtx.moveTo(start.x * this.canvasElement.width, start.y * this.canvasElement.height);
                this.canvasCtx.lineTo(end.x * this.canvasElement.width, end.y * this.canvasElement.height);
                this.canvasCtx.stroke();
            }
        });
    },

    // Mathematical rule-based gesture classifier (Rotation & Scale Invariant)
    classifyHandGesture(lm) {
        // 3D/2D Distance helper
        const dist = (p1, p2) => Math.hypot(p1.x - p2.x, p1.y - p2.y);

        const wrist = lm[0];
        // Dynamic Palm Scale Reference: Wrist (lm[0]) to Middle MCP (lm[9])
        const palmSize = dist(wrist, lm[9]) || 0.1;

        // Check if fingers are extended relative to wrist distance
        const isIndexExtended = dist(lm[8], wrist) > dist(lm[6], wrist) * 1.05;
        const isMiddleExtended = dist(lm[12], wrist) > dist(lm[10], wrist) * 1.05;
        const isRingExtended = dist(lm[16], wrist) > dist(lm[14], wrist) * 1.05;
        const isPinkyExtended = dist(lm[20], wrist) > dist(lm[18], wrist) * 1.05;

        // Thumb extension check (normalized tip distance from index MCP lm[5])
        const thumbTip = lm[4];
        const indexMcp = lm[5];
        const thumbMcp = lm[2];
        const isThumbExtended = (dist(thumbTip, indexMcp) / palmSize) > 0.55;

        // Thumb directional orientation
        const isThumbUp = thumbTip.y < thumbMcp.y && thumbTip.y < lm[9].y;
        const isThumbDown = thumbTip.y > thumbMcp.y && thumbTip.y > lm[17].y;

        // Relative inter-finger gaps & distances normalized by palm size
        const indexThumbNormDist = dist(lm[8], thumbTip) / palmSize;
        const indexMiddleGap = dist(lm[8], lm[12]) / palmSize;
        const middleRingGap = dist(lm[12], lm[16]) / palmSize;
        const thumbPinkyDist = dist(thumbTip, lm[20]) / palmSize;
        const thumbRingDist = dist(thumbTip, lm[16]) / palmSize;
        const thumbMiddleDist = dist(thumbTip, lm[12]) / palmSize;

        // GESTURE DECISION LOGIC:

        // 1. Thumbs Up (Also Number 10 in ASL)
        if (isThumbExtended && isThumbUp && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            return { name: 'Thumbs Up', confidence: 0.95 };
        }

        // 2. Thumbs Down
        if (isThumbExtended && isThumbDown && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            return { name: 'Thumbs Down', confidence: 0.93 };
        }

        // 3. ASL Number 6 (Thumb & Pinky touch, Index+Middle+Ring extended)
        if (thumbPinkyDist < 0.35 && isIndexExtended && isMiddleExtended && isRingExtended) {
            return { name: 'Number 6', confidence: 0.94 };
        }

        // 4. ASL Number 7 (Thumb & Ring touch, Index+Middle+Pinky extended)
        if (thumbRingDist < 0.35 && isIndexExtended && isMiddleExtended && isPinkyExtended) {
            return { name: 'Number 7', confidence: 0.94 };
        }

        // 5. ASL Number 8 (Thumb & Middle touch, Index+Ring+Pinky extended)
        if (thumbMiddleDist < 0.35 && isIndexExtended && isRingExtended && isPinkyExtended) {
            return { name: 'Number 8', confidence: 0.94 };
        }

        // 6. ASL Number 9 / OK Sign (Thumb & Index touch, Middle+Ring+Pinky extended)
        if (indexThumbNormDist < 0.35 && isMiddleExtended && isRingExtended && isPinkyExtended) {
            return { name: 'OK Sign', confidence: 0.94 };
        }

        // 7. C-Shape / Hundred Sign (100) (Curved C hand for Hundreds)
        const isCurvedIndex = dist(lm[8], wrist) > dist(lm[5], wrist) * 1.08 && !isIndexExtended;
        const isCurvedMiddle = dist(lm[12], wrist) > dist(lm[9], wrist) * 1.08 && !isMiddleExtended;
        const isCurvedRing = dist(lm[16], wrist) > dist(lm[13], wrist) * 1.08 && !isRingExtended;
        if (isCurvedIndex && isCurvedMiddle && isCurvedRing && indexThumbNormDist >= 0.32 && indexThumbNormDist <= 0.7) {
            return { name: 'Hundred Sign (100)', confidence: 0.93 };
        }

        // 8. Swipe Right (Thumb pointing right)
        if (isThumbExtended && thumbTip.x > thumbMcp.x + palmSize * 0.45 && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            return { name: 'Swipe Right', confidence: 0.92 };
        }

        // 9. Swipe Left (Thumb pointing left)
        if (isThumbExtended && thumbTip.x < thumbMcp.x - palmSize * 0.45 && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            return { name: 'Swipe Left', confidence: 0.92 };
        }

        // 10. I Love You (ASL: Thumb + Index + Pinky extended, middle + ring curled)
        if (isThumbExtended && isIndexExtended && isPinkyExtended && !isMiddleExtended && !isRingExtended) {
            return { name: 'I Love You', confidence: 0.97 };
        }

        // 11. Call Me / Phone (Thumb + Pinky extended, index + middle + ring curled)
        if (isThumbExtended && isPinkyExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended) {
            return { name: 'Call Me', confidence: 0.96 };
        }

        // 12. Spock Vulcan Salute (Index+Middle close, Ring+Pinky close, Middle-Ring gap wide)
        if (isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended && middleRingGap > 0.42 && indexMiddleGap < 0.28) {
            return { name: 'Spock Vulcan Salute', confidence: 0.94 };
        }

        // 13. Finger Cross / Good Luck (Index & Middle crossed/very close)
        if (isIndexExtended && isMiddleExtended && indexMiddleGap < 0.18 && !isRingExtended && !isPinkyExtended) {
            return { name: 'Finger Cross', confidence: 0.93 };
        }

        // 14. Two Finger Point / Number 2 (Index & Middle parallel together)
        if (isIndexExtended && isMiddleExtended && indexMiddleGap >= 0.18 && indexMiddleGap < 0.28 && !isRingExtended && !isPinkyExtended) {
            return { name: 'Number 2', confidence: 0.94 };
        }

        // 15. Peace Sign (Index + Middle extended in V)
        if (isIndexExtended && isMiddleExtended && indexMiddleGap >= 0.28 && !isRingExtended && !isPinkyExtended) {
            return { name: 'Peace Sign', confidence: 0.97 };
        }

        // 16. Pinch Gesture / Number 20 (Thumb and Index tips close, others curled)
        if (indexThumbNormDist < 0.38 && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            return { name: 'Number 20', confidence: 0.91 };
        }

        // 17. Rock On (Index + Pinky extended, middle + ring curled)
        if (isIndexExtended && isPinkyExtended && !isMiddleExtended && !isRingExtended) {
            return { name: 'Rock On', confidence: 0.92 };
        }

        // 18. Gun Sign (Thumb extended UP + Index extended forward)
        if (isThumbExtended && isIndexExtended && isThumbUp && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            return { name: 'Gun Sign', confidence: 0.93 };
        }

        // 19. L-Shape Sign (Thumb + Index extended in L shape)
        if (isThumbExtended && isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended && indexThumbNormDist > 0.55) {
            return { name: 'L-Shape Sign', confidence: 0.93 };
        }

        // 20. Index Pointing / Number 1
        if (isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            return { name: 'Number 1', confidence: 0.94 };
        }

        // 21. Pinky Promise (Solo Pinky extended)
        if (isPinkyExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isThumbExtended) {
            return { name: 'Pinky Promise', confidence: 0.95 };
        }

        // 22. Solo Middle Finger
        if (isMiddleExtended && !isIndexExtended && !isRingExtended && !isPinkyExtended) {
            return { name: 'Middle Finger', confidence: 0.91 };
        }

        // 23. Three Fingers / Number 3 (Index + Middle + Ring extended)
        if (isIndexExtended && isMiddleExtended && isRingExtended && !isPinkyExtended) {
            return { name: 'Number 3', confidence: 0.95 };
        }

        // 24. ASL Letter B (Four fingers upright close together, thumb tucked across palm)
        if (isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended && !isThumbExtended && indexMiddleGap < 0.16) {
            return { name: 'ASL Letter B', confidence: 0.95 };
        }

        // 25. Four Fingers / Number 4 (Index + Middle + Ring + Pinky extended, thumb curled)
        if (isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended && !isThumbExtended) {
            return { name: 'Number 4', confidence: 0.96 };
        }

        // 26. Claw / Monster Grip (Fingers bent/curved in claw pose)
        if (isCurvedIndex && isCurvedMiddle && isCurvedRing) {
            return { name: 'Claw Grip', confidence: 0.92 };
        }

        // 27. Closed Fist (Number 0)
        if (!isThumbExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            return { name: 'Closed Fist (0)', confidence: 0.96 };
        }

        // 28. Salute / Number 50 (Flat horizontal open palm)
        if (isThumbExtended && isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended && Math.abs(wrist.y - lm[5].y) / palmSize < 0.35) {
            return { name: 'Salute', confidence: 0.95 };
        }

        // 29. Open Palm / Number 5 (All extended)
        if (isThumbExtended && isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended) {
            return { name: 'Number 5', confidence: 0.98 };
        }

        return null; // Undetected / generic landmark pose
    }
};
