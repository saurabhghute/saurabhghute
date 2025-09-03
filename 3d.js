// 3D Birthday Animation with Cake + Balloons
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("birthdayCanvas"), alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 🎂 Cake
const cakeMaterial = new THREE.MeshPhongMaterial({ color: 0xffc0cb });
const cake = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 1, 32), cakeMaterial);
scene.add(cake);

const topLayer = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.7, 32), new THREE.MeshPhongMaterial({ color: 0xff69b4 }));
topLayer.position.y = 0.85;
scene.add(topLayer);

// 🍰 Candle
const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 16), new THREE.MeshPhongMaterial({ color: 0xffffff }));
candle.position.y = 1.7;
scene.add(candle);

// 🔥 Flame
const flame = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffa500 }));
flame.position.y = 2.3;
scene.add(flame);

// 🎈 Balloons
const balloons = [];
const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff69b4];
for (let i = 0; i < 20; i++) {
    const balloonMaterial = new THREE.MeshPhongMaterial({ color: colors[Math.floor(Math.random() * colors.length)] });
    const balloon = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), balloonMaterial);
    balloon.position.set(Math.random() * 10 - 5, Math.random() * 5, Math.random() * 10 - 5);
    scene.add(balloon);
    balloons.push(balloon);
}

// 💡 Lighting
const light = new THREE.PointLight(0xffffff, 1);
light.position.set(10, 10, 10);
scene.add(light);

const ambient = new THREE.AmbientLight(0x404040, 2);
scene.add(ambient);

camera.position.z = 8;

// 🎬 Animation
function animate() {
    requestAnimationFrame(animate);

    // Rotate cake
    cake.rotation.y += 0.01;
    topLayer.rotation.y += 0.01;

    // Flicker flame
    flame.scale.set(1 + Math.sin(Date.now() * 0.01) * 0.1, 1 + Math.sin(Date.now() * 0.02) * 0.1, 1);

    // Float balloons
    balloons.forEach(b => {
        b.position.y += 0.02;
        if (b.position.y > 6) b.position.y = -2;
    });

    renderer.render(scene, camera);
}
animate();

// Handle Resize
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
