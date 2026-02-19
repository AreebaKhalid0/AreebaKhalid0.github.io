// Global Variables
let scene, camera, renderer, particles;
const clock = new THREE.Clock();

// --- 1. Loader Logic ---
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    const progressBar = document.querySelector('.progress-bar-fill');
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => {
                gsap.to(loader, { 
                    opacity: 0, 
                    duration: 1, 
                    onComplete: () => {
                        loader.style.display = 'none';
                        initBackground();
                        initAnimations();
                    } 
                });
            }, 500);
        }
        progressBar.style.width = progress + '%';
    }, 100);
});

// --- 2. Custom Cursor ---
const cursorGlow = document.getElementById('cursor-glow');
document.addEventListener('mousemove', (e) => {
    gsap.to(cursorGlow, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.1
    });
});

// --- 3. Three.js Background (Data Streams) ---
function initBackground() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('three-container').appendChild(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const count = 3000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
        // Positions
        positions[i] = (Math.random() - 0.5) * 15;
        positions[i + 1] = (Math.random() - 0.5) * 15;
        positions[i + 2] = (Math.random() - 0.5) * 15;

        // Colors (Neon Blue and Purple)
        const isBlue = Math.random() > 0.5;
        colors[i] = isBlue ? 0 : 0.41;     // R
        colors[i + 1] = isBlue ? 0.96 : 0; // G
        colors[i + 2] = isBlue ? 1 : 1;    // B
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.02,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);

    window.addEventListener('resize', onWindowResize);
    animateBackground();
}

function animateBackground() {
    requestAnimationFrame(animateBackground);
    const elapsed = clock.getElapsedTime();

    particles.rotation.y = elapsed * 0.05;
    particles.rotation.x = elapsed * 0.03;

    // Pulse effect
    particles.material.opacity = 0.4 + Math.sin(elapsed) * 0.2;

    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// --- 4. Main Animations ---
function initAnimations() {
    // AOS Init
    AOS.init({
        duration: 1000,
        once: true,
        mirror: false
    });

    // Typed.js Effect
    new Typed('.typing-text', {
        strings: ['FUTURE', 'GENOME', 'AI FRONTIER', 'INTELLIGENCE'],
        typeSpeed: 100,
        backSpeed: 50,
        loop: true,
        backDelay: 2000
    });

    // Vanilla Tilt Init
    VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
        max: 15,
        speed: 400,
        glare: true,
        "max-glare": 0.3,
    });

    // Stats Counter Animation
    const stats = document.querySelectorAll('.stat-num');
    const observerOptions = { threshold: 0.5 };
    
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const countTo = parseInt(target.getAttribute('data-target'));
                let current = 0;
                const duration = 2000;
                const stepTime = Math.abs(Math.floor(duration / countTo));
                
                const timer = setInterval(() => {
                    current += 1;
                    target.textContent = current;
                    if (current == countTo) {
                        clearInterval(timer);
                        target.textContent = countTo + (target.textContent.includes('%') ? '' : '+');
                    }
                }, stepTime);
                
                statsObserver.unobserve(target);
            }
        });
    }, observerOptions);

    stats.forEach(stat => statsObserver.observe(stat));

    // Skills Progress Bar Animation
    const skillsSection = document.getElementById('skills');
    const skillBars = document.querySelectorAll('.skill-progress');
    
    const skillsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                skillBars.forEach(bar => {
                    const width = bar.getAttribute('data-width');
                    bar.style.width = width;
                });
                skillsObserver.unobserve(skillsSection);
            }
        });
    }, observerOptions);

    skillsObserver.observe(skillsSection);
}

// Smooth Scroll for Nav Links
document.querySelectorAll('.nav-link').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        const navHeight = document.querySelector('.navbar').offsetHeight;

        window.scrollTo({
            top: targetElement.offsetTop - navHeight,
            behavior: 'smooth'
        });

        // Close mobile nav if open
        const navbarCollapse = document.querySelector('.navbar-collapse');
        if (navbarCollapse.classList.contains('show')) {
            document.querySelector('.navbar-toggler').click();
        }
    });
});

// Navbar active link on scroll
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    const navHeight = document.querySelector('.navbar').offsetHeight;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - navHeight - 100) {
            current = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });

    // Navbar transparency change
    const nav = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        nav.style.padding = '0.8rem 0';
        nav.style.background = 'rgba(11, 15, 26, 0.95)';
    } else {
        nav.style.padding = '1.5rem 0';
        nav.style.background = 'rgba(11, 15, 26, 0.7)';
    }
});
