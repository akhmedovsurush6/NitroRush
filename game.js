import * as THREE from 'three';

const canvas = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b8d9);
scene.fog = new THREE.Fog(0x87b8d9, 100, 260);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

scene.add(new THREE.HemisphereLight(0xddeeff, 0x2d3d20, 2));
const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(-30, 60, 20);
sun.castShadow = true;
scene.add(sun);

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 600),
  new THREE.MeshStandardMaterial({ color: 0x25272d, roughness: 0.9 })
);
road.rotation.x = -Math.PI / 2;
road.position.z = -220;
road.receiveShadow = true;
scene.add(road);

for (let i = 0; i < 30; i++) {
  const mountain = new THREE.Mesh(
    new THREE.ConeGeometry(18 + Math.random() * 22, 35 + Math.random() * 30, 5),
    new THREE.MeshStandardMaterial({ color: i % 2 ? 0x668168 : 0x7b8e72, roughness: 1 })
  );
  const side = i % 2 ? -1 : 1;
  mountain.position.set(side * (28 + Math.random() * 22), 12, 20 - i * 18);
  scene.add(mountain);
}

for (let i = 0; i < 60; i++) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(.18, .02, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  line.position.set(0, .02, 10 - i * 10);
  scene.add(line);
}

const car = new THREE.Group();
const body = new THREE.Mesh(
  new THREE.BoxGeometry(2.3, .55, 4.5),
  new THREE.MeshStandardMaterial({ color: 0xff1f49, metalness: .7, roughness: .25 })
);
body.position.y = .65;
body.castShadow = true;
car.add(body);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.8, .55, 2),
  new THREE.MeshStandardMaterial({ color: 0x141821, metalness: .8, roughness: .15 })
);
cabin.position.set(0, 1.15, -.2);
car.add(cabin);

for (const x of [-1.15, 1.15]) {
  for (const z of [-1.35, 1.35]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(.55, .55, .32, 20),
      new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .7 })
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, .48, z);
    car.add(wheel);
  }
}
car.position.set(0, 0, 6);
scene.add(car);

camera.position.set(0, 5, 13);
camera.lookAt(car.position);

const keys = {};
let speed = 0;
let started = false;
let distance = 0;
let lap = 1;

addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

for (const button of document.querySelectorAll('#controls button')) {
  const key = button.dataset.key;
  const down = () => keys[key] = true;
  const up = () => keys[key] = false;
  button.addEventListener('pointerdown', down);
  button.addEventListener('pointerup', up);
  button.addEventListener('pointercancel', up);
}

document.querySelector('#startButton').addEventListener('click', () => {
  started = true;
  document.querySelector('#startScreen').classList.add('hidden');
  document.querySelector('#hud').style.display = 'flex';
});

function animate() {
  requestAnimationFrame(animate);

  if (started) {
    const accelerating = keys.w || keys.arrowup || keys.up;
    const braking = keys.s || keys.arrowdown;

    if (accelerating) speed = Math.min(speed + .018, 1);
    else speed = Math.max(speed - .008, 0);
    if (braking) speed = Math.max(speed - .025, 0);

    const turn = (keys.a || keys.arrowleft || keys.left ? 1 : 0) -
                 (keys.d || keys.arrowright || keys.right ? 1 : 0);
    car.position.x -= turn * (.09 + speed * .08);
    car.position.x = THREE.MathUtils.clamp(car.position.x, -7.2, 7.2);
    car.rotation.z = THREE.MathUtils.lerp(car.rotation.z, turn * -.12, .12);

    distance += speed;
    if (distance > 900 && lap < 3) {
      distance = 0;
      lap++;
      document.querySelector('#lap').textContent = `${lap} / 3`;
    }

    road.position.z += speed * 1.4;
    if (road.position.z > 80) road.position.z = -220;

    for (const object of scene.children) {
      if (object.geometry?.type === 'ConeGeometry') {
        object.position.z += speed * 1.4;
        if (object.position.z > 30) object.position.z -= 540;
      }
      if (object.geometry?.type === 'BoxGeometry' && object !== body && object !== cabin) {
        object.position.z += speed * 1.4;
        if (object.position.z > 20) object.position.z -= 600;
      }
    }

    document.querySelector('#speed').textContent = Math.round(speed * 260);
  }

  camera.position.x = THREE.MathUtils.lerp(camera.position.x, car.position.x * .35, .08);
  camera.lookAt(car.position.x, 1, car.position.z - 5);
  renderer.render(scene, camera);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

animate();
