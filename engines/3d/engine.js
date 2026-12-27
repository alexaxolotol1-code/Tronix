export async function launch(canvas, controls = {}) {
  const T = await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
  if (!canvas.isConnected) return () => {};

  const renderer = new T.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.3));
  const scene = new T.Scene();
  scene.background = new T.Color(0x91c9ed);
  const camera = new T.PerspectiveCamera(70, 1, 0.1, 140);
  scene.add(new T.HemisphereLight(0xffffff, 0x506079, 2));
  const sunlight = new T.DirectionalLight(0xffffff, 1.5);
  sunlight.position.set(-8, 18, 10);
  scene.add(sunlight);

  const geometry = new T.BoxGeometry(1, 1, 1);
  const materials = {
    ground: new T.MeshLambertMaterial({ color: 0x6ca871 }),
    stone: new T.MeshLambertMaterial({ color: 0xb6c4d2 }),
    plaza: new T.MeshLambertMaterial({ color: 0x718da3 }),
    trim: new T.MeshLambertMaterial({ color: 0x55c5ca }),
    wall: new T.MeshLambertMaterial({ color: 0xc8e7e5 }),
    floor: new T.MeshLambertMaterial({ color: 0x99ccc7 }),
    carpet: new T.MeshLambertMaterial({ color: 0x6c7897 }),
    wood: new T.MeshLambertMaterial({ color: 0x795541 }),
    dark: new T.MeshLambertMaterial({ color: 0x303d4a }),
    outside: new T.MeshLambertMaterial({ color: 0x67a66f }),
    leaves: new T.MeshLambertMaterial({ color: 0x43865e }),
    glass: new T.MeshLambertMaterial({ color: 0x9ee8f2, transparent: true, opacity: 0.55 }),
    skin: new T.MeshLambertMaterial({ color: 0xe6b38b }),
    top: new T.MeshLambertMaterial({ color: 0x2c8fbc }),
    pants: new T.MeshLambertMaterial({ color: 0x414c63 })
  };
  const solids = [];
  function box(parent, x, y, z, w, h, d, material, solid = false) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    if (solid) solids.push({ x, y, z, w, h, d });
    return mesh;
  }

  let spawn = { x: 0, y: 0.24, z: 7 };
  let lamp;
  if (controls.environment === 'home') {
    spawn = { x: 0, y: 0, z: -1.5 };
    box(scene, 0, -0.15, 0, 14, 0.3, 14, materials.floor, true);
    box(scene, 0, 0.012, 0.5, 10, 0.03, 8, materials.carpet);
    box(scene, -7.1, 3, 0, 0.3, 6, 14, materials.wall, true);
    box(scene, 7.1, 3, 0, 0.3, 6, 14, materials.wall, true);

    box(scene, -5.5, 3, -7.1, 3, 6, 0.3, materials.wall, true);
    box(scene, 5.5, 3, -7.1, 3, 6, 0.3, materials.wall, true);
    box(scene, 0, 0.7, -7.1, 8, 1.4, 0.3, materials.wall, true);
    box(scene, 0, 5.3, -7.1, 8, 1.4, 0.3, materials.wall, true);
    box(scene, 0, 3, -7, 7.9, 3.15, 0.08, materials.glass);
    for (const x of [-4, 0, 4]) box(scene, x, 3, -6.88, 0.12, 3.5, 0.12, materials.trim);
    for (const y of [1.25, 4.75]) box(scene, 0, y, -6.88, 8, 0.12, 0.12, materials.trim);

    box(scene, -5.5, 3, 7.1, 3, 6, 0.3, materials.wall, true);
    box(scene, 5.5, 3, 7.1, 3, 6, 0.3, materials.wall, true);
    box(scene, 0, 5.3, 7.1, 8, 1.4, 0.3, materials.wall, true);
    box(scene, 0, 0.25, 7.1, 8, 0.5, 0.3, materials.wall, true);
    for (const side of [-1, 1]) box(scene, side * 1.55, 2.8, 7.1, 0.16, 5.6, 0.2, materials.wood);
    box(scene, 0, 5.65, 7.1, 3.25, 0.18, 0.2, materials.wood);

    for (let index = 0; index < 5; index++) {
      const top = 0.8 - index * 0.16;
      box(scene, 0, top - 0.1, 7.8 + index * 0.9, 2.8, 0.2, 1.2, materials.wood, true);
    }
    box(scene, 0, -0.12, 12, 28, 0.24, 12, materials.outside, true);
    for (const side of [-1, 1]) {
      box(scene, side * 5, 1, 10, 0.25, 2, 0.25, materials.wood);
      box(scene, side * 5, 2.4, 10, 2.2, 2.2, 2.2, materials.leaves);
    }
    box(scene, 0, 0.35, -2.5, 2.6, 0.7, 0.9, materials.wood, true);
    box(scene, 0, 0.75, -2.5, 0.15, 0.12, 0.15, materials.dark);

    box(scene, -4.3, 3.45, -1, 5, 0.3, 6, materials.plaza, true);
    for (let index = 0; index < 6; index++) {
      const top = 0.45 + index * 0.48;
      box(scene, -1.1 - index * 0.65, top - 0.2, 1.3, 1.05, 0.4, 1.5, materials.stone, true);
    }
    box(scene, -5, 3.85, -1.2, 1.7, 0.7, 0.9, materials.wood, true);
    box(scene, -5, 4.55, -1.2, 0.9, 0.65, 0.1, materials.dark);
    box(scene, -5, 4.55, -1.12, 0.75, 0.48, 0.02, materials.trim);

    box(scene, 0, 5.65, 0, 0.18, 0.7, 0.18, materials.wood);
    box(scene, 0, 5.25, 0, 0.75, 0.2, 0.75, materials.trim);
    lamp = new T.PointLight(0xffe7b0, 1.8, 18);
    lamp.position.set(0, 4.9, 0);
    scene.add(lamp);
  } else {
    box(scene, 0, -0.5, 0, 90, 1, 90, materials.ground, true);
    box(scene, 0, 0.12, 5, 14, 0.24, 12, materials.plaza, true);
    box(scene, 0, 0.255, 5, 10, 0.03, 8, materials.trim);
    for (const side of [-1, 1]) {
      box(scene, side * 6, 2.2, 5, 0.65, 4.1, 0.65, materials.stone, true);
      box(scene, side * 6, 4.3, 5, 0.85, 0.22, 0.85, materials.trim);
    }
    box(scene, 0, 4.15, 5, 12.65, 0.65, 0.65, materials.stone, true);
    [[0, 1.2, -7, 4, 0.5, 4], [5, 2.4, -12, 4, 0.5, 4], [-2, 3.5, -18, 4, 0.5, 4]]
      .forEach(platform => box(scene, ...platform, materials.stone, true));
  }

  const rig = new T.Group();
  scene.add(rig);
  box(rig, 0, 2.75, 0, 0.8, 0.75, 0.75, materials.skin);
  box(rig, 0, 1.85, 0, 0.85, 1.05, 0.5, materials.top);
  const limbs = [];
  for (const side of [-1, 1]) {
    const arm = new T.Group();
    arm.position.set(side * 0.58, 2.25, 0);
    rig.add(arm);
    box(arm, 0, -0.45, 0, 0.3, 0.9, 0.34, materials.skin);
    limbs.push(arm);

    const leg = new T.Group();
    leg.position.set(side * 0.24, 1.075, 0);
    rig.add(leg);
    box(leg, 0, -0.55, 0, 0.36, 1.05, 0.4, materials.pants);
    limbs.push(leg);
  }

  const player = { ...spawn };
  const playerHalfWidth = 0.38;
  const playerHalfDepth = 0.34;
  const playerHeight = 2.8;
  let velocityY = 0;
  let grounded = false;
  let jumpPressed = false;
  let yaw = 0;
  let pitch = 0.3;
  let zoom = controls.environment === 'home' ? 5 : 8;
  const keys = new Set();
  let dragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let alive = true;
  let frameId;
  let lastFrame = performance.now();

  function togglePointerLock() {
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock();
      return;
    }
    const result = canvas.requestPointerLock?.();
    result?.catch(error => console.warn('Pointer lock request failed:', error));
  }

  const keyDown = event => {
    if (event.code === 'ControlLeft' || event.code === 'ControlRight') {
      event.preventDefault();
      if (!event.repeat) togglePointerLock();
      return;
    }
    if (!event.repeat && event.code === 'Space') jumpPressed = true;
    keys.add(event.code);
    if (event.code === 'Space') event.preventDefault();
  };
  const keyUp = event => keys.delete(event.code);
  const clearKeys = () => keys.clear();
  const pointerDown = event => {
    if (event.button !== 0 || document.pointerLockElement === canvas) return;
    dragging = true;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
  };
  const pointerUp = () => { dragging = false; };
  const pointerMove = event => {
    const sensitivity = Math.max(1, Math.min(10, Number(controls.getMouseSensitivity?.()) || 5)) * 0.0006;
    if (document.pointerLockElement === canvas) {
      yaw -= event.movementX * sensitivity;
      pitch = Math.max(-0.2, Math.min(1.1, pitch + event.movementY * sensitivity));
    } else if (dragging) {
      yaw -= (event.clientX - lastPointerX) * sensitivity;
      pitch = Math.max(-0.2, Math.min(1.1, pitch + (event.clientY - lastPointerY) * sensitivity));
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
    }
  };
  const wheel = event => {
    event.preventDefault();
    zoom = Math.max(3, Math.min(14, zoom + Math.sign(event.deltaY)));
  };

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('blur', clearKeys);
  canvas.addEventListener('pointerdown', pointerDown);
  window.addEventListener('pointerup', pointerUp);
  window.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('wheel', wheel, { passive: false });

  function resize() {
    const width = canvas.clientWidth || 1000;
    const height = canvas.clientHeight || 600;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function overlapsPlayerHorizontally(solid) {
    return Math.abs(player.x - solid.x) < playerHalfWidth + solid.w / 2
      && Math.abs(player.z - solid.z) < playerHalfDepth + solid.d / 2;
  }

  function moveHorizontal(axis, distance) {
    if (!distance) return;
    player[axis] += distance;
    for (const solid of solids) {
      const bottom = solid.y - solid.h / 2;
      const top = solid.y + solid.h / 2;
      if (player.y >= top - 0.001 || player.y + playerHeight <= bottom + 0.001) continue;
      const half = axis === 'x' ? playerHalfWidth : playerHalfDepth;
      const otherAxis = axis === 'x' ? 'z' : 'x';
      const otherHalf = axis === 'x' ? playerHalfDepth : playerHalfWidth;
      const otherSize = axis === 'x' ? solid.d : solid.w;
      if (Math.abs(player[otherAxis] - solid[otherAxis]) >= otherHalf + otherSize / 2) continue;
      const face = solid[axis] + (distance > 0 ? -1 : 1) * (solid[axis === 'x' ? 'w' : 'd'] / 2 + half);
      if ((distance > 0 && player[axis] > face) || (distance < 0 && player[axis] < face)) {
        player[axis] = face;
      }
    }
  }

  function moveVertically(distance) {
    const previousY = player.y;
    player.y += distance;
    grounded = false;
    for (const solid of solids) {
      if (!overlapsPlayerHorizontally(solid)) continue;
      const bottom = solid.y - solid.h / 2;
      const top = solid.y + solid.h / 2;
      if (velocityY <= 0 && previousY >= top - 0.001 && player.y <= top) {
        player.y = top;
        velocityY = 0;
        grounded = true;
      } else if (velocityY > 0 && previousY + playerHeight <= bottom + 0.001
          && player.y + playerHeight >= bottom) {
        player.y = bottom - playerHeight;
        velocityY = 0;
      }
    }
  }

  function movementInput() {
    const arrows = controls.getMovementPreset?.() === 'arrows';
    const forward = arrows ? 'ArrowUp' : 'KeyW';
    const backward = arrows ? 'ArrowDown' : 'KeyS';
    const left = arrows ? 'ArrowLeft' : 'KeyA';
    const right = arrows ? 'ArrowRight' : 'KeyD';
    return {
      forward: Number(keys.has(forward)) - Number(keys.has(backward)),
      strafe: Number(keys.has(right)) - Number(keys.has(left))
    };
  }

  function frame(now) {
    if (!alive) return;
    const deltaTime = Math.min(0.04, (now - lastFrame) / 1000);
    lastFrame = now;
    if (lamp) lamp.intensity = controls.getLampOn?.() === false ? 0 : 1.8;
    const { forward, strafe } = movementInput();
    const length = Math.hypot(forward, strafe) || 1;
    const speed = 5;
    moveHorizontal('x', (Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * speed * deltaTime / length);
    moveHorizontal('z', (-Math.cos(yaw) * forward + Math.sin(yaw) * strafe) * speed * deltaTime / length);

    if (jumpPressed && grounded) {
      velocityY = 8;
      grounded = false;
    }
    jumpPressed = false;
    velocityY -= 20 * deltaTime;
    moveVertically(velocityY * deltaTime);
    if (player.y < -20) {
      player.x = spawn.x;
      player.y = spawn.y;
      player.z = spawn.z;
      velocityY = 0;
    }

    rig.position.set(player.x, player.y, player.z);
    rig.rotation.y = yaw;
    const swing = forward || strafe ? Math.sin(now * 0.013) * 0.45 : 0;
    limbs[0].rotation.x = swing;
    limbs[1].rotation.x = -swing;
    limbs[2].rotation.x = -swing;
    limbs[3].rotation.x = swing;
    const target = new T.Vector3(player.x, player.y + 1.6, player.z);
    camera.position.set(
      target.x + Math.sin(yaw) * zoom * Math.cos(pitch),
      target.y + Math.sin(pitch) * zoom + 0.5,
      target.z + Math.cos(yaw) * zoom * Math.cos(pitch)
    );
    camera.lookAt(target);
    renderer.render(scene, camera);
    frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame);

  return () => {
    alive = false;
    cancelAnimationFrame(frameId);
    observer.disconnect();
    window.removeEventListener('keydown', keyDown);
    window.removeEventListener('keyup', keyUp);
    window.removeEventListener('blur', clearKeys);
    canvas.removeEventListener('pointerdown', pointerDown);
    window.removeEventListener('pointerup', pointerUp);
    window.removeEventListener('pointermove', pointerMove);
    canvas.removeEventListener('wheel', wheel);
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    geometry.dispose();
    Object.values(materials).forEach(material => material.dispose());
    renderer.dispose();
  };
}
