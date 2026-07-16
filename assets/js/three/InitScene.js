/* ============================================
   DIE TRYING - Three.js Scene Initialization
   ============================================ */

class GameScene {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.gunModel = null;
        this.animationId = null;
        this.isInitialized = false;
    }

    /**
     * Initialize the Three.js scene
     */
    init() {
        if (this.isInitialized) return;

        const container = document.getElementById('three-container');
        if (!container) return;

        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0f);

        // Camera - fixed position looking at center
        this.camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 100);
        this.camera.position.set(0, 3, 6);
        this.camera.lookAt(0, 0, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true 
        });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(this.renderer.domElement);

        // Lights
        const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffeedd, 1);
        directionalLight.position.set(2, 5, 3);
        this.scene.add(directionalLight);

        const backLight = new THREE.DirectionalLight(0x4466ff, 0.3);
        backLight.position.set(-2, 1, -3);
        this.scene.add(backLight);

        // Create gun model
        this.gunModel = new GunModel(this.scene);

        // Handle resize
        window.addEventListener('resize', () => this._onResize());

        this.isInitialized = true;

        // Start render loop
        this._animate();
    }

    /**
     * Animation loop
     */
    _animate() {
        this.animationId = requestAnimationFrame(() => this._animate());

        if (this.gunModel) {
            this.gunModel.update();
        }

        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    /**
     * Handle window resize
     */
    _onResize() {
        const container = document.getElementById('three-container');
        if (!container || !this.renderer || !this.camera) return;

        const width = container.clientWidth;
        const height = container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    /**
     * Animate the cylinder spinning
     * @param {number} duration - Spin duration in ms
     */
    animateSpin(duration = 1000) {
        if (this.gunModel) {
            this.gunModel.spinCylinder(duration);
        }
    }

    /**
     * Animate firing
     * @param {boolean} isLive - Whether it's a live round
     */
    animateFire(isLive) {
        if (this.gunModel) {
            this.gunModel.fire(isLive);
        }
    }

    /**
     * Clean up
     */
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.renderer) {
            this.renderer.dispose();
        }
        if (this.scene) {
            // Dispose objects
        }
        this.isInitialized = false;
    }
}

// Global instance
const gameScene = new GameScene();
