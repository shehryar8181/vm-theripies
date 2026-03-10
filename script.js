gsap.registerPlugin(ScrollTrigger);

const STACK_BUTTONS = [
    ['our hands', 'our heart', 'flow'],
    ['questions', 'contact', 'book now']
];

function renderStackButton(label, href, isFirst) {
    const wrapClass = isFirst ? '' : '-ms-0 lg:-ms-[0.7vw]';
    return `
        <div class="${wrapClass}">
            <a href="${href || '#'}" class="btn reveal-item opacity-0 flex items-center gap-2 lg:gap-[0.5vw] w-fit border px-5 py-2 lg:px-[1vw] lg:py-[0.6vw] border-[#253528] bg-white rounded-full">
                <span class="text-[var(--light-black)] font-bold">${label}</span>
                <span class="arrow-icon bg-[#253528] rounded-full lg:h-[1.667vw] lg:w-[1.667vw] h-6 w-6 flex items-center justify-center">
                    <img src="images/arrow.svg" class="lg:w-[0.833vw] lg:h-[0.833vw] w-3 h-3" alt=""
                        aria-hidden="true">
                </span>
            </a>
        </div>
    `;
}

function renderStackButtons() {
    const row1 = document.getElementById('stack-buttons-row-1');
    const row2 = document.getElementById('stack-buttons-row-2');
    if (!row1 || !row2) return;

    row1.innerHTML = STACK_BUTTONS[0].map((label, i) => renderStackButton(label, '#', i === 0)).join('');
    row2.innerHTML = STACK_BUTTONS[1].map((label, i) => renderStackButton(label, '#', i === 0)).join('');
}

function textReveal(selector, options = {}) {
    const {
        stagger = 0.03,
        delay = 0,
        duration = 1,
        y = '100%',
        ease = 'power2.inOut',
        timeline = null
    } = options;

    const elements = document.querySelectorAll(selector);
    if (!elements.length) return timeline;

    const position = timeline ? '>' : undefined;

    elements.forEach((el) => {
        const text = el.textContent.trim();
        const words = text.split(/\s+/).filter(Boolean);
        el.innerHTML = words.map((word) => `<span class="reveal-line"><span class="reveal-word">${word}</span></span>`).join(' ');
        const wordSpans = el.querySelectorAll('.reveal-word');

        const setVars = { y };
        const toVars = { y: 0, duration, stagger, ease };

        if (timeline) {
            timeline.set(wordSpans, setVars, position);
            timeline.to(wordSpans, toVars, position);
        } else {
            gsap.set(wordSpans, setVars);
            gsap.to(wordSpans, { ...toVars, delay });
        }
    });

    return timeline;
}

function textRevealScroll(selector, options = {}) {
    const {
        stagger = 0.01,
        duration = 0.8,
        y = '100%',
        ease = 'power2.inOut',
        start = 'top 85%',
    } = options;

    const elements = document.querySelectorAll(selector);
    if (!elements.length) return;

    elements.forEach((el) => {
        const text = el.textContent.trim();
        const words = text.split(/\s+/).filter(Boolean);
        el.innerHTML = words.map((word) => `<span class="reveal-line"><span class="reveal-word">${word}</span></span>`).join(' ');
        const wordSpans = el.querySelectorAll('.reveal-word');

        gsap.set(wordSpans, { y });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: el,
                start,
                toggleActions: 'play none none none'
            }
        });
        tl.to(wordSpans, { y: 0, duration, stagger, ease });
    });
}

function getFromValue(direction, distance = 40) {
    const d = String(direction).toLowerCase();
    if (d === 'up') return { y: distance, x: 0 };
    if (d === 'down') return { y: -distance, x: 0 };
    if (d === 'left') return { y: 0, x: distance };
    if (d === 'right') return { y: 0, x: -distance };
    return { y: distance, x: 0 };
}

function animateByDataAttributes(selector = '[data-animate]', options = {}) {
    const { start = 'top 80%', ease = 'power2.out', distance = 100 } = options;
    const elements = document.querySelectorAll(selector);
    if (!elements.length) return;

    elements.forEach((el) => {
        const direction = el.dataset.animateDirection || el.dataset.animate || 'up';
        const duration = parseFloat(el.dataset.animateDuration) || 0.6;
        const delay = parseFloat(el.dataset.animateDelay) || 0;
        const from = getFromValue(direction, distance);

        gsap.set(el, { opacity: 0, ...from });
        gsap.to(el, {
            opacity: 1,
            y: 0,
            x: 0,
            duration,
            delay,
            ease,
            scrollTrigger: {
                trigger: el,
                start,
                toggleActions: 'play none none none'
            }
        });
    });
}

function elementRevealStackScroll(selector, options = {}) {
    const {
        childSelector = '.reveal-item',
        duration = 0.8,
        stagger = 0.1,
        ease = 'none',
        start = 'top 85%',
        opacity = undefined
    } = options;

    const containers = document.querySelectorAll(selector);
    if (!containers.length) return;

    containers.forEach((container) => {
        const children = container.querySelectorAll(childSelector);
        if (!children.length) return;

        const containerRect = container.getBoundingClientRect();
        const offsets = Array.from(children).map((child) => {
            const r = child.getBoundingClientRect();
            return r.left - containerRect.left;
        });

        const setVars = { x: (i) => -offsets[i] };
        if (opacity !== undefined) setVars.opacity = opacity;
        gsap.set(children, setVars);

        const toVars = { x: 0, duration, stagger, ease };
        if (opacity !== undefined) toVars.opacity = 1;
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: container,
                start,
                toggleActions: 'play none none none'
            }
        });
        tl.to(children, toVars);
    });
}

const lenis = new Lenis();

// Synchronize Lenis scrolling with GSAP's ScrollTrigger plugin
lenis.on('scroll', ScrollTrigger.update);

// Add Lenis's requestAnimationFrame (raf) method to GSAP's ticker
// This ensures Lenis's smooth scroll animation updates on each GSAP tick
gsap.ticker.add((time) => {
    lenis.raf(time * 1000); // Convert time from seconds to milliseconds
});

// Disable lag smoothing in GSAP to prevent any delay in scroll animations
gsap.ticker.lagSmoothing(0);

renderStackButtons();

const heroTl = gsap.timeline({ delay: 0.9 });
heroTl.set('.hero-title-wrap', { opacity: 1 });
textReveal('.hero-title', { timeline: heroTl, stagger: 0.04 });
heroTl.set('.hero-subtitle-wrap', { opacity: 1, delay: -0.6 });
textReveal('.hero-subtitle', { timeline: heroTl, stagger: 0.05 });

textRevealScroll('.reveal-scroll');
textRevealScroll('.reveal-scroll-sub', { stagger: 0.03, start: 'top 88%' });

elementRevealStackScroll('.reveal-group-stack', { childSelector: '.reveal-item', opacity: 0, stagger: 0.12 });
animateByDataAttributes();

(function initRevealOpacity() {
    const elements = document.querySelectorAll('.reveal-opacity');
    if (!elements.length) return;
    elements.forEach((el) => {
        gsap.set(el, { opacity: 0 });
        gsap.to(el, {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 75%',
                toggleActions: 'play none none none'
            }
        });
    });
})();

(function initBlobImgAnimation() {
    const blobImg = document.querySelector('.blob-img-animate');
    if (!blobImg) return;

    gsap.set(blobImg, { opacity: 0, y: 200 });

    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: blobImg,
            start: 'top 50%',
            toggleActions: 'play none none none'
        }
    });

    tl.to(blobImg, {
        opacity: 1,
        y: 0,
        duration: 1.15,
        ease: 'power2.out'
    }).call(() => {
        blobImg.classList.add('blob-float-active');
    });
})();

// Work section border + column content animation
(function initWorkSection() {
    const blocks = document.querySelectorAll('.work-section-block');
    if (!blocks.length) return;

    blocks.forEach((block) => {
        const leftCol = block.querySelector('.col-span-1');
        const rightCol = block.querySelector('.col-span-2');

        gsap.set(block, { '--work-border-scale': 0 });
        if (leftCol) gsap.set(leftCol, { opacity: 0, y: 40 });
        if (rightCol) gsap.set(rightCol, { opacity: 0, y: 40 });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: block,
                start: 'top 80%',
                toggleActions: 'play none none none'
            }
        });

        tl.to(block, {
            '--work-border-scale': 1,
            duration: 0.9,
            ease: 'power2.out'
        });

        if (leftCol) {
            tl.to(leftCol, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power2.out'
            }, '-=0.4');
        }

        if (rightCol) {
            tl.to(rightCol, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power2.out'
            }, '-=0.6');
        }
    });
})();

// Header background after 100vh scroll + logo swap at 20vh
(function initHeaderScroll() {
    const header = document.querySelector('header');
    const logoWrap = document.querySelector('.logo');
    const logoText = document.querySelector('.logo-text');
    const logoSvgLink = document.querySelector('.logo-svg-link');
    const logoPaths = logoSvgLink ? logoSvgLink.querySelectorAll('.logo-path') : [];

    if (!header) return;

    let logoSwitched = false;

    function animateLogoPaths() {
        if (!logoPaths.length || logoSwitched) return;
        gsap.set(logoPaths, { y: 100, opacity: 0 });
        gsap.to(logoPaths, {
            y: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.2,
            ease: 'power2.out'
        });
        logoSwitched = true;
    }

    function onScroll() {
        const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        const vh20 = window.innerHeight * 0.2;

        if (scrollY > window.innerHeight) {
            header.classList.add('header-scrolled');
        } else {
            header.classList.remove('header-scrolled');
        }

        if (logoWrap && logoText && logoSvgLink) {
            if (scrollY >= vh20) {
                logoWrap.classList.add('logo-show-svg');
                animateLogoPaths();
            } else {
                logoWrap.classList.remove('logo-show-svg');
                logoSwitched = false;
            }
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();

window.addEventListener('load', () => {
    ScrollTrigger.refresh();
});

(function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const circle = document.getElementById('mobile-nav-circle');
    const iconOpen = document.getElementById('nav-icon-open');
    const iconClose = document.getElementById('nav-icon-close');
    if (!toggle || !mobileNav || !circle || !iconOpen || !iconClose) return;

    function setCircleOrigin() {
        const rect = toggle.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        circle.style.left = `${x}px`;
        circle.style.top = `${y}px`;
    }

    function openMenu() {
        setCircleOrigin();
        mobileNav.classList.add('is-open');
        mobileNav.setAttribute('aria-hidden', 'false');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Close menu');
        iconOpen.style.display = 'none';
        iconClose.style.display = 'block';
        document.body.classList.add('menu-open');
    }

    function closeMenu() {
        mobileNav.classList.remove('is-open');
        mobileNav.setAttribute('aria-hidden', 'true');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
        iconOpen.style.display = '';
        iconClose.style.display = 'none';
        document.body.classList.remove('menu-open');
    }

    window.addEventListener('resize', () => {
        if (mobileNav.classList.contains('is-open')) setCircleOrigin();
    });

    toggle.addEventListener('click', () => {
        if (mobileNav.classList.contains('is-open')) closeMenu();
        else openMenu();
    });

    const closeBtn = document.getElementById('mobile-nav-close');
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);

    mobileNav.querySelectorAll('nav a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) closeMenu();
    });
})();
