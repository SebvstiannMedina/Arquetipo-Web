// Menú de celular (todas las páginas, incluido el inicio), galería y sucursales del inicio.

// ===== Menú de celular =====
const navbar = document.querySelector('.navbar');
const toggle = document.querySelector('.navbar__toggle');
const menu = document.getElementById('menu');

function setMenu(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', (e) => { if (!navbar.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
    }
});

// ===== Galería: ampliar fotos =====
const visor = document.getElementById('visor');
if (visor) {
    document.querySelectorAll('.foto-btn img').forEach((foto) => {
        foto.parentElement.addEventListener('click', () => {
            const grande = visor.querySelector('img');
            grande.src = foto.src;
            grande.alt = foto.alt;
            visor.querySelector('p').textContent = foto.alt;
            visor.showModal();
        });
    });
    visor.addEventListener('click', (e) => {
        if (e.target === visor || e.target.closest('.visor__cerrar')) visor.close();
    });
}

// ===== Sucursales del inicio: abrir un panel y cerrar los demás =====
const paneles = document.querySelectorAll('.paneles:not(.paneles--abiertos) .panel');
paneles.forEach((panel) => {
    panel.querySelector('button').addEventListener('click', () => {
        paneles.forEach((p) => {
            p.classList.toggle('is-activo', p === panel);
            p.querySelector('button').setAttribute('aria-expanded', String(p === panel));
        });
    });
});
