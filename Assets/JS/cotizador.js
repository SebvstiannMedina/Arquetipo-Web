// Cotizador de contacto.html: piezas con medidas, resumen en vivo y envío por correo.
{
    const form = document.getElementById('cotizador');
    const lista = document.getElementById('piezas');
    const plantilla = document.getElementById('pieza');
    const avisoPiezas = document.getElementById('piezas-aviso');
    const errorPiezas = document.getElementById('piezas-error');
    const resumen = document.getElementById('resumen-lista');
    const total = document.getElementById('resumen-total');
    const mensajeFinal = document.getElementById('formMessage');
    const campos = form.elements;

    // Productos que se piden solo por cantidad, sin ancho ni alto
    const SIN_MEDIDAS = ['Quincallería'];

    const numero = (n) => n.toLocaleString('es-CL', { maximumFractionDigits: 2 });
    const sucursal = () => form.querySelector('[name="sucursal"]:checked');

    // ===== Piezas =====
    const leerPiezas = () => [...lista.children].map((fila) => {
        const valor = (campo) => Number(fila.querySelector(`[data-campo="${campo}"]`).value) || 0;
        return {
            fila,
            producto: fila.dataset.producto,
            ancho: valor('ancho'),
            alto: valor('alto'),
            cantidad: valor('cantidad'),
        };
    });

    const describir = ({ ancho, alto, cantidad, producto }) => {
        const unidades = `${cantidad} ${cantidad === 1 ? 'unidad' : 'unidades'}`;
        if (SIN_MEDIDAS.includes(producto)) return unidades;
        return ancho && alto ? `${numero(ancho)} × ${numero(alto)} cm, ${unidades}` : `medidas por definir, ${unidades}`;
    };

    const metros = (piezas) => piezas.reduce((suma, p) => suma + (p.ancho * p.alto * p.cantidad) / 10000, 0);

    function agregarPieza(producto) {
        const fila = plantilla.content.firstElementChild.cloneNode(true);
        fila.dataset.producto = producto;
        fila.querySelector('.pieza__nombre').textContent = producto;
        fila.querySelector('.pieza__quitar').setAttribute('aria-label', `Quitar ${producto}`);
        if (SIN_MEDIDAS.includes(producto)) {
            fila.querySelectorAll('[data-medida]').forEach((el) => { el.hidden = true; });
        }
        lista.append(fila);
        avisoPiezas.textContent = `${producto} agregado. Completa sus medidas abajo.`;
        errorPiezas.textContent = '';
        actualizar();
    }

    document.querySelectorAll('.opcion').forEach((boton) => {
        boton.addEventListener('click', () => agregarPieza(boton.dataset.producto));
    });

    lista.addEventListener('click', (e) => {
        const quitar = e.target.closest('.pieza__quitar');
        if (!quitar) return;
        const fila = quitar.closest('.pieza');
        const vecina = fila.nextElementSibling || fila.previousElementSibling;
        avisoPiezas.textContent = `${fila.dataset.producto} quitado.`;
        fila.remove();
        (vecina ? vecina.querySelector('.pieza__quitar') : document.querySelector('.opcion')).focus();
        actualizar();
    });

    // ===== Resumen =====
    function actualizar() {
        const piezas = leerPiezas();

        document.querySelectorAll('.opcion').forEach((boton) => {
            const veces = piezas.filter((p) => p.producto === boton.dataset.producto).length;
            boton.classList.toggle('is-elegida', veces > 0);
            boton.querySelector('.opcion__estado').textContent = veces ? `Agregado (${veces})` : 'Agregar';
        });

        resumen.replaceChildren(...piezas.map((p) => {
            const li = document.createElement('li');
            const nombre = document.createElement('strong');
            nombre.textContent = p.producto;
            li.append(nombre, describir(p));
            return li;
        }));
        document.getElementById('resumen-vacio').hidden = piezas.length > 0;

        const m2 = metros(piezas);
        total.parentElement.hidden = !m2;
        total.textContent = `${numero(m2)} m²`;
        document.getElementById('resumen-sucursal').textContent = sucursal().dataset.nombre;
    }
    form.addEventListener('input', actualizar);

    // ===== Validación =====
    const errores = {
        nombre: 'Escribe tu nombre.',
        email: 'Escribe un correo válido, por ejemplo nombre@correo.cl.',
    };

    function validarCampo(id) {
        const valido = campos[id].checkValidity() && campos[id].value.trim() !== '';
        campos[id].setAttribute('aria-invalid', String(!valido));
        document.getElementById(`${id}-error`).textContent = valido ? '' : errores[id];
        return valido ? null : campos[id];
    }

    // Devuelve el primer campo con problemas, o null si está todo bien
    function validarPiezas() {
        errorPiezas.textContent = '';
        lista.querySelectorAll('input').forEach((i) => i.removeAttribute('aria-invalid'));

        const piezas = leerPiezas();
        if (!piezas.length && !campos.mensaje.value.trim()) {
            errorPiezas.textContent = 'Agrega un producto o cuéntanos qué necesitas en los detalles.';
            return document.querySelector('.opcion');
        }

        for (const { fila, producto, ancho, alto } of piezas) {
            const malo = [...fila.querySelectorAll('input')].find((i) => !i.checkValidity())
                || (Boolean(ancho) !== Boolean(alto) && fila.querySelector(`[data-campo="${ancho ? 'alto' : 'ancho'}"]`));
            if (malo) {
                malo.setAttribute('aria-invalid', 'true');
                errorPiezas.textContent = `Revisa ${malo.dataset.campo === 'cantidad' ? 'la cantidad' : `el ${malo.dataset.campo}`} de ${producto}. Si no sabes las medidas, deja ancho y alto en blanco.`;
                return malo;
            }
        }
        return null;
    }

    form.addEventListener('input', (e) => {
        if (e.target.id in errores && e.target.getAttribute('aria-invalid') === 'true') validarCampo(e.target.id);
        if (errorPiezas.textContent) validarPiezas();
    });

    // ===== Solicitud =====
    function redactar() {
        const piezas = leerPiezas();
        const m2 = metros(piezas);
        const lineas = [
            `Nombre: ${campos.nombre.value.trim()}`,
            `Correo: ${campos.email.value.trim()}`,
            `Teléfono: ${campos.telefono.value.trim() || 'No indicado'}`,
            `Empresa: ${campos.empresa.value.trim() || 'No indicada'}`,
            `Despacho: ${[campos.comuna.value.trim(), campos.region.value].filter(Boolean).join(', ') || 'No indicado'}`,
            `Sucursal: ${sucursal().dataset.nombre}`,
        ];
        if (piezas.length) {
            lineas.push('', 'PIEZAS (ancho × alto)', ...piezas.map((p, i) => `${i + 1}. ${p.producto}: ${describir(p)}`));
        }
        if (m2) lineas.push(`Superficie total aproximada: ${numero(m2)} m²`);
        if (campos.mensaje.value.trim()) lineas.push('', 'DETALLES', campos.mensaje.value.trim());
        return lineas.join('\r\n');
    }

    function revisarTodo() {
        const malo = [validarPiezas(), validarCampo('nombre'), validarCampo('email')].find(Boolean);
        if (malo) {
            malo.focus();
            mensajeFinal.textContent = 'Faltan datos. Revisa los campos marcados en rojo.';
        }
        return !malo;
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!revisarTodo()) return;

        // El sitio no tiene servidor: la solicitud se envía desde el correo del cliente
        const correo = sucursal().value;
        const asunto = `Cotización web - ${campos.nombre.value.trim()}`;
        location.href = `mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(redactar())}`;
        mensajeFinal.textContent = `Presiona Enviar en tu correo para completar la solicitud. Si no se abrió, copia la solicitud y mándala a ${correo}.`;
    });

    document.getElementById('copiar').addEventListener('click', async () => {
        if (!revisarTodo()) return;
        try {
            await navigator.clipboard.writeText(redactar());
            mensajeFinal.textContent = `Solicitud copiada. Pégala en un correo a ${sucursal().value}.`;
        } catch {
            mensajeFinal.textContent = 'Tu navegador no permitió copiar. Usa el botón para continuar en tu correo.';
        }
    });

    // Si se llega desde un producto (contacto.html?producto=...), queda agregado
    const pedido = new URLSearchParams(location.search).get('producto');
    if ([...document.querySelectorAll('.opcion')].some((b) => b.dataset.producto === pedido)) agregarPieza(pedido);

    actualizar();
}
