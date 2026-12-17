// ========================================
// Auron Negócios — Landing Page Scripts
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMobileMenu();
    initSmoothScroll();
    initScrollReveal();
    initDealsToggle();
    initConfidentialIntake();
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
function initConfidentialIntake() {
    const form = document.getElementById('intakeForm');
    if (!form) return;

    const role = form.querySelector('#contactRole');
    const sector = form.querySelector('#contactSector');
    const label = id => form.querySelector('label[for="' + id + '"]');
    const routes = {
        'Quero vender ou estruturar uma empresa': ['Faturamento anual', 'Setor da empresa', 'Ex.: alimentos, saúde', 'O que pretende vender e em qual prazo?'],
        'Quero comprar ou investir': ['Capital por operação', 'Setores de interesse', 'Ex.: indústria, logística', 'Qual participação e região você procura?'],
        'Quero estruturar um ativo imobiliário': ['Valor estimado do imóvel', 'Tipo de imóvel', 'Ex.: terreno, galpão, hotel', 'Informe a área aproximada e se pretende vender, alugar ou desenvolver.']
    };
    function adapt() {
        const [size, field, hint, question] = routes[role.value] || ['Porte aproximado', 'Setor', 'Ex.: serviços', 'Como podemos ajudar?'];
        label('contactSize').textContent = 'Valor estimado da transação';
        label('contactSector').textContent = field;
        sector.placeholder = hint;
        form.querySelector('#contactMessage').placeholder = question + ' Evite dados sensíveis.';
    }
    const query = new URLSearchParams(location.search);
    const options = {compra:2,venda:1,imovel:3};
    const sectors = {"saude": "Rede de diagn\u00f3stico", "galpoes": "Galp\u00e3o em opera\u00e7\u00e3o", "alimentos": "Ind\u00fastria de prote\u00ednas", "servicos": "Servi\u00e7os terceirizados", "energia": "Gera\u00e7\u00e3o solar", "residencial": "Terreno para moradia", "desenvolvimento-logistico": "Projeto de galp\u00f5es log\u00edsticos", "corporativo": "Edif\u00edcio de escrit\u00f3rios", "hotelaria": "Hotel com opera\u00e7\u00e3o"};
    const choice = options[query.get('objetivo')];
    if (Number.isInteger(choice)) role.selectedIndex=choice;
    if (Object.prototype.hasOwnProperty.call(sectors,query.get('setor'))) sector.value=sectors[query.get('setor')];
    const sizeInput = form.querySelector('#contactSize');
    function qualify(){
        const below=sizeInput.selectedIndex===1;
        sizeInput.setCustomValidity(below?'A Auron atende transações a partir de R$ 30 milhões.':'');
        document.getElementById('limit-note').style.fontWeight=below?'bold':'normal';
    }
    sizeInput.addEventListener('change',qualify);
    role.addEventListener('change' , () => {
        sizeInput.selectedIndex = 0; qualify();
        adapt();
    });
    adapt();

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const data = new FormData(form);
        const message = [
            'Olá, Auron. Gostaria de iniciar uma conversa confidencial.',
            '',
            `Nome: ${data.get('name')}`,
            `Objetivo: ${data.get('role')}`,
            `${label("contactSector").textContent}: ${data.get('sector')}`,
            `Cidade/UF: ${data.get('city')}`,
            `${label("contactSize").textContent}: ${data.get('size')}`,
            `Contexto: ${data.get('message')}`
        ].join('\n');

        const params = {
            contact_method: 'whatsapp_triagem',
            objetivo: ['indefinido','venda','compra','imovel','outro'][role.selectedIndex],
            faixa: sizeInput.selectedIndex,
            origem_setor: Object.prototype.hasOwnProperty.call(sectors,query.get('setor')) ? query.get('setor') : 'direto'
        };
        measureAuron('triagem_concluida', params);
        measureAuron('whatsapp_intencao', params);
        const reference = '[AURON-SITE / ' + params.objetivo + ' / ' + params.origem_setor + ']';
        window.open('https://wa.me/5511947684604?text=' + encodeURIComponent(message + '\n' + reference), '_blank', 'noopener');
    });
}

// Only fixed categories go to Analytics. Never forward form fields, message text or phone numbers.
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
        link.addEventListener('click', () => {
            const method = whatsapp ? 'whatsapp_direto' : 'formulario_aberto';
            measureAuron('clique_contato', {contact_method: method});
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
        link.addEventListener('click', () => {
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
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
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
