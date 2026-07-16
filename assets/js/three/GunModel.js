/* ============================================
   DIE TRYING - 3D Gun Model (Revolver)
   ============================================ */

class GunModel {
    /**
     * @param {THREE.Scene} scene
     */
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.cylinder = null;
        this.cylinderPivot = null;
        this.barrel = null;
        this.handle = null;
        this.trigger = null;
        this.muzzleFlash = null;
        this.isSpinning = false;
        this.spinAngle = 0;
        this.spinSpeed = 0;

        this._build();
        this.scene.add(this.group);
    }

    /**
     * Build the 3D gun model from basic geometries
     */
    _build() {
        // Main group position
        this.group.position.set(0, 0.5, 0);
        this.group.rotation.x = -0.2;
        this.group.rotation.z = 0.1;

        // === CYLINDER (the rotating drum) ===
        this.cylinderPivot = new THREE.Group();
        
        const cylinderGeo = new THREE.CylinderGeometry(0.7, 0.7, 1.2, 12);
        const cylinderMat = new THREE.MeshStandardMaterial({
            color: 0x444466,
            metalness: 0.8,
            roughness: 0.3
        });
        this.cylinder = new THREE.Mesh(cylinderGeo, cylinderMat);
        this.cylinder.rotation.x = Math.PI / 2;
        this.cylinderPivot.add(this.cylinder);

        // Chamber holes (circles on the cylinder face)
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const holeGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.3, 8);
            const holeMat = new THREE.MeshStandardMaterial({
                color: 0x111111,
                metalness: 0.5,
                roughness: 0.8
            });
            const hole = new THREE.Mesh(holeGeo, holeMat);
            hole.position.set(Math.sin(angle) * 0.4, Math.cos(angle) * 0.4, 0.6);
            hole.rotation.x = Math.PI / 2;
            this.cylinderPivot.add(hole);
        }

        this.cylinderPivot.position.set(0, 0, 0.2);
        this.group.add(this.cylinderPivot);

        // === BARREL ===
        const barrelGeo = new THREE.BoxGeometry(0.25, 0.25, 1.8);
        const barrelMat = new THREE.MeshStandardMaterial({
            color: 0x333355,
            metalness: 0.9,
            roughness: 0.2
        });
        this.barrel = new THREE.Mesh(barrelGeo, barrelMat);
        this.barrel.position.set(0, 0.1, 1.2);
        this.group.add(this.barrel);

        // Barrel tip
        const tipGeo = new THREE.CylinderGeometry(0.2, 0.25, 0.15, 8);
        const tipMat = new THREE.MeshStandardMaterial({
            color: 0x222244,
            metalness: 0.9,
            roughness: 0.2
        });
        const tip = new THREE.Mesh(tipGeo, tipMat);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(0, 0.1, 2.1);
        this.group.add(tip);

        // === HANDLE ===
        const handleGeo = new THREE.BoxGeometry(0.4, 0.7, 0.6);
        const handleMat = new THREE.MeshStandardMaterial({
            color: 0x8B4513,
            roughness: 0.8,
            metalness: 0.1
        });
        this.handle = new THREE.Mesh(handleGeo, handleMat);
        this.handle.position.set(0, -0.6, -0.3);
        this.handle.rotation.x = 0.3;
        this.group.add(this.handle);

        // Handle grip lines
        for (let i = 0; i < 3; i++) {
            const lineGeo = new THREE.BoxGeometry(0.35, 0.05, 0.02);
            const lineMat = new THREE.MeshStandardMaterial({ color: 0x654321 });
            const line = new THREE.Mesh(lineGeo, lineMat);
            line.position.set(0, -0.4 + i * 0.2, -0.6);
            this.group.add(line);
        }

        // === TRIGGER GUARD ===
        const guardGeo = new THREE.TorusGeometry(0.15, 0.04, 6, 12, Math.PI);
        const guardMat = new THREE.MeshStandardMaterial({
            color: 0x333355,
            metalness: 0.7,
            roughness: 0.3
        });
        const guard = new THREE.Mesh(guardGeo, guardMat);
        guard.position.set(0, -0.15, 0.6);
        guard.rotation.x = Math.PI / 2;
        guard.rotation.z = 0.2;
        this.group.add(guard);

        // === TRIGGER ===
        const triggerGeo = new THREE.BoxGeometry(0.06, 0.15, 0.04);
        const triggerMat = new THREE.MeshStandardMaterial({
            color: 0xcc3333,
            metalness: 0.5,
            roughness: 0.4
        });
        this.trigger = new THREE.Mesh(triggerGeo, triggerMat);
        this.trigger.position.set(0, -0.2, 0.65);
        this.group.add(this.trigger);

        // === MUZZLE FLASH (hidden by default) ===
        const flashGeo = new THREE.SphereGeometry(0.3, 8, 8);
        const flashMat = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending
        });
        this.muzzleFlash = new THREE.Mesh(flashGeo, flashMat);
        this.muzzleFlash.position.set(0, 0.1, 2.3);
        this.group.add(this.muzzleFlash);
    }

    /**
     * Update animation state
     */
    update() {
        // Handle cylinder spin animation
        if (this.isSpinning) {
            this.spinAngle += this.spinSpeed;
            this.cylinderPivot.rotation.z = this.spinAngle;
            this.spinSpeed *= 0.97; // Deceleration
            
            if (this.spinSpeed < 0.001) {
                this.isSpinning = false;
                this.cylinderPivot.rotation.z = 0;
            }
        }

        // Subtle idle animation
        const time = Date.now() * 0.001;
        this.group.position.y = 0.5 + Math.sin(time * 0.5) * 0.02;
    }

    /**
     * Animate cylinder spinning
     * @param {number} duration - Spin duration in ms
     */
    spinCylinder(duration = 1000) {
        this.isSpinning = true;
        this.spinAngle = 0;
        this.spinSpeed = 0.3;
        
        // Reset after duration
        setTimeout(() => {
            this.isSpinning = false;
            this.cylinderPivot.rotation.z = 0;
        }, duration);
    }

    /**
     * Animate firing
     * @param {boolean} isLive - Whether it's a live round
     */
    fire(isLive) {
        // Trigger pull animation
        this.trigger.position.z = 0.62;
        setTimeout(() => {
            this.trigger.position.z = 0.65;
        }, 100);

        if (isLive) {
            // Muzzle flash
            this.muzzleFlash.material.opacity = 0.8;
            this.muzzleFlash.scale.set(1.5, 1.5, 1.5);
            
            // Gun kick
            this.group.position.z = -0.1;
            
            setTimeout(() => {
                this.muzzleFlash.material.opacity = 0;
                this.muzzleFlash.scale.set(1, 1, 1);
                this.group.position.z = 0;
            }, 150);
        } else {
            // Blank - small click animation
            this.group.position.z = -0.03;
            setTimeout(() => {
                this.group.position.z = 0;
            }, 80);
        }
    }

    /**
     * Set gun color tint (for future customization)
     * @param {number} color - Hex color
     */
    setColor(color) {
        this.cylinder.material.color.setHex(color);
        this.barrel.material.color.setHex(color);
    }
}
