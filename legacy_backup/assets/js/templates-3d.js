/**
 * Rugby Tournament - 3D Templates Renderer
 * Three.js based 3D rendering for professional exports
 */

class ThreeJSRenderer {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.animationId = null;
        this.objects = [];
        this.particles = null;
        this.isInitialized = false;
    }

    /**
     * Load Three.js library dynamically
     */
    async loadLibrary() {
        if (window.THREE) return;

        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    /**
     * Initialize the 3D scene
     */
    async init() {
        await this.loadLibrary();

        if (!this.container) {
            console.error('No container provided for 3D renderer');
            return;
        }

        const width = this.container.clientWidth || 800;
        const height = this.container.clientHeight || 600;

        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a2e);

        // Camera
        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        this.camera.position.set(0, 8, 15);
        this.camera.lookAt(0, 2, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: true
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        this.container.appendChild(this.renderer.domElement);

        // Lighting
        this.setupLighting();

        // Floor
        this.createFloor();

        this.isInitialized = true;

        // Handle resize
        window.addEventListener('resize', () => this.onResize());

        return this;
    }

    /**
     * Setup scene lighting
     */
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        // Main directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.1;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.camera.left = -20;
        directionalLight.shadow.camera.right = 20;
        directionalLight.shadow.camera.top = 20;
        directionalLight.shadow.camera.bottom = -20;
        this.scene.add(directionalLight);

        // Accent lights
        const goldLight = new THREE.PointLight(0xFFD700, 1, 15);
        goldLight.position.set(0, 8, 0);
        this.scene.add(goldLight);

        const redLight = new THREE.PointLight(0xe94560, 0.5, 20);
        redLight.position.set(-10, 5, 5);
        this.scene.add(redLight);

        const blueLight = new THREE.PointLight(0x3b82f6, 0.5, 20);
        blueLight.position.set(10, 5, 5);
        this.scene.add(blueLight);
    }

    /**
     * Create floor/ground
     */
    createFloor() {
        const floorGeometry = new THREE.PlaneGeometry(30, 30);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x111122,
            metalness: 0.8,
            roughness: 0.2
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Grid helper
        const grid = new THREE.GridHelper(30, 30, 0x333366, 0x222244);
        grid.position.y = 0.01;
        this.scene.add(grid);
    }

    /**
     * Create 3D podium for rankings
     */
    createPodium(rankings) {
        if (!this.isInitialized) return;

        // Clear existing podiums
        this.clearObjects();

        const podiumData = [
            { rank: 2, height: 3, x: -4, color: 0xC0C0C0, team: rankings[1] },
            { rank: 1, height: 4.5, x: 0, color: 0xFFD700, team: rankings[0] },
            { rank: 3, height: 2, x: 4, color: 0xCD7F32, team: rankings[2] }
        ];

        podiumData.forEach((data, index) => {
            if (!data.team) return;

            // Podium block
            const geometry = new THREE.BoxGeometry(3, data.height, 2);

            // Create gradient material
            const material = new THREE.MeshStandardMaterial({
                color: data.color,
                metalness: 0.9,
                roughness: 0.1,
                envMapIntensity: 1.5
            });

            const podium = new THREE.Mesh(geometry, material);
            podium.position.set(data.x, data.height / 2, 0);
            podium.castShadow = true;
            podium.receiveShadow = true;

            // Animate podium rise
            podium.scale.y = 0;
            podium.userData.targetScale = 1;
            podium.userData.animating = true;
            podium.userData.delay = index * 200;

            this.scene.add(podium);
            this.objects.push(podium);

            // Rank number on top
            this.createRankNumber(data.rank, data.x, data.height + 0.5);

            // Team indicator
            this.createTeamIndicator(data.team, data.x, data.height + 2);
        });

        // Create particles
        this.createCelebrationParticles();
    }

    /**
     * Create rank number floating above podium
     */
    createRankNumber(rank, x, y) {
        // Create a canvas for the number
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = 'transparent';
        ctx.fillRect(0, 0, 128, 128);

        ctx.font = 'bold 80px Montserrat, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(rank.toString(), 64, 64);

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({
            map: texture,
            transparent: true
        });
        const sprite = new THREE.Sprite(material);
        sprite.position.set(x, y, 0);
        sprite.scale.set(1.5, 1.5, 1);

        this.scene.add(sprite);
        this.objects.push(sprite);
    }

    /**
     * Create team indicator above podium
     */
    createTeamIndicator(team, x, y) {
        // Create team badge sphere
        const geometry = new THREE.SphereGeometry(0.8, 32, 32);
        const color = new THREE.Color(team.equipe?.couleurPrimaire || '#e94560');
        const material = new THREE.MeshStandardMaterial({
            color: color,
            metalness: 0.3,
            roughness: 0.7
        });

        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.set(x, y, 0);
        sphere.castShadow = true;

        // Add floating animation
        sphere.userData.floatOffset = Math.random() * Math.PI * 2;
        sphere.userData.floating = true;
        sphere.userData.baseY = y;

        this.scene.add(sphere);
        this.objects.push(sphere);

        // Points text
        if (team.pts !== undefined) {
            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');

            ctx.font = 'bold 32px Montserrat, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(`${team.pts} pts`, 128, 32);

            const texture = new THREE.CanvasTexture(canvas);
            const spriteMaterial = new THREE.SpriteMaterial({
                map: texture,
                transparent: true
            });
            const sprite = new THREE.Sprite(spriteMaterial);
            sprite.position.set(x, y + 1.5, 0);
            sprite.scale.set(2, 0.5, 1);

            this.scene.add(sprite);
            this.objects.push(sprite);
        }
    }

    /**
     * Create celebration particles
     */
    createCelebrationParticles() {
        const particleCount = 500;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);

        const colorPalette = [
            new THREE.Color(0xFFD700), // Gold
            new THREE.Color(0xC0C0C0), // Silver
            new THREE.Color(0xFFFFFF), // White
            new THREE.Color(0xe94560)  // Accent red
        ];

        for (let i = 0; i < particleCount; i++) {
            // Random position in a cylinder above the scene
            const radius = Math.random() * 15;
            const angle = Math.random() * Math.PI * 2;
            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = Math.random() * 15 + 5;
            positions[i * 3 + 2] = Math.sin(angle) * radius - 5;

            // Random color from palette
            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;

            // Random size
            sizes[i] = Math.random() * 0.3 + 0.1;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const material = new THREE.PointsMaterial({
            size: 0.2,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
        this.objects.push(this.particles);
    }

    /**
     * Create rugby ball 3D object
     */
    createRugbyBall(x = 0, y = 3, z = 0) {
        // Create elongated sphere for rugby ball shape
        const geometry = new THREE.SphereGeometry(0.8, 32, 16);
        geometry.scale(1.5, 1, 1);

        const material = new THREE.MeshStandardMaterial({
            color: 0x8B4513,
            metalness: 0.2,
            roughness: 0.8
        });

        const ball = new THREE.Mesh(geometry, material);
        ball.position.set(x, y, z);
        ball.castShadow = true;
        ball.userData.spinning = true;
        ball.userData.bouncing = true;
        ball.userData.baseY = y;

        this.scene.add(ball);
        this.objects.push(ball);

        // Add white stripe
        const stripeGeometry = new THREE.TorusGeometry(0.85, 0.03, 8, 32);
        const stripeMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
        const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
        stripe.rotation.y = Math.PI / 2;
        ball.add(stripe);

        return ball;
    }

    /**
     * Clear all objects from scene
     */
    clearObjects() {
        this.objects.forEach(obj => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) {
                    obj.material.forEach(m => m.dispose());
                } else {
                    obj.material.dispose();
                }
            }
            this.scene.remove(obj);
        });
        this.objects = [];
        this.particles = null;
    }

    /**
     * Animation loop
     */
    animate() {
        if (!this.isInitialized) return;

        this.animationId = requestAnimationFrame(() => this.animate());

        const time = Date.now() * 0.001;

        // Animate objects
        this.objects.forEach(obj => {
            // Podium rise animation
            if (obj.userData.animating && obj.userData.targetScale) {
                if (obj.scale.y < obj.userData.targetScale) {
                    obj.scale.y += 0.02;
                    obj.position.y = (obj.geometry?.parameters?.height || 4) * obj.scale.y / 2;
                } else {
                    obj.userData.animating = false;
                }
            }

            // Floating animation
            if (obj.userData.floating) {
                obj.position.y = obj.userData.baseY + Math.sin(time * 2 + obj.userData.floatOffset) * 0.3;
            }

            // Spinning animation
            if (obj.userData.spinning) {
                obj.rotation.y += 0.01;
                obj.rotation.x += 0.005;
            }

            // Bouncing animation
            if (obj.userData.bouncing) {
                obj.position.y = obj.userData.baseY + Math.abs(Math.sin(time * 3)) * 0.5;
            }
        });

        // Animate particles
        if (this.particles) {
            const positions = this.particles.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] -= 0.05; // Fall down
                if (positions[i + 1] < 0) {
                    positions[i + 1] = 15 + Math.random() * 5; // Reset to top
                }
            }
            this.particles.geometry.attributes.position.needsUpdate = true;
            this.particles.rotation.y += 0.001;
        }

        this.renderer.render(this.scene, this.camera);
    }

    /**
     * Start animation
     */
    start() {
        this.animate();
    }

    /**
     * Stop animation
     */
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * Handle window resize
     */
    onResize() {
        if (!this.container || !this.camera || !this.renderer) return;

        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    /**
     * Capture current frame as image
     */
    captureImage() {
        if (!this.renderer) return null;

        this.renderer.render(this.scene, this.camera);
        return this.renderer.domElement.toDataURL('image/png');
    }

    /**
     * Dispose of all resources
     */
    dispose() {
        this.stop();
        this.clearObjects();

        if (this.renderer) {
            this.renderer.dispose();
            if (this.container && this.renderer.domElement) {
                this.container.removeChild(this.renderer.domElement);
            }
        }

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.isInitialized = false;
    }
}

/**
 * Podium Renderer - Specialized for ranking podium
 */
class PodiumRenderer3D extends ThreeJSRenderer {
    constructor(container) {
        super(container);
    }

    /**
     * Render podium with team rankings
     */
    async renderPodium(rankings) {
        if (!this.isInitialized) {
            await this.init();
        }

        // Create podium with top 3 teams
        this.createPodium(rankings.slice(0, 3));

        // Add rugby ball decoration
        this.createRugbyBall(-8, 2, 3);
        this.createRugbyBall(8, 2.5, 3);

        // Start animation
        this.start();

        return this;
    }
}

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ThreeJSRenderer, PodiumRenderer3D };
}
