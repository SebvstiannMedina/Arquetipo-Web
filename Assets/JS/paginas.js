// Menú de celular (todas las páginas, incluido el inicio), galería y formulario del inicio.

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

// ===== Formulario del inicio =====
const formInicio = document.getElementById('contactForm');
if (formInicio) {
    const { nombre, email, mensaje } = formInicio.elements;
    const aviso = document.getElementById('formMessage');
    const correo = 'distribuidora@arquetipo.cl';

    const avisar = (texto, tipo) => {
        aviso.textContent = texto;
        aviso.className = `form-message ${tipo}`;
    };

    formInicio.addEventListener('submit', (e) => {
        e.preventDefault();

        const revisiones = [
            [nombre, 'Escribe tu nombre.'],
            [email, 'Escribe un correo válido, por ejemplo nombre@correo.cl.'],
            [mensaje, 'Cuéntanos brevemente qué necesitas.'],
        ];
        const falla = revisiones.find(([campo]) => !campo.checkValidity() || !campo.value.trim());
        if (falla) {
            avisar(falla[1], 'error');
            falla[0].focus();
            return;
        }

        // El sitio no tiene servidor: la solicitud se envía desde el correo del cliente
        const asunto = `Cotización web - ${nombre.value.trim()}`;
        const cuerpo = `Nombre: ${nombre.value.trim()}\r\nCorreo: ${email.value.trim()}\r\n\r\n${mensaje.value.trim()}`;
        location.href = `mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
        avisar(`Presiona Enviar en tu correo para completar la solicitud. Si no se abrió, escríbenos a ${correo}.`, 'success');
    });
}
