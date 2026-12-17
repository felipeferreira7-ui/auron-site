// ========================================
// Auron Negócios — Landing Page Scripts
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMobileMenu();
    initSmoothScroll();
    initScrollReveal();
    initDealsToggle();

    trackContactClicks();
});

// --- Deals Page Expansion ---
function initDealsToggle() {
    const btn = document.getElementById('toggle-deals');
    const hiddenDeals = document.querySelectorAll('.hidden-deal');

    if (!btn || hiddenDeals.length === 0) return;

    // Language detection
    const isEnglish = document.documentElement.lang.startsWith('en');
    const textShow = isEnglish ? 'View all deals' : 'Ver todos os negócios';
    const textHide = isEnglish ? 'View less' : 'Ver menos';

    btn.addEventListener('click', () => {
        const isOpening = !hiddenDeals[0].classList.contains('show');

        hiddenDeals.forEach(deal => {
            deal.classList.toggle('show');
            if (isOpening) {
                // Small delay to trigger reveal animation properly
                setTimeout(() => {
                    deal.classList.add('revealed');
                }, 10);
            }
        });

        btn.textContent = isOpening ? textHide : textShow;

        if (!isOpening) {
            document.getElementById('negocios').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
    });
}

// --- Confidential intake ---
function measureAuron(event, params) {
    try {
        if (typeof gtag === 'function') gtag('event', event, params);
    } catch (_) { /* Analytics must not prevent a conversation. */ }
}

function trackContactClicks() {
    const source = document.documentElement.lang.startsWith('en') ? 'en' : 'pt';
    document.querySelectorAll('a[href^="https://wa.me/"], a[href*="docs.google.com/forms"]').forEach(link => {
        const target = new URL(link.href);
        const whatsapp = target.hostname === 'wa.me';
        if (whatsapp) {
            const text = target.searchParams.get('text') || '';
            if (!text.includes('[AURON-SITE')) {
                target.searchParams.set('text', text + '\n[AURON-SITE / direto / ' + source + ']');
                link.href = target.href;
            }
        }
        if (!whatsapp && typeof HTMLDialogElement !== 'undefined') link.setAttribute('aria-haspopup','dialog');
        link.addEventListener('click', event => {
            if (!whatsapp && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey &&
                typeof HTMLDialogElement !== 'undefined' && !document.querySelector('.contact-window')) {
                openContact(link, source === 'en');
                event.preventDefault();
            }
            const method = whatsapp ? 'whatsapp_direto' : 'formulario_aberto';
            measureAuron('clique_contato', {contact_method: method});
            if (!whatsapp) measureAuron('formulario_aberto', {
                objetivo: link.dataset.route || 'geral',
                origem_setor: location.pathname.startsWith('/setores/') ? location.pathname.split('/')[2] : 'geral'
            });
            if (whatsapp) measureAuron('whatsapp_intencao', {contact_method: method, objetivo: 'indefinido', origem_setor: 'direto'});
        });
    });
}

// --- Navbar Scroll Effect ---
function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }


    });
}

// --- Mobile Menu ---
function initMobileMenu() {
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');

    if (!toggle || !links) return;
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && links.classList.contains('active')) {
            toggle.click();
            toggle.focus();
        }
    });
    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        toggle.setAttribute('aria-expanded', String(links.classList.toggle('active')));
        document.body.classList.toggle('menu-open');
    });

    // Close menu on link click
    links.querySelectorAll('a').forEach(link => {
        link.addEventListener("click", () => {
            toggle.classList.remove('active');
            links.classList.remove('active'); toggle.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('menu-open');
        });
    });
}

// --- Smooth Scroll ---
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.getElementById(this.hash.slice(1));
            if (target) {
                target.setAttribute('tabindex','-1');
                target.focus({preventScroll:true});
                const offset = 80;
                const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            }
        });
    });
}

// --- Scroll Reveal Animation ---
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    reveals.forEach(el => observer.observe(el));
}

function openContact(link, english) {
    const dialog = document.createElement('dialog');
    dialog.className = 'contact-window';
    dialog.setAttribute('aria-labelledby','contact-title');
    dialog.innerHTML = '<header><strong id="contact-title"></strong><button type="button" autofocus></button></header><iframe referrerpolicy="no-referrer"></iframe><a target="_blank" rel="noopener noreferrer"></a>';
    const title = english ? 'Contact Auron · Portuguese form' : 'Contato confidencial';
    dialog.querySelector('strong').textContent = title;
    const button = dialog.querySelector('button');
    button.textContent = english ? 'Close ×' : 'Fechar ×';
    button.onclick = () => dialog.close();
    const fallback = dialog.querySelector('a');
    fallback.href = link.href;
    fallback.textContent = english ? 'Open Google Forms in a new tab ↗' : 'Abrir no Google Forms em outra aba ↗';
    const frame = dialog.querySelector('iframe');
    frame.title = title;
    const url = new URL(link.href);
    url.searchParams.set('embedded','true');
    frame.src = url.href;
    dialog.addEventListener('close', () => {
        dialog.remove();
        link.focus({preventScroll:true});
    }, {once:true});
    document.body.append(dialog);
    dialog.showModal();
}
