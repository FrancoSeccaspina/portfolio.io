/* ============================================================
   Portfolio · Franco Seccaspina
   ============================================================ */
(() => {
    'use strict';

    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasHover = window.matchMedia('(hover: hover)').matches;

    /* ------------------------------------------------------------
       PROYECTOS
       Pegá acá tu arreglo original de proyectos. Se aceptan estos
       nombres de campos (o equivalentes en inglés):
         titulo | descripcion | imagen | enlace (opcional)
       ------------------------------------------------------------ */
    const proyectos = [
        {
            titulo: 'Activa Fitness',
            descripcion: 'Sitio web de un gimnasio con rutinas, plan alimenticio y tienda de productos, con carrito de compras, registro e inicio de sesión de usuarios.',
            imagen: './images/activa.png'
        },
        {
            titulo: 'Resiplast',
            descripcion: 'Sitio con tienda online de bolsas de residuos Biobag. Catálogo de productos con orden personalizable y navegación por categorías.',
            imagen: './images/resiplast.png'
        },
        {
            titulo: 'Fundación Casaclub',
            descripcion: 'Sitio institucional de una fundación de salud mental. Sección de novedades con tarjetas por categoría, contenido desplegable y descarga del anuario en PDF.',
            imagen: './images/casaclub.png'
        },
        {
            titulo: 'Game Planet',
            descripcion: 'Tienda online de videojuegos organizada por plataformas (PlayStation, Xbox, Nintendo y PC), con sección de tendencias, carrito, usuario y soporte.',
            imagen: './images/videojuegos.png'
        },
        {
            titulo: 'Pokédex',
            descripcion: 'Pokédex interactiva con listado ordenado de Pokémon y ficha de detalle con tipo, altura, peso y estadísticas base.',
            imagen: './images/pokedex.png'
        }
    ];

    /* ------------------------------------------------------------
       Utilidades
       ------------------------------------------------------------ */
    const normalizar = (p) => ({
        titulo: p.titulo || p.title || p.nombre || p.name || '',
        descripcion: p.descripcion || p.description || p.desc || '',
        imagen: p.imagen || p.img || p.image || p.src || '',
        enlace: p.enlace || p.link || p.url || ''
    });

    const bloquearScroll = (on) => document.body.classList.toggle('bloqueado', on);

    /* ------------------------------------------------------------
       Header: estado al hacer scroll, barra de progreso, menú móvil
       ------------------------------------------------------------ */
    const header = $('.contenedor-header');
    const nav = $('#nav');
    const btnMenu = $('#btnMenu');

    const barra = document.createElement('div');
    barra.className = 'barra-progreso';
    document.body.appendChild(barra);

    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const y = window.scrollY;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            header.classList.toggle('scrolled', y > 20);
            barra.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
            ticking = false;
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const cerrarMenu = () => {
        nav.classList.remove('responsive');
        btnMenu.setAttribute('aria-expanded', 'false');
        btnMenu.setAttribute('aria-label', 'Abrir menú');
        btnMenu.firstElementChild.className = 'fa-solid fa-bars';
    };
    const mostrarOcultarMenu = () => {
        const abierto = nav.classList.toggle('responsive');
        btnMenu.setAttribute('aria-expanded', String(abierto));
        btnMenu.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
        btnMenu.firstElementChild.className = abierto ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    };
    btnMenu.addEventListener('click', mostrarOcultarMenu);
    $$('#nav a').forEach((a) => a.addEventListener('click', cerrarMenu));
    document.addEventListener('click', (e) => {
        if (nav.classList.contains('responsive') && !nav.contains(e.target) && !btnMenu.contains(e.target)) cerrarMenu();
    });

    /* Link activo según la sección visible */
    const links = $$('#nav a');
    const secciones = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (!en.isIntersecting) return;
                links.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === '#' + en.target.id));
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        secciones.forEach((s) => spy.observe(s));
    }

    /* ------------------------------------------------------------
       Efecto de tipeo en el subtítulo
       ------------------------------------------------------------ */
    const tipeo = $('[data-typed]');
    if (tipeo) {
        const texto = tipeo.textContent.trim();
        tipeo.setAttribute('aria-label', texto);
        if (!reduceMotion) {
            tipeo.textContent = '';
            tipeo.classList.add('escribiendo');
            let i = 0;
            const escribir = () => {
                tipeo.textContent = texto.slice(0, ++i);
                if (i < texto.length) setTimeout(escribir, 55 + Math.random() * 45);
            };
            setTimeout(escribir, 900);
        }
    }

    /* ------------------------------------------------------------
       Partículas del hero
       ------------------------------------------------------------ */
    const hero = $('#inicio');
    if (hero && !reduceMotion) {
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        hero.insertBefore(canvas, hero.firstChild);
        const ctx = canvas.getContext('2d');
        let w = 0, h = 0, dpr = 1, puntos = [], activo = true;
        const mouse = { x: -9999, y: -9999 };

        const iniciar = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = hero.clientWidth;
            h = hero.clientHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const n = Math.min(80, Math.floor((w * h) / 16000));
            puntos = Array.from({ length: n }, () => ({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - .5) * .35,
                vy: (Math.random() - .5) * .35,
                r: Math.random() * 1.6 + .8
            }));
        };

        const dibujar = () => {
            if (!activo) return;
            ctx.clearRect(0, 0, w, h);
            for (let i = 0; i < puntos.length; i++) {
                const p = puntos[i];
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > w) p.vx *= -1;
                if (p.y < 0 || p.y > h) p.vy *= -1;

                const dx = p.x - mouse.x, dy = p.y - mouse.y;
                const dm = Math.hypot(dx, dy);
                if (dm < 120) { p.x += (dx / dm) * 1.2; p.y += (dy / dm) * 1.2; }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(45, 212, 191, .75)';
                ctx.fill();

                for (let j = i + 1; j < puntos.length; j++) {
                    const q = puntos[j];
                    const d = Math.hypot(p.x - q.x, p.y - q.y);
                    if (d < 125) {
                        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - d / 125) * .3})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(dibujar);
        };

        iniciar();
        dibujar();
        let rt;
        window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(iniciar, 200); });
        hero.addEventListener('mousemove', (e) => {
            const r = hero.getBoundingClientRect();
            mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        });
        hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });

        const pausar = (visible) => {
            const antes = activo;
            activo = visible && !document.hidden;
            if (activo && !antes) dibujar();
        };
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([en]) => pausar(en.isIntersecting)).observe(hero);
        }
        document.addEventListener('visibilitychange', () => pausar(!document.hidden));
    }

    /* ------------------------------------------------------------
       Galería dinámica + lightbox
       ------------------------------------------------------------ */
    const galeria = $('#galeria');
    const lightbox = $('#lightbox');
    const lbImg = $('#lightboxImg');
    const lbTitulo = $('#lightboxTitulo');
    const lbDesc = $('#lightboxDescripcion');
    const lbCerrar = $('#cerrarLightbox');
    let ultimoFoco = null;

    const abrirLightbox = (p) => {
        ultimoFoco = document.activeElement;
        lbImg.src = p.imagen;
        lbImg.alt = p.titulo;
        lbImg.style.display = p.imagen ? '' : 'none';
        lbTitulo.textContent = p.titulo;
        lbDesc.textContent = p.descripcion;
        const previo = $('.lightbox-info a', lightbox);
        if (previo) previo.remove();
        if (p.enlace) {
            const a = document.createElement('a');
            a.href = p.enlace;
            a.target = '_blank';
            a.rel = 'noopener';
            a.textContent = 'Ver proyecto';
            $('.lightbox-info', lightbox).appendChild(a);
        }
        lightbox.hidden = false;
        lightbox.classList.add('abierto');
        bloquearScroll(true);
        lbCerrar.focus();
    };
    const cerrarLightbox = () => {
        lightbox.classList.remove('abierto');
        lightbox.hidden = true;
        bloquearScroll(false);
        if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
    };

    if (galeria) {
        proyectos.map(normalizar).forEach((p) => {
            const card = document.createElement('article');
            card.className = 'card';
            card.tabIndex = 0;
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', 'Ver proyecto: ' + p.titulo);

            const info = document.createElement('div');
            info.className = 'card-info';
            const h3 = document.createElement('h3');
            h3.textContent = p.titulo;
            info.appendChild(h3);

            if (p.imagen) {
                const img = document.createElement('img');
                img.src = p.imagen;
                img.alt = p.titulo;
                img.loading = 'lazy';
                img.addEventListener('error', () => { img.remove(); card.classList.add('sin-imagen'); });
                card.appendChild(img);
            } else {
                card.classList.add('sin-imagen');
            }
            card.appendChild(info);

            card.addEventListener('click', () => abrirLightbox(p));
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirLightbox(p); }
            });

            /* Inclinación 3D siguiendo el mouse */
            if (hasHover && !reduceMotion) {
                card.addEventListener('mousemove', (e) => {
                    const r = card.getBoundingClientRect();
                    const x = (e.clientX - r.left) / r.width - .5;
                    const y = (e.clientY - r.top) / r.height - .5;
                    card.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
                    card.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg');
                });
                card.addEventListener('mouseleave', () => {
                    card.style.setProperty('--rx', '0deg');
                    card.style.setProperty('--ry', '0deg');
                });
            }
            galeria.appendChild(card);
        });
    }

    lbCerrar.addEventListener('click', cerrarLightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) cerrarLightbox(); });
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (lightbox.classList.contains('abierto')) cerrarLightbox();
        else if (nav.classList.contains('responsive')) cerrarMenu();
    });

    /* ------------------------------------------------------------
       Aparición al hacer scroll + barras de skills animadas
       ------------------------------------------------------------ */
    const animarNumero = (el) => {
        const destino = parseInt(el.textContent, 10);
        if (isNaN(destino)) return;
        if (reduceMotion) return;
        const t0 = performance.now();
        const dur = 1500;
        const paso = (t) => {
            const k = Math.min((t - t0) / dur, 1);
            const ease = 1 - Math.pow(1 - k, 3);
            el.textContent = Math.round(destino * ease) + '%';
            if (k < 1) requestAnimationFrame(paso);
        };
        el.textContent = '0%';
        requestAnimationFrame(paso);
    };

    const objetivos = $$([
        '.contenido-seccion > h2',
        '.sobremi .contenido-seccion > p',
        '.sobremi .fila > .col',
        '.sobremi #btnCV',
        '.skills .fila > .col',
        '.curriculum .item',
        '.contacto form'
    ].join(','));
    objetivos.forEach((el, i) => {
        el.classList.add('reveal');
        const hermanos = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
        el.style.setProperty('--d', Math.min(hermanos, 4) * 90 + 'ms');
    });

    const mostrar = (el) => {
        el.classList.add('visible');
        if (el.matches('.skills .fila > .col')) $$('.progreso span', el).forEach(animarNumero);
        if (el.matches('.sobremi .fila > .col')) {
            $$('.interes', el).forEach((it, i) => {
                it.style.transition = 'none';
                it.style.opacity = 0;
                it.style.transform = 'translateY(14px) scale(.9)';
                setTimeout(() => {
                    it.style.transition = 'opacity .5s ease, transform .5s cubic-bezier(.2,.8,.2,1), border-color .3s, background .3s, box-shadow .3s';
                    it.style.opacity = 1;
                    it.style.transform = '';
                    setTimeout(() => { it.style.transition = ''; it.style.opacity = ''; }, 600);
                }, 120 + i * 70);
            });
        }
    };

    if ('IntersectionObserver' in window && !reduceMotion) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (!en.isIntersecting) return;
                mostrar(en.target);
                io.unobserve(en.target);
            });
        }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
        objetivos.forEach((el) => io.observe(el));
    } else {
        objetivos.forEach((el) => el.classList.add('visible'));
    }

    /* ------------------------------------------------------------
       Descargar CV
       ------------------------------------------------------------ */
    const btnCV = $('#btnCV');
    if (btnCV) {
        btnCV.addEventListener('click', () => {
            const a = document.createElement('a');
            a.href = btnCV.dataset.cv;
            a.download = '';
            document.body.appendChild(a);
            a.click();
            a.remove();
        });
    }

    /* ------------------------------------------------------------
       Formulario de contacto: arma un mail con los datos cargados
       ------------------------------------------------------------ */
    const form = $('#formContacto');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const f = new FormData(form);
            const val = (k) => (f.get(k) || '').toString().trim();
            const asunto = val('tema') || 'Contacto desde tu portfolio';
            const lineas = [val('mensaje'), '', '— — —'];
            if (val('nombre')) lineas.push('Nombre: ' + val('nombre'));
            if (val('telefono')) lineas.push('Teléfono: ' + val('telefono'));
            if (val('correo')) lineas.push('Email: ' + val('correo'));
            const cuerpo = lineas.join('\n');
            window.location.href =
                'mailto:francosec2002@hotmail.com' +
                '?subject=' + encodeURIComponent(asunto) +
                '&body=' + encodeURIComponent(cuerpo);
        });
    }
})();