// 3D Cyber Hand Scene Setup using Three.js and GSAP
const ThreeScene = {
    scene: null,
    camera: null,
    renderer: null,
    handGroup: null,
    fingers: [],
    joints: [],
    mouse: { x: 0, y: 0 },
    targetRotation: { x: 0, y: 0, z: 0 },
    currentRotation: { x: 0, y: 0, z: 0 },
    isInitialized: false,

    init(containerId) {
        if (typeof THREE === 'undefined') {
            console.warn('Three.js library is not loaded');
            return;
        }

        const container = document.getElementById(containerId);
        if (!container) return;

        // Clear container first
        container.innerHTML = '';

        // 1. Setup Scene, Camera, Renderer
        this.scene = new THREE.Scene();
        
        const width = container.clientWidth;
        const height = container.clientHeight || 400;

        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        this.camera.position.set(0, 0, 10);

        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(this.renderer.domElement);

        // 2. Add Ambient and Neon Directional Lights
        const ambientLight = new THREE.AmbientLight(0x0f0f1b, 1.5);
        this.scene.add(ambientLight);

        // Cyber cyan point light
        const cyanLight = new THREE.PointLight(0x00f3ff, 5, 20);
        cyanLight.position.set(5, 5, 5);
        this.scene.add(cyanLight);

        // Cyber purple point light
        const purpleLight = new THREE.PointLight(0x8b00ff, 5, 20);
        purpleLight.position.set(-5, -5, 5);
        this.scene.add(purpleLight);

        // Helper light from camera view
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(0, 0, 5);
        this.scene.add(dirLight);

        // 3. Build Cybermatic 3D Hand Model Procedurally
        this.buildHand();

        // 4. Register Mouse Move Listener
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('resize', () => this.onWindowResize(container));

        // 5. Start Animation Loop
        this.isInitialized = true;
        this.animate();
        this.introAnimation();
    },

    buildHand() {
        this.handGroup = new THREE.Group();
        this.fingers = [];
        this.joints = [];

        // Neon Glow Materials
        const metalMaterial = new THREE.MeshStandardMaterial({
            color: 0x111625,
            roughness: 0.1,
            metalness: 0.9,
            flatShading: true
        });

        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x00f3ff,
            transparent: true,
            opacity: 0.8
        });

        // 1. Palm Base
        const palmGeometry = new THREE.BoxGeometry(2.4, 2.2, 0.4);
        const palm = new THREE.Mesh(palmGeometry, metalMaterial);
        this.handGroup.add(palm);

        // 2. Wrist Joint
        const wristGeom = new THREE.CylinderGeometry(0.5, 0.6, 0.8, 8);
        wristGeom.rotateX(Math.PI / 2);
        const wrist = new THREE.Mesh(wristGeom, metalMaterial);
        wrist.position.set(0, -1.5, 0);
        this.handGroup.add(wrist);

        // Forearm node
        const armGeom = new THREE.CylinderGeometry(0.4, 0.4, 1.8, 8);
        const arm = new THREE.Mesh(armGeom, metalMaterial);
        arm.position.set(0, -2.8, 0);
        this.handGroup.add(arm);

        // 3. Fingers Configuration (x position offset, rotation angle, scale factor)
        const fingerConfigs = [
            { name: 'thumb', x: -1.3, y: -0.2, length: 0.75, angle: 0.4 },
            { name: 'index', x: -0.8, y: 1.2, length: 1.1, angle: 0.05 },
            { name: 'middle', x: 0.0, y: 1.3, length: 1.2, angle: 0 },
            { name: 'ring', x: 0.8, y: 1.2, length: 1.1, angle: -0.05 },
            { name: 'pinky', x: 1.3, y: 0.9, length: 0.9, angle: -0.15 }
        ];

        fingerConfigs.forEach(cfg => {
            const finger = new THREE.Group();
            finger.position.set(cfg.x, cfg.y, 0);
            finger.rotation.z = cfg.angle;

            // Segments (Knuckles)
            let currentY = 0;
            const segments = [];
            const numSegments = cfg.name === 'thumb' ? 2 : 3;

            for (let i = 0; i < numSegments; i++) {
                const segLen = cfg.length / numSegments;
                const segRadius = 0.12 - (i * 0.02);

                const segmentGroup = new THREE.Group();
                segmentGroup.position.set(0, currentY, 0);

                // Knuckle Joint Sphere
                const jointGeom = new THREE.SphereGeometry(segRadius + 0.04, 8, 8);
                const joint = new THREE.Mesh(jointGeom, glowMaterial);
                segmentGroup.add(joint);
                this.joints.push(joint);

                // Bone Cylinder
                const boneGeom = new THREE.CylinderGeometry(segRadius, segRadius, segLen, 6);
                boneGeom.translate(0, segLen / 2, 0);
                const bone = new THREE.Mesh(boneGeom, metalMaterial);
                segmentGroup.add(bone);

                segments.push(segmentGroup);
                if (i === 0) {
                    finger.add(segmentGroup);
                } else {
                    segments[i-1].add(segmentGroup);
                }

                currentY = segLen;
            }

            this.handGroup.add(finger);
            this.fingers.push({ group: finger, segments, name: cfg.name });
        });

        // Add some glowing circuit trace line indicators on the palm
        const tracerGeom = new THREE.BoxGeometry(0.1, 1.2, 0.45);
        const tracer1 = new THREE.Mesh(tracerGeom, glowMaterial);
        tracer1.position.set(-0.3, 0, 0);
        const tracer2 = new THREE.Mesh(tracerGeom, glowMaterial);
        tracer2.position.set(0.3, -0.2, 0);
        this.handGroup.add(tracer1);
        this.handGroup.add(tracer2);

        this.handGroup.position.set(0, -0.5, 0);
        this.scene.add(this.handGroup);
    },

    introAnimation() {
        if (!this.handGroup || typeof gsap === 'undefined') return;

        // Animate initial entry rotation and scale
        this.handGroup.scale.set(0.001, 0.001, 0.001);
        
        gsap.to(this.handGroup.scale, {
            x: 1.6, y: 1.6, z: 1.6,
            duration: 1.8,
            ease: "back.out(1.7)"
        });

        // Gentle waving rotation entry
        gsap.from(this.handGroup.rotation, {
            y: Math.PI * 2,
            x: -0.5,
            duration: 2,
            ease: "power2.out"
        });

        // Animate joints intensity
        this.joints.forEach(j => {
            gsap.fromTo(j.material, 
                { opacity: 0.2 }, 
                { opacity: 0.9, duration: 1.5, repeat: -1, yoyo: true }
            );
        });
    },

    onMouseMove(e) {
        // Calculate normalized mouse positions (-1 to 1)
        this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

        // Adjust target rotation based on mouse coords
        this.targetRotation.y = this.mouse.x * 0.8;
        this.targetRotation.x = -this.mouse.y * 0.5;
    },

    onWindowResize(container) {
        if (!this.isInitialized) return;
        const width = container.clientWidth;
        const height = container.clientHeight || 400;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
    },

    animate() {
        if (!this.isInitialized) return;
        requestAnimationFrame(() => this.animate());

        // Apply smooth interpolation (damping) for rotating
        this.currentRotation.y += (this.targetRotation.y - this.currentRotation.y) * 0.05;
        this.currentRotation.x += (this.targetRotation.x - this.currentRotation.x) * 0.05;

        this.handGroup.rotation.y = this.currentRotation.y;
        this.handGroup.rotation.x = this.currentRotation.x;

        // Auto-wave the fingers slightly based on a sine wave timer
        const timer = Date.now() * 0.002;
        this.fingers.forEach((finger, index) => {
            // Apply slight bending rotations
            const bendFactor = Math.sin(timer + index * 0.5) * 0.06;
            
            finger.segments.forEach(segment => {
                segment.rotation.z = bendFactor;
            });
        });

        this.renderer.render(this.scene, this.camera);
    },

    // Trigger gestures for interactive demo button
    triggerDemoGesture(gestureName, meaning) {
        // 1. Toast Notification & Audio Speech Demo
        const textToSpeak = meaning || gestureName;
        if (typeof TTS !== 'undefined' && TTS.speak) {
            TTS.speak(textToSpeak);
        }

        if (typeof UI !== 'undefined' && UI.showToast) {
            UI.showToast(`⚡ Demonstrating 3D: ${gestureName} ("${textToSpeak}")`, 'info');
        }

        // 2. Ensure 3D Scene is initialized on canvas3d-container
        if (!this.isInitialized) {
            this.init('canvas3d-container');
        }

        // 3. Scroll view smoothly to 3D Hand model container
        const canvasContainer = document.getElementById('canvas3d-container');
        if (canvasContainer) {
            canvasContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        if (!this.handGroup || typeof gsap === 'undefined') return;

        // Reset hand & finger bending
        gsap.to(this.handGroup.rotation, { x: 0, y: 0, z: 0, duration: 0.5 });
        this.fingers.forEach(f => {
            gsap.to(f.group.rotation, { x: 0, y: 0, z: f.group.rotation.z || 0, duration: 0.5 });
            f.segments.forEach(seg => {
                gsap.to(seg.rotation, { x: 0, y: 0, z: 0, duration: 0.5 });
            });
        });

        // 4. Animate finger positions for specific gestures
        if (gestureName.includes('Fist') || gestureName.includes('Number 0')) {
            this.fingers.forEach(f => {
                f.segments.forEach(seg => gsap.to(seg.rotation, { x: 1.3, duration: 0.6 }));
            });
        } else if (gestureName.includes('Thumbs Up') || gestureName.includes('Number 10')) {
            this.fingers.forEach(f => {
                if (f.name !== 'thumb') f.segments.forEach(seg => gsap.to(seg.rotation, { x: 1.3, duration: 0.6 }));
            });
            gsap.to(this.handGroup.rotation, { z: 0.5, duration: 0.6 });
        } else if (gestureName.includes('Thumbs Down')) {
            this.fingers.forEach(f => {
                if (f.name !== 'thumb') f.segments.forEach(seg => gsap.to(seg.rotation, { x: 1.3, duration: 0.6 }));
            });
            gsap.to(this.handGroup.rotation, { z: -2.5, duration: 0.6 });
        } else if (gestureName.includes('Peace') || gestureName.includes('Number 2')) {
            this.fingers.forEach(f => {
                if (f.name !== 'index' && f.name !== 'middle') {
                    f.segments.forEach(seg => gsap.to(seg.rotation, { x: 1.3, duration: 0.6 }));
                }
            });
        } else if (gestureName.includes('OK Sign') || gestureName.includes('Number 9')) {
            const indexF = this.fingers.find(f => f.name === 'index');
            const thumbF = this.fingers.find(f => f.name === 'thumb');
            if (indexF && thumbF) {
                indexF.segments.forEach((seg, idx) => gsap.to(seg.rotation, { x: idx === 0 ? 0.4 : 0.8, duration: 0.6 }));
                thumbF.segments.forEach(seg => gsap.to(seg.rotation, { x: 0.5, z: 0.2, duration: 0.6 }));
            }
        } else if (gestureName.includes('Rock On') || gestureName.includes('Love')) {
            this.fingers.forEach(f => {
                if (f.name !== 'index' && f.name !== 'pinky') {
                    f.segments.forEach(seg => gsap.to(seg.rotation, { x: 1.3, duration: 0.6 }));
                }
            });
        } else if (gestureName.includes('Point') || gestureName.includes('Number 1')) {
            this.fingers.forEach(f => {
                if (f.name !== 'index') {
                    f.segments.forEach(seg => gsap.to(seg.rotation, { x: 1.3, duration: 0.6 }));
                }
            });
        } else if (gestureName.includes('Salute')) {
            gsap.to(this.handGroup.rotation, { z: -1.2, x: 0.3, duration: 0.6 });
        } else if (gestureName.includes('Middle Finger')) {
            this.fingers.forEach(f => {
                if (f.name !== 'middle') {
                    f.segments.forEach(seg => gsap.to(seg.rotation, { x: 1.3, duration: 0.6 }));
                }
            });
        } else {
            // General pulse animation for all other gestures
            gsap.to(this.handGroup.rotation, { y: Math.PI * 0.5, duration: 0.4, yoyo: true, repeat: 1 });
            this.fingers.forEach((f, i) => {
                f.segments.forEach(seg => gsap.to(seg.rotation, { x: 0.6, duration: 0.3, delay: i * 0.05, yoyo: true, repeat: 1 }));
            });
        }
    }
};
