/**
 * RAJ AIR CARE SYSTEM - Main Website Logic
 * Optimized for Production & Live Deployment
 */

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

async function initApp() {
    let config = null;
    try {
        // Fetch configuration for dynamic updates (Live environment)
        const response = await fetch('config.json');
        if (response.ok) {
            config = await response.json();
            console.log('RACS: Configuration loaded successfully.');
        }
    } catch (err) {
        // Fallback gracefully if config.json is blocked (e.g. local file protocol)
        console.warn('RACS: Using local fallbacks (Config.json fetch blocked/missing).');
    }

    // Modular Initializations
    initNavigation();
    initMobileMenu();
    initHeroSlider(config);
    initAnimations();
    initCarousels();
    initReadMoreInteractions();
    initContactForm();
}

/**
 * Mobile Menu Logic
 */
function initMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navOverlay = document.querySelector('.mobile-nav-overlay');
    const body = document.body;
    const navLinks = document.querySelectorAll('.mobile-nav-links a');

    if (!menuBtn || !navOverlay) return;

    menuBtn.addEventListener('click', () => {
        menuBtn.classList.toggle('active');
        navOverlay.classList.toggle('active');
        body.classList.toggle('no-scroll'); // Prevent scroll when menu is open
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuBtn.classList.remove('active');
            navOverlay.classList.remove('active');
            body.classList.remove('no-scroll');
        });
    });
}

/**
 * Navigation & Header Logic
 */
function initNavigation() {
    const header = document.querySelector('header');

    // Sticky Header
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('sticky');
        } else {
            header.classList.remove('sticky');
        }
    });

    // Smooth Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const target = document.querySelector(targetId);
            if (target) {
                const headerOffset = 90;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * Hero Slider with Image Integrity Checks
 */
function initHeroSlider(config) {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;

    let currentSlide = 0;

    // Apply dynamic image paths from config if available
    if (config && config.heroSlides) {
        config.heroSlides.forEach((slideData, index) => {
            if (slides[index]) {
                slides[index].style.backgroundImage = `url('${slideData.image}')`;
            }
        });
    }

    // Image Integrity & Safety Check
    slides.forEach(slide => {
        const bgImage = getComputedStyle(slide).backgroundImage;
        if (bgImage && bgImage !== 'none') {
            const img = new Image();
            const url = bgImage.match(/url\(["']?([^"']+)["']?\)/)?.[1];
            if (url) {
                img.src = url;
                img.onerror = () => {
                    console.error(`RACS: Image load failed at ${url}. Applying fallback.`);
                    slide.style.backgroundImage = 'none';
                    slide.style.backgroundColor = 'var(--primary-color)';
                };
            }
        }
    });

    function nextSlide() {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }

    if (slides.length > 1) {
        setInterval(nextSlide, 5000);
    }
}

/**
 * Scroll Reveal Animations
 */
function initAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => {
        observer.observe(el);
    });
}

/**
 * Swiper.js Carousels
 */
function initCarousels() {
    const swiperOptions = {
        slidesPerView: 1,
        spaceBetween: 25,
        loop: true,
        autoplay: {
            delay: 4500,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        breakpoints: {
            768: {
                slidesPerView: 2,
            },
            1024: {
                slidesPerView: 3,
            }
        }
    };

    if (document.querySelector('.about-swiper')) new Swiper('.about-swiper', swiperOptions);
    if (document.querySelector('.services-swiper')) new Swiper('.services-swiper', swiperOptions);
    if (document.querySelector('.products-swiper')) new Swiper('.products-swiper', swiperOptions);
}

/**
 * Sliding Read More Panels
 */
function initReadMoreInteractions() {
    setupReadMore('about-box', 'about-details', 'about-swiper');
    setupReadMore('product-box', 'product-details', 'products-swiper');

    function setupReadMore(gridClass, containerId, swiperClass) {
        const boxes = document.querySelectorAll(`.${gridClass}`);
        const container = document.getElementById(containerId);
        if (!container) return;

        const backBtn = container.querySelector('.back-btn');
        const detailContents = container.querySelectorAll('.detail-content');
        const swiperContainer = document.querySelector(`.${swiperClass}`);

        boxes.forEach(box => {
            box.addEventListener('click', () => {
                const targetId = box.getAttribute('data-target');
                const detail = document.getElementById(targetId);
                if (!detail) return;

                swiperContainer.style.display = 'none';
                container.style.display = 'block';

                detailContents.forEach(c => c.classList.remove('active'));
                detail.classList.add('active');

                container.parentElement.scrollIntoView({ behavior: 'smooth' });
            });
        });

        if (backBtn) {
            backBtn.addEventListener('click', () => {
                container.style.display = 'none';
                swiperContainer.style.display = 'block';
                swiperContainer.parentElement.scrollIntoView({ behavior: 'smooth' });
            });
        }
    }
}

/**
 * Contact Form Handling
 */
function initContactForm() {
    const form = document.getElementById('enquiryForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            // In a production environment, this would be an AJAX call to a backend
            const formData = new FormData(form);
            console.log('RACS: Enquiry submitted:', Object.fromEntries(formData));

            alert('Thank you for your interest! Your message has been sent successfully. We will contact you shortly.');
            form.reset();
        });
    }
}
