const INSTAGRAM_URL = 'https://ig.me/m/nextlink.oficial';
const EMAIL = 'nextlink018@gmail.com';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
