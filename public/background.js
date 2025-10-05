// Simple animated beams using plain Three.js (no React/bundler)
(function () {
  const canvas = document.getElementById('beams-bg');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 35);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // soft background tint
  scene.background = new THREE.Color(0x0b0b12);

  // light
  const light = new THREE.DirectionalLight(0xffffff, 1.1);
  light.position.set(5, 8, 10);
  scene.add(light);
  scene.add(new THREE.AmbientLight(0x88aaff, 0.25));

  // Create a ring of thin cylinders ("beams")
  const group = new THREE.Group();
  const beamCount = 14;
  for (let i = 0; i < beamCount; i++) {
    const radiusTop = 0.15, radiusBottom = 0.15, height = 18, radialSegments = 16;
    const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments, 1, true);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc, metalness: 0.4, roughness: 0.2, emissive: 0x0aa2ff, emissiveIntensity: 0.6
    });
    const mesh = new THREE.Mesh(geo, mat);

    const r = 9;
    const angle = (i / beamCount) * Math.PI * 2;
    mesh.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
    mesh.rotation.x = Math.PI / 2;
    mesh.rotation.z = angle;
    group.add(mesh);
  }
  scene.add(group);

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.006;
    group.rotation.z += 0.0018;
    // subtle pulse
    const s = 1 + Math.sin(t) * 0.03;
    group.scale.set(s, s, s);
    renderer.render(scene, camera);
  }
  animate();

  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', onResize);
})();
