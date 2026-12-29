const INSTAGRAM_URL = 'https://ig.me/m/nextlink.oficial';
const EMAIL = 'nextlink018@gmail.com';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* =====================
   Abertura: clique, tecla ou rolagem pulam direto para o site
   ===================== */

const skipEvents = ['pointerdown', 'keydown', 'wheel', 'touchmove'];

function skipIntro() {
    document.documentElement.classList.add('skip-intro');
    skipEvents.forEach((name) => window.removeEventListener(name, skipIntro));
}

skipEvents.forEach((name) => window.addEventListener(name, skipIntro, { passive: true }));

document.querySelector('.intro').addEventListener('animationend', (event) => {
    if (event.target.classList.contains('intro') && !event.pseudoElement) {
        skipEvents.forEach((name) => window.removeEventListener(name, skipIntro));
    }
});

/* =====================
   Menu mobile
   ===================== */

const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');

function setMenu(open) {
    siteNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', open);
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menuToggle.querySelector('ion-icon').setAttribute('name', open ? 'close' : 'menu');
}

menuToggle.addEventListener('click', () => setMenu(!siteNav.classList.contains('is-open')));
siteNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setMenu(false);
        menuToggle.focus();
    }
});

/* =====================
   Hero: os celulares acompanham o mouse
   ===================== */

const linkStage = document.querySelector('#link-stage');

if (window.matchMedia('(hover: hover)').matches) {
    document.querySelector('.hero').addEventListener('pointermove', (event) => {
        if (reducedMotion.matches) return;
        const x = event.clientX / window.innerWidth - 0.5;
        const y = event.clientY / window.innerHeight - 0.5;
        linkStage.querySelector('.phone-front').style.translate = `${x * 24}px ${y * 32}px`;
        linkStage.querySelector('.phone-back').style.translate = `${x * -24}px ${y * -32}px`;
    });
}

/* =====================
   Efeitos só para computador com mouse
   ===================== */

const desktopMouse = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');

// Título entra palavra por palavra
function splitTitle() {
    const title = document.querySelector('.hero h1');
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    let index = 0;
    textNodes.forEach((node) => {
        const parts = node.textContent.split(/(\s+)/).filter(Boolean).map((part) => {
            if (!part.trim()) return ' ';
            const word = document.createElement('span');
            word.className = 'word';
            word.style.setProperty('--index', index++);
            word.textContent = part;
            return word;
        });
        node.replaceWith(...parts);
    });
}

// Blocos aparecem conforme a rolagem
function setupReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;
            target.classList.add('is-visible');
            observer.unobserve(target);
        });
    }, { threshold: 0.12 });

    const selector = 'main h2, .service, .demo-window, .project .left, .process li, .faq details, .contact form';
    document.querySelectorAll(selector).forEach((element) => {
        const position = [...element.parentElement.children].indexOf(element);
        if (element.matches('.service, .demo-window')) element.style.setProperty('--delay', `${position * 80}ms`);
        element.classList.add('reveal');
        observer.observe(element);
    });
}

// Cartões inclinam e a luz segue o mouse
function setupCards() {
    document.querySelectorAll('.service').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            const box = card.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width;
            const y = (event.clientY - box.top) / box.height;
            card.style.setProperty('--light-x', `${x * 100}%`);
            card.style.setProperty('--light-y', `${y * 100}%`);
            if (reducedMotion.matches) return;
            card.style.setProperty('--tilt-x', `${(0.5 - y) * 6}deg`);
            card.style.setProperty('--tilt-y', `${(x - 0.5) * 6}deg`);
        });
        card.addEventListener('pointerleave', () => {
            card.style.removeProperty('--tilt-x');
            card.style.removeProperty('--tilt-y');
        });
    });
}

// Botões principais são puxados pelo mouse
function setupMagneticButtons() {
    document.querySelectorAll('a.button').forEach((button) => {
        button.addEventListener('pointermove', (event) => {
            const box = button.getBoundingClientRect();
            const x = event.clientX - box.left - box.width / 2;
            const y = event.clientY - box.top - box.height / 2;
            button.style.translate = `${x * 0.16}px ${y * 0.24}px`;
        });
        button.addEventListener('pointerleave', () => {
            button.style.translate = '';
        });
    });
}

// Cursor: um ponto exato e um anel neon que vem atrás
function setupCursor() {
    const root = document.documentElement;
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(dot, ring);

    const mouse = { x: 0, y: 0 };
    const trail = { x: 0, y: 0 };
    let frame = 0;

    function follow() {
        const speed = reducedMotion.matches ? 1 : 0.2;
        trail.x += (mouse.x - trail.x) * speed;
        trail.y += (mouse.y - trail.y) * speed;
        ring.style.translate = `${trail.x}px ${trail.y}px`;
        const moving = Math.abs(mouse.x - trail.x) + Math.abs(mouse.y - trail.y) > 0.2;
        frame = moving ? requestAnimationFrame(follow) : 0;
    }

    document.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse' || !desktopMouse.matches) return;
        mouse.x = event.clientX;
        mouse.y = event.clientY;
        if (!root.classList.contains('has-cursor')) Object.assign(trail, mouse);
        dot.style.translate = `${mouse.x}px ${mouse.y}px`;
        const typing = event.target.closest('input[type="text"], textarea');
        root.classList.add('has-cursor');
        root.classList.toggle('cursor-visible', !typing);
        root.classList.toggle('cursor-hover', Boolean(event.target.closest('a, button, label, summary')));
        if (!frame) frame = requestAnimationFrame(follow);
    });
    document.addEventListener('pointerdown', () => root.classList.add('cursor-press'));
    document.addEventListener('pointerup', () => root.classList.remove('cursor-press'));
    root.addEventListener('pointerleave', () => root.classList.remove('cursor-visible', 'cursor-press'));
    desktopMouse.addEventListener('change', () => {
        if (!desktopMouse.matches) root.classList.remove('has-cursor', 'cursor-visible');
    });
}

if (desktopMouse.matches) {
    setupCards();
    setupCursor();
    if (!reducedMotion.matches) {
        splitTitle();
        setupReveal();
        setupMagneticButtons();
    }
}

/* =====================
   Demonstração: site + sistema
   ===================== */

const services = ['Corte', 'Barba', 'Corte e barba'];
const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
const bookings = [
    { time: '09:00', name: 'Rafael', service: 'Corte', confirmed: true },
    { time: '14:00', name: 'Bruno', service: 'Barba', confirmed: false },
];

const demoForm = document.querySelector('#demo-form');
const demoTimes = document.querySelector('#demo-times');
const demoStatus = document.querySelector('#demo-status');
const demoBookings = document.querySelector('#demo-bookings');
const demoSubmit = document.querySelector('#demo-submit');
const demoConnector = document.querySelector('#demo-connector');

function renderChoices(container, name, options, isTaken = () => false) {
    const firstFree = options.find((option) => !isTaken(option));
    container.innerHTML = options.map((option) => `
        <label>
            <input type="radio" name="${name}" value="${option}"
                ${option === firstFree ? 'checked' : ''} ${isTaken(option) ? 'disabled' : ''}>
            <span>${option}</span>
        </label>`).join('');
}

function pulseConnector() {
    demoConnector.classList.remove('is-active');
    void demoConnector.offsetWidth;
    demoConnector.classList.add('is-active');
}

function renderDemo(newTime) {
    const isTaken = (time) => bookings.some((booking) => booking.time === time);
    renderChoices(demoTimes, 'demo-time', times, isTaken);
    demoSubmit.disabled = times.every(isTaken);

    bookings.sort((a, b) => a.time.localeCompare(b.time));
    demoBookings.innerHTML = bookings.map((booking) => `
        <li class="${booking.time === newTime ? 'is-new' : ''}">
            <time>${booking.time}</time>
            <p class="details">${booking.name}<small>${booking.service}</small></p>
            ${booking.confirmed
                ? '<span class="confirmed" tabindex="-1"><ion-icon name="checkmark-circle" aria-hidden="true"></ion-icon>Confirmado</span>'
                : `<button class="button button-small" type="button" data-time="${booking.time}" aria-label="Confirmar ${booking.name} às ${booking.time}">Confirmar</button>`}
        </li>`).join('');

    document.querySelector('#demo-total').textContent = bookings.length;
    document.querySelector('#demo-pending').textContent = bookings.filter((booking) => !booking.confirmed).length;
}

demoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(demoForm);
    const time = data.get('demo-time');
    if (!time) return;
    bookings.push({ time, name: 'Você', service: data.get('demo-service'), confirmed: false });
    demoStatus.textContent = `Pedido das ${time} enviado. Agora confirme no sistema.`;
    renderDemo(time);
    pulseConnector();
});

demoBookings.addEventListener('click', (event) => {
    const button = event.target.closest('[data-time]');
    if (!button) return;
    const booking = bookings.find((item) => item.time === button.dataset.time);
    const index = bookings.indexOf(booking);
    booking.confirmed = true;
    demoStatus.textContent = booking.name === 'Você'
        ? `Seu horário das ${booking.time} foi confirmado.`
        : `O horário das ${booking.time} de ${booking.name} foi confirmado.`;
    renderDemo();
    demoBookings.children[index].querySelector('.confirmed').focus({ preventScroll: true });
    pulseConnector();
});

renderChoices(document.querySelector('#demo-services'), 'demo-service', services);
renderDemo();

/* =====================
   Projetos: o vídeo só carrega e toca quando aparece
   ===================== */

const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting && !reducedMotion.matches) {
            target.play().catch(() => {});
        } else {
            target.pause();
        }
    });
}, { threshold: 0.2 });

document.querySelectorAll('.project video').forEach((video) => videoObserver.observe(video));

/* =====================
   Contato
   ===================== */

const contactForm = document.querySelector('#contact-form');
const contactStatus = document.querySelector('#contact-status');

document.querySelectorAll('[data-pick]').forEach((link) => {
    link.addEventListener('click', () => {
        contactForm.elements.type.value = link.dataset.pick;
    });
});

contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const message = `Olá! Sou ${data.get('name').trim()} e quero um orçamento.\n`
        + `Preciso de: ${data.get('type')}\n`
        + `Ideia: ${data.get('idea').trim()}`;

    if (event.submitter?.value === 'email') {
        const subject = encodeURIComponent(`Orçamento: ${data.get('type')}`);
        window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(message)}`;
        contactStatus.textContent = `Abrimos seu aplicativo de e-mail. Se nada aconteceu, escreva para ${EMAIL}.`;
        return;
    }

    // O Instagram não aceita texto pronto pelo link, então a mensagem vai copiada
    const copying = navigator.clipboard
        ? navigator.clipboard.writeText(message)
        : Promise.reject(new Error('Área de transferência indisponível'));
    window.open(INSTAGRAM_URL, '_blank', 'noopener');
    try {
        await copying;
        contactStatus.textContent = 'Mensagem copiada. É só colar na conversa do Instagram e enviar.';
    } catch {
        contactStatus.textContent = 'Não conseguimos copiar a mensagem. Copie o texto acima e cole na conversa do Instagram.';
    }
});
