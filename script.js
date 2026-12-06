/* ================================================================
   3D Webseite – Three.js Szene
   Erstellt eine interaktive 3D-Szene als Hintergrund
   ================================================================ */

let scene, camera, renderer, mesh, particles;
let mouseX = 0;
let mouseY = 0;
let windowHalfX = window.innerWidth / 2;
let windowHalfY = window.innerHeight / 2;

init();
animate();

function init() {
  // Szene
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0a0f, 0.002);

  // Kamera
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 5;

  // Zentrale 3D-Form (TorusKnot)
  const geometry = new THREE.TorusKnotGeometry(1, 0.3, 120, 20);
  const material = new THREE.MeshStandardMaterial({
    color: 0x00d2ff,
    wireframe: false,
    metalness: 0.6,
    roughness: 0.2,
    emissive: 0x003344,
    emissiveIntensity: 0.5
  });
  mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  // Zweiter Drahtgitter-Ring um die Form
  const wireGeo = new THREE.TorusKnotGeometry(1.05, 0.35, 60, 10);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xff0077,
    wireframe: true,
    transparent: true,
    opacity: 0.35
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  scene.add(wireMesh);

  // Partikel-Hintergrund (Sternfeld)
  const particlesGeometry = new THREE.BufferGeometry();
  const particlesCount = 800;
  const posArray = new Float32Array(particlesCount * 3);

  for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 40;
  }

  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const particlesMaterial = new THREE.PointsMaterial({
    size: 0.02,
    color: 0x4488ff,
    transparent: true,
    opacity: 0.6
  });
  particles = new THREE.Points(particlesGeometry, particlesMaterial);
  scene.add(particles);

  // Beleuchtung
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(0x00d2ff, 1.5);
  pointLight.position.set(5, 5, 5);
  scene.add(pointLight);

  const pointLight2 = new THREE.PointLight(0xff0077, 1);
  pointLight2.position.set(-5, -5, 5);
  scene.add(pointLight2);

  // Renderer
  renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('bg-canvas'), alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x0a0a0f, 1);

  // Ladeoverlay entfernen
  const loader = document.getElementById('loader');
  if (loader) {
    loader.style.opacity = '0';
    setTimeout(() => loader.remove(), 600);
  }

  // Event-Listener
  window.addEventListener('resize', onWindowResize, false);
  document.addEventListener('mousemove', onMouseMove, false);
  document.addEventListener('touchmove', onTouchMove, false);
}

function onWindowResize() {
  windowHalfX = window.innerWidth / 2;
  windowHalfY = window.innerHeight / 2;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
  mouseX = (event.clientX - windowHalfX);
  mouseY = (event.clientY - windowHalfY);
}

function onTouchMove(event) {
  if (event.touches.length === 1) {
    mouseX = (event.touches[0].clientX - windowHalfX);
    mouseY = (event.touches[0].clientY - windowHalfY);
  }
}

function animate() {
  requestAnimationFrame(animate);

  // Rotation der Hauptform
  if (mesh) {
    mesh.rotation.x += 0.008;
    mesh.rotation.y += 0.012;

    // Maus-Interaktion: sanfte Bewegung der Kamera/Objekt
    mesh.rotation.x += 0.05 * (mouseY * 0.001 - mesh.rotation.x * 0.001);
    mesh.rotation.y += 0.05 * (mouseX * 0.001 - mesh.rotation.y * 0.001);

    mesh.position.x += 0.05 * (mouseX * 0.001 - mesh.position.x * 0.001);
    mesh.position.y += 0.05 * (-mouseY * 0.001 - mesh.position.y * 0.001);
  }

  // Partikel rotieren lassen
  if (particles) {
    particles.rotation.y += 0.0005;
  }

  renderer.render(scene, camera);
}

/* ================================================================
   UI-Interaktionen
   ================================================================ */

// Navigation bei Scroll anpassen
window.addEventListener('scroll', () => {
  const nav = document.querySelector('nav');
  if (window.scrollY > 50) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
});

// Aktiver Nav-Link je nach Scrollposition
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    if (pageYOffset >= sectionTop - 200) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
});

// Mobile Menü Toggle
const menuToggle = document.getElementById('mobile-menu');
const navLinksContainer = document.querySelector('.nav-links');

menuToggle.addEventListener('click', () => {
  navLinksContainer.classList.toggle('active');
  const spans = menuToggle.querySelectorAll('span');
  if (navLinksContainer.classList.contains('active')) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 6px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -6px)';
  } else {
    spans[0].style.transform = 'none';
    spans[1].style.opacity = '1';
    spans[2].style.transform = 'none';
  }
});

// Kontakt-Formular Absenden
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button');
    const originalText = btn.textContent;
    btn.textContent = 'Wird gesendet...';
    btn.style.opacity = '0.7';
    setTimeout(() => {
      btn.textContent = 'Nachricht gesendet!';
      btn.style.background = '#00c853';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.style.opacity = '1';
        contactForm.reset();
      }, 2000);
    }, 1000);
  });
}