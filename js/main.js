/* ============================================
   DiMonkey — main.js
   Idioma (EN/ES), header, mono, pausa y todo lo que se mueve.
   ============================================ */

(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); };
  var root = document.documentElement;
  /* La redirección a /es/ vive en el <script> del <head>: corre antes de pintar. */
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =========================
     TEXTOS (EN por defecto, ES con voseo)
     Son la única fuente de los textos: tools/gen_es.py los usa para generar es/index.html.
     ========================= */
  var T = {
    en: {
      'meta.title': 'DiMonkey — We build big things that actually help',
      'meta.desc': 'DiMonkey is a Latin American startup that designs and codes products for everyday problems: renting a home, keeping your money in order, training at any gym and whatever comes next. Born in Costa Rica.',
      'meta.ogdesc': 'We build big things that actually help: products for renting, money and training, made with care in Latin America.',
      'meta.twdesc': 'We build big things that actually help: products for renting, money and training.',
      'meta.ogalt': 'DiMonkey — we build big things that actually help',
      'skip': 'Skip to products',
      'nav.home': 'Home', 'nav.products': 'Products', 'nav.how': 'How we work', 'nav.team': 'Team', 'nav.contact': 'Contact',
      'nav.cta': 'Get in touch', 'nav.menu': 'Open menu', 'nav.menuClose': 'Close menu',
      'lang.aria': 'Language', 'monkey.aria': 'Play with Tití, the DiMonkey monkey',
      'titi.hi': 'Hi, I’m Tití!', 'titi.tickle': 'Hehe, that tickles!', 'titi.idea': 'Got it! <code>{ idea }</code>', 'titi.party': 'Let’s ship it!',
      'titi.lang': 'Hello, <code>world</code>!', 'titi.back': 'Welcome back!', 'titi.wait': 'Psst… scroll down!',
      'kofi.hi': 'A little coffee?', 'kofi.yum': 'Ooh, coffee!', 'kofi.thanks': 'Thank you! <code>energy = 100</code>',
      'kofi.low': 'sleepy', 'kofi.full': 'full power!', 'kofi.meter': 'monkey.energy',
      'pause.stop': 'Pause animations', 'pause.play': 'Play animations',
      'hero.badge': 'The next unicorn is being built',
      'hero.t1': 'We build big things', 'hero.t2': 'that actually help',
      'rot.pre': 'for',
      'hd.status': 'turns problems into products', 'hd.ph': 'Tell us your problem…',
      'hd.hi': 'Hi! Tell me a problem and I’ll show you how we solve it.',
      'hd.q.imhomi': 'Why is renting so complicated?', 'hd.q.nomi': 'I never know where my money goes',
      'hd.q.gogyms': 'I train at two gyms and each one has its own app', 'hd.q.next': 'I have a problem nobody has solved yet',
      'hd.a.imhomi': 'The whole rental in one app, from the viewing to getting the deposit back.',
      'hd.a.nomi': 'Accounts, cards, budget and goals in one place, in colones and dollars.',
      'hd.a.gogyms': 'One account for all your gyms, with your workouts, records and goals.',
      'hd.a.next': 'Tell us! Every one of our products started that way.',
      'rot.imhomi': 'hassle-free renting', 'rot.nomi': 'clear finances', 'rot.gogyms': 'training at all your gyms', 'rot.next': 'whatever comes next',
      'rot.sr': 'hassle-free renting, clear finances, training at all your gyms and whatever comes next.',
      'hero.lead': "We're a Latin American startup that designs and codes products for everyday problems: big in ambition, simple to use, and made to make someone's day a little better.",
      'hero.btn1': 'See the products', 'hero.btn2': 'How we work',
      'next.short': "What's next",
      'band.next': "What's next", 'band.made': 'Pura vida',
      'products.label': 'Our solutions',
      'products.title': 'Products that make<br><span class="gradient-text">a difference</span>',
      'products.sub': 'Three products on the way and one in the works. Each with its own brand; all with the same obsession: making someone’s life easier.',
      'status.dev': 'In development',
      'imhomi.kick': 'Proptech · Renting',
      'imhomi.promise': 'Everything that happens in a rental, in one app.',
      'imhomi.desc': 'From finding a room to getting the deposit back: viewings, lease, bills, shared living and inventory, all on record for both sides.',
      'imhomi.f1': 'Search with pet and roommate filters', 'imhomi.f2': 'Lease, bills and inventory in one place', 'imhomi.f3': 'Blind ratings from both sides at the end',
      'imhomi.go': 'Discover ImHomi', 'imhomi.status': 'Coming soon to Costa Rica', 'imhomi.tag': 'The whole rental',
      'life.1': 'Search', 'life.1s': 'room, apartment or house',
      'life.2': 'View', 'life.2s': 'the viewing gets scheduled',
      'life.3': 'Agree', 'life.3s': 'the lease, on record in the app',
      'life.4': 'Pay', 'life.4s': 'due dates and bills at hand',
      'life.5': 'Live', 'life.5s': 'inventory and repairs',
      'life.6': 'Settle', 'life.6s': 'the deposit, against the inventory',
      'imhomi.cap': 'For tenants and for landlords',
      'nomi.kick': 'Fintech · Personal finance',
      'nomi.promise': 'Your finances, clear and in order.',
      'nomi.desc': 'Your money companion: accounts, cards, budget and goals in one place, in colones and dollars.',
      'nomi.f1': 'Accounts and cards, with statements and payments', 'nomi.f2': 'Monthly budget and savings goals',
      'nomi.f3': 'Recurring expenses that log themselves', 'nomi.f4': 'Receipt photos and small-spend tracking', 'nomi.soon': 'Coming next',
      'nomi.note': 'The website arrives with the app.',
      'nomi.month': 'November', 'nomi.avail': 'Available', 'nomi.gain': '+{n} this month', 'nomi.used': 'used',
      'nomi.c1': 'Food', 'nomi.c2': 'Transport', 'nomi.c3': 'Going out', 'nomi.c4': 'Utilities', 'nomi.cap': 'Sample amounts',
      'm.1': 'JUN', 'm.2': 'JUL', 'm.3': 'AUG', 'm.4': 'SEP', 'm.5': 'OCT', 'm.6': 'NOV',
      'gg.kick': 'Fitness · People and gyms',
      'gg.promise': 'A new way to train.',
      'gg.desc': 'One account for all your gyms, with your workouts, records and goals, plus the tools every gym needs day to day.',
      'gg.f1': 'Your profile goes with you, gym to gym', 'gg.f2': 'Workouts, records and goals you can watch grow', 'gg.f3': 'Memberships, classes and payments for gyms',
      'gg.go': 'Discover Go-Gyms', 'gg.status': 'Coming soon', 'gg.tag': 'One account',
      'gg.week': 'This week · goal 4 days', 'gg.of': '{n} of 4', 'gg.done': 'WEEK DONE',
      'd.1': 'M', 'd.2': 'T', 'd.3': 'W', 'd.4': 'T', 'd.5': 'F', 'd.6': 'S', 'd.7': 'S',
      'gg.cap': "Your progress isn't stuck in one gym",
      'next.kick': 'In the works', 'next.name': 'Next solution',
      'next.promise': "We're already building the next one.",
      'next.desc': "We can't say what it is yet. We can say how it starts: like the others, with a problem someone lives with every day. Maybe yours.",
      'next.f1': 'Born from a problem someone lives with every day', 'next.f2': 'Same care in every detail, same obsession', 'next.f3': 'Write to us and you’ll be among the first to know',
      'next.go': 'Tell us your problem', 'next.mail': 'mailto:hola@dimonkey.com?subject=A%20problem%20worth%20solving',
      'next.go2': 'Write and we’ll let you know', 'next.mail2': 'mailto:hola@dimonkey.com?subject=Tell%20me%20about%20the%20next%20one',
      'next.tag': 'Classified', 'next.build': 'Build',
      'next.k1': 'Name', 'next.k2': 'For', 'next.v2': 'people with an everyday problem', 'next.k3': 'Category', 'next.k4': 'Status', 'next.v4': 'in the oven',
      'how.label': 'How we work',
      'how.mani': 'Technology is worth it when it makes life easier for <em>someone</em>. Everything we make starts with a <em>person</em> and a problem, and it isn\'t done until using it feels <em>natural</em>.',
      'how.p1': 'Problem first', 'how.p1d': 'We find real problems before writing a single line of code.',
      'how.p2': 'Latin America and beyond', 'how.p2d': 'Born in Costa Rica, built for anyone, anywhere.',
      'how.p3': 'Unicorn mindset', 'how.p3d': 'We dream big and build it step by step, one product at a time.',
      'team.label': 'The people behind it',
      'team.title': 'Two people,<br><span class="gradient-text">one obsession</span>',
      'team.sub': 'We dream up, design and code every product together, from the first idea to the last line of code.',
      'team.f1': 'Co-founder · CEO', 'team.f2': 'Co-founder · CTO',
      'team.f1alt': 'Steve Araya, co-founder and CEO of DiMonkey', 'team.f2alt': 'Alonso Rojas, co-founder and CTO of DiMonkey',
      'team.f1in': 'Steve Araya on LinkedIn', 'team.f2in': 'Alonso Rojas on LinkedIn',
      'team.mail': 'Email the team at hola@dimonkey.com',
      'stats.aria': 'DiMonkey, in code',
      'stats.k1': 'products_on_the_way', 'stats.c1': 'renting, money and training',
      'stats.k2': 'in_the_oven', 'stats.c2': 'classified, for now',
      'stats.k3': 'to_solve', 'stats.c3': 'problems, and counting',
      'stats.k4': 'fuel', 'stats.v4': '"coffee"', 'stats.c4': 'since 2025, refills welcome',
      'stats.sr1': '3 products on the way: renting, money and training.', 'stats.sr2': '1 more in the oven, classified for now.', 'stats.sr3': 'Infinite problems to solve.', 'stats.sr4': 'Fuel: coffee, since 2025.',
      'cta.title': 'Want to be part of<br><span class="gradient-text">the journey?</span>',
      'cta.sub': "We keep building. If you have an idea, want to collaborate or just want to know what's next, write to us.",
      'cta.copy': 'Copy email', 'cta.copied': 'Copied', 'cta.copiedLive': 'Email copied',
      'support.title': 'Fuel the <span class="gradient-text">monkey</span>',
      'support.text': "Keeping these projects alive has real costs: servers, domains and many hours of work. If something we make helps you, you can buy us a coffee. It's completely voluntary, and it means a lot.",
      'support.button': 'Buy us a coffee', 'support.note': 'Secure payment via Ko-fi · PayPal or card',
      'foot.aria': 'Footer', 'foot.support': 'Support us', 'foot.rights': 'All rights reserved.',
      'foot.made1': 'Built with', 'foot.made2': 'from Costa Rica', 'foot.love': 'love'
    },
    es: {
      'meta.title': 'DiMonkey — Construimos cosas grandes que de verdad ayudan',
      'meta.desc': 'DiMonkey es una startup latinoamericana que diseña y programa productos para los problemas de todos los días: alquilar, ordenar la plata, entrenar en cualquier gym y lo que sigue. Nacimos en Costa Rica.',
      'meta.ogdesc': 'Construimos cosas grandes que de verdad ayudan: productos para alquilar, ordenar la plata y entrenar, hechos con cariño en Latinoamérica.',
      'meta.twdesc': 'Construimos cosas grandes que de verdad ayudan: productos para alquilar, ordenar la plata y entrenar.',
      'meta.ogalt': 'DiMonkey — construimos cosas grandes que de verdad ayudan',
      'skip': 'Saltar a los productos',
      'nav.home': 'Inicio', 'nav.products': 'Productos', 'nav.how': 'Cómo trabajamos', 'nav.team': 'Equipo', 'nav.contact': 'Contacto',
      'nav.cta': 'Escribinos', 'nav.menu': 'Abrir el menú', 'nav.menuClose': 'Cerrar el menú',
      'lang.aria': 'Idioma', 'monkey.aria': 'Jugar con Tití, el mono de DiMonkey',
      'titi.hi': '¡Hola, soy Tití!', 'titi.tickle': '¡Jiji, cosquillas!', 'titi.idea': '¡Ya sé! <code>{ idea }</code>', 'titi.party': '¡A lanzarlo!',
      'titi.lang': '¡Hola, <code>mundo</code>!', 'titi.back': '¡Volviste!', 'titi.wait': 'Psst… ¡bajá!',
      'kofi.hi': '¿Un cafecito?', 'kofi.yum': '¡Uy, café!', 'kofi.thanks': '¡Gracias! <code>energia = 100</code>',
      'kofi.low': 'con sueño', 'kofi.full': '¡a full!', 'kofi.meter': 'mono.energia',
      'pause.stop': 'Pausar animaciones', 'pause.play': 'Reanudar animaciones',
      'hero.badge': 'El próximo unicornio se está construyendo',
      'hero.t1': 'Construimos cosas grandes', 'hero.t2': 'que de verdad ayudan',
      'rot.pre': 'para',
      'hd.status': 'convierte problemas en productos', 'hd.ph': 'Contanos tu problema…',
      'hd.hi': '¡Hola! Contame un problema y te muestro cómo lo resolvemos.',
      'hd.q.imhomi': '¿Por qué alquilar es tan enredado?', 'hd.q.nomi': 'Nunca sé en qué se me va la plata',
      'hd.q.gogyms': 'Entreno en dos gyms y cada uno tiene su app', 'hd.q.next': 'Tengo un problema que nadie resolvió todavía',
      'hd.a.imhomi': 'Todo el alquiler en una sola app, desde la visita hasta liquidar el depósito.',
      'hd.a.nomi': 'Cuentas, tarjetas, presupuesto y metas en un solo lugar, en colones y en dólares.',
      'hd.a.gogyms': 'Una sola cuenta para todos tus gyms, con tus entrenos, récords y metas.',
      'hd.a.next': '¡Contanos! Así empezó cada uno de nuestros productos.',
      'rot.imhomi': 'alquilar sin enredos', 'rot.nomi': 'tener tus finanzas claras', 'rot.gogyms': 'entrenar en todos tus gyms', 'rot.next': 'lo que sigue',
      'rot.sr': 'alquilar sin enredos, tener tus finanzas claras, entrenar en todos tus gyms y lo que sigue.',
      'hero.lead': 'Somos una startup latinoamericana que diseña y programa productos para los problemas de todos los días: grandes en ambición, simples de usar y hechos para que a alguien le vaya un poco mejor.',
      'hero.btn1': 'Ver los productos', 'hero.btn2': 'Cómo trabajamos',
      'next.short': 'Lo que sigue',
      'band.next': 'Lo que sigue', 'band.made': 'Pura vida',
      'products.label': 'Nuestras soluciones',
      'products.title': 'Productos que hacen<br><span class="gradient-text">la diferencia</span>',
      'products.sub': 'Tres productos en camino y uno en el horno. Cada uno con su marca; todos con la misma obsesión: hacerle la vida más fácil a alguien.',
      'status.dev': 'En desarrollo',
      'imhomi.kick': 'Proptech · Alquileres',
      'imhomi.promise': 'Todo lo que pasa en un alquiler, en una sola app.',
      'imhomi.desc': 'Desde buscar cuarto hasta liquidar el depósito: visitas, contrato, recibos, convivencia e inventario, con todo registrado para las dos partes.',
      'imhomi.f1': 'Búsqueda con filtros de mascotas y roommates', 'imhomi.f2': 'Contrato, recibos e inventario en un solo lugar', 'imhomi.f3': 'Calificación a ciegas de las dos partes al final',
      'imhomi.go': 'Conocé ImHomi', 'imhomi.status': 'Próximamente en Costa Rica', 'imhomi.tag': 'El alquiler entero',
      'life.1': 'Buscás', 'life.1s': 'cuarto, apartamento o casa',
      'life.2': 'Visitás', 'life.2s': 'la visita queda agendada',
      'life.3': 'Acordás', 'life.3s': 'el contrato, registrado en la app',
      'life.4': 'Pagás', 'life.4s': 'con fechas y recibos a mano',
      'life.5': 'Vivís', 'life.5s': 'inventario e incidencias',
      'life.6': 'Liquidás', 'life.6s': 'el depósito, según el inventario',
      'imhomi.cap': 'Para quien alquila y para quien provee',
      'nomi.kick': 'Fintech · Finanzas personales',
      'nomi.promise': 'Tus finanzas, claras y en orden.',
      'nomi.desc': 'Tu compañero financiero: cuentas, tarjetas, presupuesto y metas en un solo lugar, en colones y en dólares.',
      'nomi.f1': 'Cuentas y tarjetas, con sus cortes y pagos', 'nomi.f2': 'Presupuesto del mes y metas de ahorro',
      'nomi.f3': 'Gastos recurrentes que se anotan solos', 'nomi.f4': 'Fotos de recibos y gastos hormiga', 'nomi.soon': 'Lo que viene',
      'nomi.note': 'La web llega con la app.',
      'nomi.month': 'Noviembre', 'nomi.avail': 'Disponible', 'nomi.gain': '+{n} este mes', 'nomi.used': 'usado',
      'nomi.c1': 'Comida', 'nomi.c2': 'Transporte', 'nomi.c3': 'Salidas', 'nomi.c4': 'Servicios', 'nomi.cap': 'Montos de ejemplo',
      'm.1': 'JUN', 'm.2': 'JUL', 'm.3': 'AGO', 'm.4': 'SET', 'm.5': 'OCT', 'm.6': 'NOV',
      'gg.kick': 'Fitness · Personas y gyms',
      'gg.promise': 'Una nueva forma de entrenar.',
      'gg.desc': 'Una sola cuenta para todos tus gyms, con tus entrenos, récords y metas, y las herramientas que cada gym necesita en el día a día.',
      'gg.f1': 'Tu perfil viaja con vos, de gym en gym', 'gg.f2': 'Entrenos, récords y metas que se ven crecer', 'gg.f3': 'Membresías, clases y pagos para el gym',
      'gg.go': 'Conocé Go-Gyms', 'gg.status': 'Muy pronto', 'gg.tag': 'Una cuenta',
      'gg.week': 'Esta semana · meta 4 días', 'gg.of': '{n} de 4', 'gg.done': 'SEMANA CUMPLIDA',
      'd.1': 'L', 'd.2': 'K', 'd.3': 'M', 'd.4': 'J', 'd.5': 'V', 'd.6': 'S', 'd.7': 'D',
      'gg.cap': 'Tu progreso no se queda en un solo gym',
      'next.kick': 'En el horno', 'next.name': 'Próxima solución',
      'next.promise': 'Ya estamos construyendo la próxima.',
      'next.desc': 'Todavía no podemos contar qué es. Sí podemos contar cómo nace: igual que las otras, de un problema que alguien vive todos los días. A lo mejor el tuyo.',
      'next.f1': 'Nace de un problema que alguien vive todos los días', 'next.f2': 'El mismo cuidado en cada detalle, la misma obsesión', 'next.f3': 'Si nos escribís, sos de los primeros en saber',
      'next.go': 'Contanos tu problema', 'next.mail': 'mailto:hola@dimonkey.com?subject=Un%20problema%20para%20resolver',
      'next.go2': 'Escribinos y te avisamos', 'next.mail2': 'mailto:hola@dimonkey.com?subject=Av%C3%ADsenme%20de%20la%20pr%C3%B3xima',
      'next.tag': 'Clasificado', 'next.build': 'Armado',
      'next.k1': 'Nombre', 'next.k2': 'Para', 'next.v2': 'gente con un problema de todos los días', 'next.k3': 'Categoría', 'next.k4': 'Estado', 'next.v4': 'en el horno',
      'how.label': 'Cómo trabajamos',
      'how.mani': 'La tecnología vale la pena cuando le hace la vida más fácil a <em>alguien</em>. Todo lo que hacemos empieza en una <em>persona</em> con un problema, y no está listo hasta que usarlo se siente <em>natural</em>.',
      'how.p1': 'El problema primero', 'how.p1d': 'Identificamos problemas reales antes de escribir una sola línea de código.',
      'how.p2': 'Latinoamérica y más allá', 'how.p2d': 'Nacimos en Costa Rica, pero lo que hacemos es para cualquiera, en cualquier parte.',
      'how.p3': 'Mentalidad unicornio', 'how.p3d': 'Soñamos en grande y lo construimos paso a paso, un producto a la vez.',
      'team.label': 'Quiénes están detrás',
      'team.title': 'Dos personas,<br><span class="gradient-text">una obsesión</span>',
      'team.sub': 'Pensamos, diseñamos y programamos cada producto entre los dos, desde la idea hasta la última línea de código.',
      'team.f1': 'Cofundador · CEO', 'team.f2': 'Cofundador · CTO',
      'team.f1alt': 'Steve Araya, cofundador y CEO de DiMonkey', 'team.f2alt': 'Alonso Rojas, cofundador y CTO de DiMonkey',
      'team.f1in': 'LinkedIn de Steve Araya', 'team.f2in': 'LinkedIn de Alonso Rojas',
      'team.mail': 'Escribirle al equipo a hola@dimonkey.com',
      'stats.aria': 'DiMonkey, en código',
      'stats.k1': 'productos_en_camino', 'stats.c1': 'alquilar, la plata y entrenar',
      'stats.k2': 'en_el_horno', 'stats.c2': 'clasificado, por ahora',
      'stats.k3': 'por_resolver', 'stats.c3': 'problemas, y contando',
      'stats.k4': 'combustible', 'stats.v4': '"café"', 'stats.c4': 'desde 2025, se aceptan recargas',
      'stats.sr1': '3 productos en camino: para alquilar, la plata y entrenar.', 'stats.sr2': '1 más en el horno, clasificado por ahora.', 'stats.sr3': 'Infinitos problemas por resolver.', 'stats.sr4': 'Combustible: café, desde 2025.',
      'cta.title': '¿Querés ser parte<br><span class="gradient-text">del viaje?</span>',
      'cta.sub': 'Seguimos construyendo. Si tenés una idea, querés colaborar o simplemente querés saber qué sigue, escribinos.',
      'cta.copy': 'Copiar el correo', 'cta.copied': 'Copiado', 'cta.copiedLive': 'Correo copiado',
      'support.title': 'Cargale combustible al <span class="gradient-text">mono</span>',
      'support.text': 'Mantener estos proyectos vivos tiene costos reales: servidores, dominios y muchas horas de trabajo. Si algo de lo que hacemos te sirve, podés invitarnos un café. Es totalmente voluntario y significa muchísimo.',
      'support.button': 'Invitanos un café', 'support.note': 'Pago seguro con Ko-fi · PayPal o tarjeta',
      'foot.aria': 'Pie', 'foot.support': 'Apoyanos', 'foot.rights': 'Todos los derechos reservados.',
      'foot.made1': 'Hecho con', 'foot.made2': 'desde Costa Rica', 'foot.love': 'amor'
    }
  };

  // El idioma de la página (en es/index.html viene en español); la preferencia guardada manda.
  var lang = T[root.lang] ? root.lang : 'en';
  function t(k) { var d = T[lang]; return d[k] !== undefined ? d[k] : T.en[k]; }
  // ₡412.500 en español, ₡412,500 en inglés.
  function money(n) { return '₡' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'es' ? '.' : ','); }

  /* =========================
     PAUSA (WCAG 2.2.2): con movimiento reducido arranca pausado
     ========================= */
  var paused = reduce;
  try { var sp = localStorage.getItem('dimonkey-pause'); if (sp === '1') paused = true; else if (sp === '0') paused = false; } catch (e) { /* sin almacenamiento */ }
  var pauseBtn = $('#pauseBtn'), pauseTxt = $('#pauseTxt');
  var onPause = [];
  var onLang = [];
  function setPaused(v, save) {
    paused = v;
    root.classList.toggle('x-paused', v);
    pauseTxt.textContent = t(v ? 'pause.play' : 'pause.stop');
    $$('svg').forEach(function (s) { if (s.pauseAnimations) { if (v) s.pauseAnimations(); else s.unpauseAnimations(); } });
    if (save) { try { localStorage.setItem('dimonkey-pause', v ? '1' : '0'); } catch (e) { /* ignorar */ } }
    onPause.forEach(function (f) { f(v); });
  }
  pauseBtn.addEventListener('click', function () { setPaused(!paused, true); });

  /* =========================
     HEADER Y MENÚ
     ========================= */
  var header = $('#header');
  function checkHeader() { header.classList.toggle('scrolled', scrollY > 60); }
  addEventListener('scroll', checkHeader, { passive: true }); checkHeader();

  var navToggle = $('#navToggle'), navLinks = $('#navLinks');
  // Con el menú abierto, lo que queda detrás del cajón y del velo es inerte: el foco no se va ahí.
  var behindMenu = [$('#contenido'), $('.x-foot'), $('.x-skip'), $('#header .logo'), $('#heroMonkey'), $('.nav-actions')];
  function setMenu(open) {
    navToggle.classList.toggle('active', open); navLinks.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', t(open ? 'nav.menuClose' : 'nav.menu'));
    behindMenu.forEach(function (el) { if (el) el.inert = open; });
  }
  navToggle.addEventListener('click', function () { setMenu(!navLinks.classList.contains('active')); });
  $$('a', navLinks).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  // Tocar el velo (el ::before del cajón, a su izquierda) cierra el menú.
  navLinks.addEventListener('click', function (e) { if (e.target === navLinks && e.clientX < navLinks.getBoundingClientRect().left) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && navLinks.classList.contains('active')) { setMenu(false); navToggle.focus(); } });
  // Si la pantalla se agranda con el menú abierto (girar la tablet), se cierra: arriba de 768px no hay cajón.
  matchMedia('(max-width: 768px)').addEventListener('change', function (m) { if (!m.matches && navLinks.classList.contains('active')) setMenu(false); });

  /* =========================
     REVELADO
     ========================= */
  var rvIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add(e.target.classList.contains('animate-on-scroll') ? 'visible' : 'in'); rvIO.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  $$('[data-rv], .animate-on-scroll').forEach(function (el) { rvIO.observe(el); });
  // Lo que recibe el foco con el teclado se muestra ya, sin esperar a que el observador lo vea.
  document.addEventListener('focusin', function (e) {
    var el = e.target, rv = el.closest && el.closest('[data-rv]:not(.in), .animate-on-scroll:not(.visible)');
    if (rv) { rv.classList.add(rv.classList.contains('animate-on-scroll') ? 'visible' : 'in'); rvIO.unobserve(rv); }
    var a = !pinned && el.closest && el.closest('.x-act');
    if (a && !a.classList.contains('on')) { a.classList.add('on'); var k = acts.indexOf(a); if (autoStart[k] == null) { autoStart[k] = performance.now(); wake(); } }
  });
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('x-on'); }); });

  /* =========================
     FRASE QUE ROTA + CHAT CON TITÍ
     ========================= */
  var PRODS = ['imhomi', 'nomi', 'gogyms', 'next'];
  var words = $$('.x-word');
  var orbit = $('#xOrbit');
  /* El visual de la derecha (en el teléfono, debajo de la frase): del problema a la solución. Alguien
     cuenta su problema y Tití responde con el producto que lo resuelve, al ritmo de la frase que rota.
     El visual dice cuánto dura cada producto (cycle) y qué hacer al cambiar de producto (go), de idioma
     (lang), en cada cuadro (tick) y en pausa (pause: queda quieto y legible). */
  // Las marcas de los productos, guardadas en un <template> de la página.
  var MARK = {};
  $$('[data-p]', $('#xMarks').content).forEach(function (c) { MARK[c.dataset.p] = c.innerHTML; });
  var BRAND = { imhomi: '<span class="x-brand-ih">ImHomi</span>', nomi: '<span class="x-brand-nomi">Nomi</span>', gogyms: '<span class="x-brand-gg">Go-Gyms</span>', next: '<span>DiMonkey</span>' };
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function escT(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  // Tití en chiquito para el visual: de frente, color Noche, sin columpio. Respeta la pausa y el movimiento reducido.
  function miniTiti(svg, id) {
    if (!window.Titi) return null;
    var k = window.Titi.mount(svg, { id: id, reduce: reduce });
    k.setPerched(true); k.setPaused(paused);
    onPause.push(function (v) { k.setPaused(v); });
    if (fine && !reduce) addEventListener('pointermove', function (e) { if (heroVisible) k.look(e.clientX, e.clientY); }, { passive: true });
    return k;
  }
  var PCOL = { imhomi: '#4ECDC4', nomi: '#00D4AA', gogyms: '#9B5DE5', next: '#00E5FF' };
  var viz = heroChat(), CYCLE = viz.cycle;
  var active = 0, orbitHover = false, shown = -1;

  function buildWords() {
    words.forEach(function (w) {
      var txt = t('rot.' + w.dataset.p); w.textContent = '';
      Array.prototype.forEach.call(txt, function (c, i) { var s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i); s.textContent = c === ' ' ? ' ' : c; w.appendChild(s); });
    });
  }

  function heroChat() {
    orbit.innerHTML = '<div class="hd">' +
      '<div class="hd-head"><span class="hd-ava"><svg viewBox="26 34 188 150" fill="none"></svg></span>' +
        '<span class="hd-who"><b>Tití</b><small><i></i><span data-t="hd.status"></span></small></span><span class="hd-dm">DiMonkey</span></div>' +
      '<div class="hd-log"><div class="hd-rows"></div></div>' +
      '<div class="hd-in"><span class="hd-in-box"><span class="hd-in-tx"></span></span><span class="hd-ph" data-t="hd.ph"></span>' +
        '<span class="hd-send"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span></div>' +
      '</div>';
    var rows = $('.hd-rows', orbit), inBox = $('.hd-in', orbit), inTx = $('.hd-in-tx', orbit);
    var titi = miniTiti($('.hd-ava svg', orbit), 'td');
    var cur = 0, t0 = 0, stage = 3, q = '', N = 0, T = {}, dotsRow = null, started = false;
    function row(who, inner, now, p) {
      var r = mk('div', 'hd-row hd-row--' + who), rin = mk('div', 'hd-rin');
      if (who === 'ti') rin.appendChild(mk('span', 'hd-mini', '<b>{ }</b>'));
      var b = mk('div', 'hd-b', inner);
      r.dataset.p = p || '';
      if (p && who === 'ti') { b.classList.add('hd-rep'); b.style.setProperty('--pc', PCOL[p]); }
      rin.appendChild(b); r.appendChild(rin); rows.appendChild(r);
      if (now || reduce) r.classList.add('in', 'now'); else { void r.offsetWidth; r.classList.add('in'); }
      while (rows.children.length > 7) rows.removeChild(rows.firstChild);
      return r;
    }
    function drop(r) { if (!r) return; r.classList.remove('in'); setTimeout(function () { r.remove(); }, 520); }
    function answer(p) {
      return '<span class="hd-rep-top">' + MARK[p] + BRAND[p] + '</span><span class="hd-rep-tx">' + escT(t('hd.a.' + p)) + '</span>' +
        (p === 'next' ? '<span class="hd-cta">' + escT(t('next.go')) + ' <span aria-hidden="true">→</span></span>' : '');
    }
    function render(e) {
      var p = PRODS[cur], now = e === Infinity;
      if (stage < 1) {
        var n = now ? 0 : clamp(Math.floor((e - T.type) / 30), 0, N);
        inTx.textContent = q.slice(0, n); inBox.classList.toggle('typing', n > 0 && !now);
        if (now || e >= T.send) { stage = 1; inTx.textContent = ''; inBox.classList.remove('typing'); row('me', escT(q), now, p); }
      }
      if (stage < 2 && (now || e >= T.dots)) { stage = 2; if (!now) { dotsRow = row('ti', '<span class="hd-dots"><i></i><i></i><i></i></span>'); if (titi) titi.smile('pensando', 0); } }
      if (stage < 3 && (now || e >= T.reply)) {
        stage = 3;
        if (dotsRow) { if (now) dotsRow.remove(); else drop(dotsRow); dotsRow = null; }
        row('ti', answer(p), now, p);
        if (titi) titi.smile(p === 'next' ? 'tierno' : 'feliz', now ? 0 : 1800);
      }
    }
    return {
      cycle: 6400,
      lang: function () {
        $$('[data-t]', orbit).forEach(function (el) { el.textContent = t(el.dataset.t); });
        rows.textContent = ''; dotsRow = null;
        row('ti', escT(t('hd.hi')), true);
        if (started) { q = t('hd.q.' + PRODS[cur]); stage = 0; render(Infinity); }
      },
      go: function (i) {
        started = true; cur = i; t0 = performance.now(); stage = 0;
        q = t('hd.q.' + PRODS[i]); N = q.length; inBox.dataset.p = PRODS[i];
        var te = 150 + N * 30;
        T = { type: 150, send: te + 280, dots: te + 700, reply: te + 1750 };
        render(paused ? Infinity : 0);
      },
      tick: function (tm) { render(tm - t0); },
      pause: function (v) { if (v) render(Infinity); }
    };
  }

  function showWord(i) {
    words.forEach(function (w, k) {
      if (k === i) { w.classList.remove('off'); w.classList.add('on'); }
      else if (k === shown) { w.classList.remove('on'); w.classList.add('off'); }
      else { w.classList.remove('on'); w.classList.remove('off'); }
    });
    shown = i;
  }
  function goTo(i) {
    if (i === active) return;
    var prev = active;
    active = i; showWord(i);
    viz.go(i, prev);
  }
  function nextProduct() { return (active + 1) % PRODS.length; }
  orbit.addEventListener('pointerenter', function () { orbitHover = true; });
  orbit.addEventListener('pointerleave', function () { orbitHover = false; });
  orbit.addEventListener('click', function () { jumpToProduct(active); });
  var lastCycle = performance.now(), heroVisible = true;
  new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; if (heroVisible) wake(); }).observe($('.x-hero'));
  onPause.push(viz.pause);
  /* =========================
     CIELO Y PISO: red de partículas arriba (con constelación junto al cursor), grilla abajo
     ========================= */
  var cv = $('#xGrid'), ctx = cv.getContext('2d');
  var gw = 0, gh = 0, net = [], mx = 0, mxs = 0, px = -9999, py = -9999, pk = 0;
  // El piso no pasa por detrás del párrafo: se borra ahí, con el borde difuminado.
  var hush = document.createElement('canvas'), hushY = 0, lead = $('.x-lead');
  function sizeHush() {
    var x = 0, y = 0, pad = 60, e;
    for (e = lead; e && e !== cv.parentNode; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    hush.width = gw; hush.height = lead.offsetHeight + pad * 2; hushY = y - pad;
    var h = hush.getContext('2d');
    // Solo se pinta la sombra (la forma queda fuera del lienzo): da el borde suave también en Safari, que no tiene filter.
    h.shadowColor = 'rgba(0,0,0,.9)'; h.shadowBlur = pad * 0.8; h.shadowOffsetX = gw * 2;
    h.fillRect(x - 22 - gw * 2, pad - 18, lead.offsetWidth + 44, lead.offsetHeight + 36);
  }
  function sizeGrid() {
    var dpr = Math.min(devicePixelRatio || 1, 2);
    gw = cv.clientWidth; gh = cv.clientHeight; cv.width = gw * dpr; cv.height = gh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var hor = gh * 0.64, n = Math.max(18, Math.min(50, Math.round(gw * hor / 17000)));
    net = [];
    for (var i = 0; i < n; i++) net.push({ x: Math.random() * gw, y: Math.random() * hor, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 1.3 + 0.7 });
    sizeHush();
  }
  if (document.fonts) document.fonts.ready.then(function () { sizeHush(); if (paused) drawGrid(0); });
  function drawSky(hor) {
    var LINK = Math.max(110, Math.min(165, gw * 0.11)), R = 200, on = px > -9000;
    pk += ((on ? 1 : 0) - pk) * 0.06;
    // Se apagan al acercarse al horizonte, para no pelearse con el piso.
    var fade = function (y) { return clamp(1 - (y - hor * 0.45) / (hor * 0.55)); };
    var i, j, p, d;
    if (!paused) for (i = 0; i < net.length; i++) {
      p = net[i];
      if (on) { var dx = px - p.x, dy = py - p.y; d = Math.hypot(dx, dy); if (d < R && d > 36) { p.vx += dx / d * 0.01; p.vy += dy / d * 0.01; } }
      p.vx *= 0.985; p.vy *= 0.985;
      var sp = Math.hypot(p.vx, p.vy);
      if (sp < 0.1) { p.vx += (Math.random() - 0.5) * 0.03; p.vy += (Math.random() - 0.5) * 0.03; }
      if (sp > 0.8) { p.vx *= 0.8 / sp; p.vy *= 0.8 / sp; }
      p.x += p.vx; p.y += p.vy;
      if (p.x < -12) p.x = gw + 12; else if (p.x > gw + 12) p.x = -12;
      if (p.y < -12) p.y = hor; else if (p.y > hor) p.y = -12;
    }
    ctx.lineWidth = 0.6;
    for (i = 0; i < net.length; i++) {
      var a = net[i], fa = fade(a.y);
      for (j = i + 1; j < net.length; j++) {
        var b = net[j]; d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) { ctx.strokeStyle = 'rgba(150,110,255,' + ((1 - d / LINK) * 0.2 * Math.min(fa, fade(b.y))).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
    }
    // La constelación del cursor: las cercanas se le unen y se sueltan cuando se va.
    if (pk > 0.01) {
      ctx.lineWidth = 0.8;
      for (i = 0; i < net.length; i++) { p = net[i]; d = Math.hypot(p.x - px, p.y - py); if (d < R) { ctx.strokeStyle = 'rgba(0,229,255,' + ((1 - d / R) * 0.5 * pk * fade(p.y)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(px, py); ctx.stroke(); } }
      if (py < hor) { ctx.globalAlpha = pk * fade(py); ctx.fillStyle = 'rgba(0,229,255,.18)'; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#7CF3FF'; ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
    for (i = 0; i < net.length; i++) {
      p = net[i];
      var f = fade(p.y), near = pk > 0.01 ? clamp(1 - Math.hypot(p.x - px, p.y - py) / R) * pk : 0;
      ctx.fillStyle = near > 0.05 ? 'rgba(124,243,255,' + (f * (0.45 + near * 0.5)).toFixed(3) + ')' : 'rgba(183,155,255,' + (f * 0.5).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + near * 1.2, 0, 7); ctx.fill();
    }
  }
  function drawGrid(tm) {
    ctx.clearRect(0, 0, gw, gh);
    var hor = gh * 0.64, vp = gw * 0.5 + mxs * 60;
    var g = ctx.createLinearGradient(0, hor, 0, gh); g.addColorStop(0, 'rgba(123,47,255,0)'); g.addColorStop(0.35, 'rgba(123,47,255,.35)'); g.addColorStop(1, 'rgba(0,229,255,.28)');
    ctx.strokeStyle = g; ctx.lineWidth = 1;
    ctx.beginPath();
    var off = (tm * 0.00009) % 1, K = 14, k, i;
    for (k = 0; k < K; k++) { var fr = (k + off) / K, y = hor + (gh - hor) * fr * fr; ctx.moveTo(0, y); ctx.lineTo(gw, y); }
    var spc = gw / 7;
    for (i = -12; i <= 12; i++) { ctx.moveTo(vp + i * spc * 0.06, hor); ctx.lineTo(vp + i * spc * 1.4, gh); }
    ctx.stroke();
    ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(hush, 0, hushY); ctx.globalCompositeOperation = 'source-over';
    drawSky(hor);
  }
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; }, { passive: true });
  if (fine) {
    var heroEl = $('.x-hero');
    heroEl.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }, { passive: true });
    heroEl.addEventListener('pointerleave', function () { px = py = -9999; });
  }

  /* =========================
     CINTA
     ========================= */
  var band = $('#xBand'); band.appendChild(band.firstElementChild.cloneNode(true)); band.appendChild(band.firstElementChild.cloneNode(true));
  var bandX = 0, lastY = scrollY, vel = 0, bandVisible = true;
  new IntersectionObserver(function (es) { bandVisible = es[0].isIntersecting; if (bandVisible) wake(); }).observe($('.x-band'));

  /* =========================
     ESCENARIO DE PRODUCTOS
     Fijo en compu si entra entero; si no (teléfono, pantalla baja, movimiento reducido), apilado.
     ========================= */
  var prod = $('.x-prod'), theater = $('#xTheater'), pin = $('.x-pin', theater), acts = $$('.x-act'), bgs = $$('.x-bg-i'), rail = $$('.x-rail button');
  var pinned = null, cur = -1, autoStart = acts.map(function () { return null; });
  var sweep = $('#xSweep'), actHooks = [];
  function fits() {
    // Se mide la escena de verdad (su alto en pantalla), no innerHeight: en Safari innerHeight
    // crece cuando se esconden las barras y la escena quedaba recortada.
    var room = pin.clientHeight - 2 * header.offsetHeight - 16;
    return acts.every(function (a) {
      var copy = $('.x-act-copy', a), mono = $('.x-mono-wrap', a);
      return copy.offsetHeight <= room && mono.offsetHeight <= room;
    });
  }
  function setMode() {
    var want = innerWidth >= 1024 && innerHeight >= 620 && !reduce;
    if (want) { prod.classList.add('is-pinned'); if (!fits()) want = false; }
    if (want === pinned) { prod.classList.toggle('is-pinned', pinned); return; }
    pinned = want; prod.classList.toggle('is-pinned', pinned);
    cur = -1;
    if (!pinned) acts.forEach(function (a) { a.inert = false; a.classList.remove('out'); a.classList.remove('on'); actIO.unobserve(a); actIO.observe(a); });
    else acts.forEach(function (a) { a.classList.remove('on'); });
    bgs.forEach(function (b) { b.classList.remove('on'); });
  }
  function setAct(i) {
    if (i === cur) return;
    var prev = cur; cur = i;
    // Con ninguno activo (todavía no se llegó al escenario) no se vuelve inerte a ninguno: igual están ocultos.
    acts.forEach(function (a, k) { a.classList.toggle('on', k === i); a.classList.toggle('out', k === prev); a.inert = i >= 0 && k !== i; });
    if (prev >= 0) setTimeout(function () { if (acts[prev] && cur !== prev) acts[prev].classList.remove('out'); }, 700);
    bgs.forEach(function (b, k) { b.classList.toggle('on', k === i); });
    rail.forEach(function (b, k) { b.setAttribute('aria-current', String(k === i)); });
    if (i >= 0 && acts[i].dataset.p === 'next') scramble();
    // Entre un producto y otro pasa una ola con los colores del que llega.
    if (pinned && i >= 0 && !paused) {
      sweep.dataset.p = acts[i].dataset.p; sweep.classList.toggle('back', i < prev);
      sweep.classList.remove('go'); void sweep.offsetWidth; sweep.classList.add('go');
    }
    if (i >= 0) actHooks.forEach(function (f) { f(acts[i].dataset.p, prev); });
  }
  function theaterGeom() { var r = theater.getBoundingClientRect(); return { top: r.top + scrollY, len: theater.offsetHeight - pin.clientHeight }; }
  function jumpToProduct(i) {
    var beh = reduce ? 'auto' : 'smooth';
    if (pinned) { var g = theaterGeom(); scrollTo({ top: g.top + g.len * ((i + 0.08) / acts.length), behavior: beh }); }
    else acts[i].scrollIntoView({ behavior: beh, block: 'start' });
  }
  /* Teclado con el escenario fijo: solo el producto activo se puede enfocar (los otros están ocultos
     e inertes), así que el Tab que entra al escenario, sale de él o pasa de un producto a otro lleva
     la escena a ese producto y le da el foco. El recorrido queda lineal: riel, ImHomi, Go-Gyms, lo que
     sigue y después el resto de la página (Nomi todavía no tiene enlaces). */
  var FOCUSABLE = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function stops() { var out = []; acts.forEach(function (a, k) { $$(FOCUSABLE, a).forEach(function (el) { out.push({ el: el, k: k }); }); }); return out; }
  function showAct(k) {
    var g = theaterGeom();
    scrollTo({ top: Math.round(g.top + g.len * ((k + 0.08) / acts.length)), behavior: 'instant' });
    setAct(k);
  }
  function focusAct(k) {
    var el = $(FOCUSABLE, acts[k]);
    if (!el) { el = $('.x-name', acts[k]); el.setAttribute('tabindex', '-1'); }
    el.focus({ preventScroll: true });
  }
  function firstAfterTheater() {
    var all = $$(FOCUSABLE);
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (theater.contains(el) || !(theater.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      if (el.closest('[inert]') || !el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
      return el;
    }
    return null;
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !pinned || e.altKey || e.ctrlKey || e.metaKey) return;
    var a = document.activeElement, list = stops(), back = e.shiftKey, to = null;
    if (!a || !list.length) return;
    if (a.closest('.x-acts')) {
      var cand = list.filter(function (s) { var pos = a.compareDocumentPosition(s.el); return back ? (pos & Node.DOCUMENT_POSITION_PRECEDING) && !(pos & Node.DOCUMENT_POSITION_CONTAINS) : (pos & Node.DOCUMENT_POSITION_FOLLOWING) && !(pos & Node.DOCUMENT_POSITION_CONTAINED_BY); });
      to = back ? cand[cand.length - 1] : cand[0];
    } else if (!back && a === rail[rail.length - 1]) to = list[0];
    else if (back && a === firstAfterTheater()) to = list[list.length - 1];
    if (!to) return; // el navegador sigue solo: hacia el riel o hacia el resto de la página
    e.preventDefault();
    showAct(to.k);
    to.el.focus({ preventScroll: true });
  });
  // El riel con el mouse se desliza; con el teclado (detail 0) va directo y deja el foco en ese producto.
  rail.forEach(function (b, i) { b.addEventListener('click', function (e) { if (e.detail === 0 && pinned) { showAct(i); focusAct(i); } else jumpToProduct(i); }); });
  // El riel va al pie del escenario: si el foco llega antes de que la escena quede fija, se termina de acomodar.
  rail.forEach(function (b) { b.addEventListener('focus', function () { if (!pinned) return; var g = theaterGeom(); if (scrollY < g.top) scrollTo({ top: Math.ceil(g.top), behavior: 'instant' }); }); });
  var actIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (pinned || !e.isIntersecting) return;
      e.target.classList.add('on');
      var k = acts.indexOf(e.target); if (autoStart[k] == null) { autoStart[k] = performance.now(); wake(); actHooks.forEach(function (f) { f(e.target.dataset.p, -1); }); }
      if (e.target.dataset.p === 'next') scramble();
    });
  }, { threshold: 0.2 });

  /* Lo que se mueve adentro de cada monolito, según el avance p (0 a 1). */
  var life = $$('#xLife li'), lifeOl = $('#xLife');
  var amt = $('#xNomiAmt'), pct = $('#xNomiPct');
  var gyms = $$('#xNet .gym'), week = $('#xWeek'), weekTxt = $('#xWeekTxt'), days = $$('.x-days li');
  var TRAIN = [0, 2, 4, 5];
  var lastP = acts.map(function () { return -1; }), curP = acts.map(function () { return 0; });
  function paint(k, p, force) {
    if (!force && Math.abs(p - lastP[k]) < 0.002) return; lastP[k] = p; curP[k] = p;
    var a = acts[k]; a.style.setProperty('--p', p.toFixed(3));
    var key = a.dataset.p;
    if (key === 'imhomi') {
      var n = Math.min(5, Math.floor(clamp((p - 0.12) / 0.8) * 6.0001));
      life.forEach(function (li, j) { li.classList.toggle('lit', j <= n && p > 0.1); li.classList.toggle('now', j === n && p > 0.1); });
      lifeOl.style.setProperty('--lf', p > 0.1 ? (n / 5).toFixed(3) : 0);
    } else if (key === 'nomi') {
      var e = 1 - Math.pow(1 - clamp(p * 1.4), 3);
      amt.textContent = money(412500 * e); pct.textContent = Math.round(68 * clamp(p * 1.4)) + '%';
    } else if (key === 'gogyms') {
      gyms.forEach(function (g, j) { g.classList.toggle('lit', p > 0.3 + j * 0.12); });
      var done = TRAIN.filter(function (d, j) { return p > 0.45 + j * 0.12; }).length;
      days.forEach(function (d, j) { var x = TRAIN.indexOf(j); d.classList.toggle('lit', x > -1 && x < done); d.classList.toggle('today', j === 5); });
      weekTxt.textContent = done >= 4 ? t('gg.done') : t('gg.of').replace('{n}', done); week.classList.toggle('done', done >= 4);
    }
  }

  /* El nombre de lo que sigue: se intenta leer y no se deja. */
  var scrEl = $('#xScramble'), codeEl = $('#xCode'), scrambling = false;
  function setCode() { codeEl.textContent = '▓▓▓▓▓▓▓'; }
  function scramble() {
    if (scrambling) return; scrambling = true;
    var target = t('next.name'), G = '▓▒░█<>/\\_#*+';
    if (reduce || paused) { scrEl.textContent = target; scrambling = false; return; }
    var f = 0, chars = Array.prototype.slice.call(target);
    var tick = function () {
      f++;
      scrEl.textContent = chars.map(function (c, i) { return c === ' ' ? ' ' : (f > 8 + i * 1.6 ? c : G[(Math.random() * G.length) | 0]); }).join('');
      codeEl.textContent = [0, 0, 0, 0, 0, 0, 0].map(function () { return G[(Math.random() * 4) | 0]; }).join('');
      if (f < 8 + chars.length * 1.6 + 2) requestAnimationFrame(tick); else { scrEl.textContent = t('next.name'); scrambling = false; }
    };
    requestAnimationFrame(tick);
  }

  /* =========================
     MANIFIESTO: se enciende palabra por palabra (se rearma al cambiar el idioma)
     ========================= */
  var mani = $('#xMani'), mw = [], maniLit = -1;
  function buildManifesto() {
    var tmp = document.createElement('div'); tmp.innerHTML = t('how.mani');
    mani.textContent = ''; mw = [];
    Array.prototype.slice.call(tmp.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { mani.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = part; mani.appendChild(s); mw.push(s);
        });
      } else { var s = document.createElement('span'); s.className = 'w g'; s.textContent = n.textContent; mani.appendChild(s); mw.push(s); }
    });
    maniLit = -1;
    if (reduce) mw.forEach(function (w) { w.classList.add('lit'); });
  }

  /* =========================
     NÚMEROS: odómetro e infinito (la curva se calcula: dos lazos iguales)
     ========================= */
  $$('.x-odo').forEach(function (o) {
    Array.prototype.forEach.call(o.dataset.v, function (d, i) {
      var col = document.createElement('span'); col.className = 'col'; col.setAttribute('aria-hidden', 'true'); col.style.setProperty('--k', i);
      for (var r = 0; r < 20; r++) { var s = document.createElement('span'); s.textContent = r % 10; col.appendChild(s); }
      col.dataset.d = d; o.appendChild(col);
    });
  });
  (function () {
    var pts = [], N = 160;
    for (var i = 0; i <= N; i++) { var a = Math.PI / 2 - 2 * Math.PI * i / N; pts.push((60 + 50 * Math.cos(a)).toFixed(2) + ' ' + (32 + 50 * Math.sin(a) * Math.cos(a)).toFixed(2)); }
    var d = 'M' + pts.join(' L') + 'Z';
    $$('.x-inf path').forEach(function (p) { p.setAttribute('d', d); });
  })();
  if (reduce) $$('.x-odo .col').forEach(function (c) { c.style.transition = 'none'; });
  new IntersectionObserver(function (es, ob) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      $$('.col', e.target).forEach(function (c) { c.style.transform = 'translateY(-' + (10 + +c.dataset.d) + 'em)'; });
      $('#xStatsSec').classList.add('in'); ob.unobserve(e.target);
    });
  }, { threshold: 0.4 }).observe($('#xStats'));

  /* =========================
     CORREO
     ========================= */
  var copyBtn = $('#xCopy'), copyTxt = $('#xCopyTxt'), copyLive = $('#xCopyLive'), copyT = null;
  copyBtn.addEventListener('click', function () {
    var done = function () {
      copyBtn.classList.add('ok'); copyTxt.textContent = t('cta.copied'); copyLive.textContent = t('cta.copiedLive');
      clearTimeout(copyT); copyT = setTimeout(function () { copyBtn.classList.remove('ok'); copyTxt.textContent = t('cta.copy'); copyLive.textContent = ''; }, 1800);
    };
    var fallback = function () { var ta = document.createElement('textarea'); ta.value = 'hola@dimonkey.com'; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* ignorar */ } ta.remove(); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText('hola@dimonkey.com').then(done, fallback); else fallback();
  });

  /* =========================
     INCLINACIÓN CON BRILLO (solo con mouse)
     ========================= */
  if (fine && !reduce) $$('[data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', function () { ['--rx', '--ry', '--gx', '--gy'].forEach(function (p) { el.style.removeProperty(p); }); });
  });

  /* =========================
     DIMONKEY GIGANTE DEL PIE
     ========================= */
  var giant = $('#xGiant'), gO = $('.o', giant), gF = $('.f', giant), GL = [];
  Array.prototype.forEach.call('DiMonkey', function (c, i) {
    [gO, gF].forEach(function (r) { var s = document.createElement('span'); s.textContent = c; s.style.setProperty('--i', i); r.appendChild(s); });
    GL.push({ o: gO.children[i], f: gF.children[i], k: 0 });
  });
  var gHover = null, footVisible = false;
  if (fine) {
    giant.parentElement.addEventListener('pointermove', function (e) { gHover = e.clientX; }, { passive: true });
    giant.parentElement.addEventListener('pointerleave', function () { gHover = null; });
  }
  new IntersectionObserver(function (es) {
    footVisible = es[0].isIntersecting;
    if (footVisible) wake();
    if (footVisible && !giant.classList.contains('in')) { giant.classList.add('in'); setTimeout(function () { giant.classList.add('done'); }, 1600); }
  }, { threshold: 0.2 }).observe(giant);
  function giantStill(v) { GL.forEach(function (g) { g.k = v; g.o.style.setProperty('--k', v); g.f.style.setProperty('--k', v); }); }
  $('#xYear').textContent = new Date().getFullYear();

  /* =========================
     TARJETA DE KO-FI: luz que sigue al mouse
     ========================= */
  (function () {
    var card = $('.support-card-inner');
    if (!card || !fine) return;
    card.addEventListener('mousemove', function (e) { var r = card.getBoundingClientRect(); card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    card.addEventListener('mouseleave', function () { card.style.removeProperty('--mx'); card.style.removeProperty('--my'); });
  })();

  /* =========================
     TITÍ, LA MASCOTA DEL HEADER (lo dibuja y lo anima js/titi.js)
     ========================= */
  (function initTiti() {
    var box = $('#heroMonkey');
    if (!box || !window.Titi) return;
    // Se presenta al saludar y dice una frase corta en algunos gestos (en el idioma elegido;
    // sentado en la barra no habla: el globito taparía el menú)
    var perched = false;
    var titi = window.Titi.mount($('.titi', box), {
      reduce: reduce,
      bubble: $('.titi-bubble', box),
      line: function (k) { return perched ? null : t('titi.' + k); }
    });
    titi.setPaused(paused);
    onPause.push(function (v) { titi.setPaused(v); });
    // Si cambia el idioma mientras habla, el globito se calla (no queda en el idioma anterior).
    onLang.push(function () { titi.hush(); });
    // Sigue el cursor con los ojos y un poquito con la cabeza
    if (fine && !reduce) addEventListener('pointermove', function (e) { titi.look(e.clientX, e.clientY); }, { passive: true });
    // Al bajar se sube a la barra y se queda sentado. En el celular no hay lugar: el columpio
    // sube y se esconde en la barra (agarrado de las cuerdas), y al volver arriba baja de nuevo.
    var narrow = matchMedia('(max-width: 900px)');
    // Las cuerdas miden lo justo para que el columpio quede siempre a la misma distancia de la
    // etiqueta del hero, en cualquier ancho y alto de pantalla (y en los dos idiomas).
    var pill = $('.x-hero .x-pill'), header = $('#header'), lastW = box.offsetWidth;
    function fitRope() {
      if (!pill) return;
      if (!perched) lastW = box.offsetWidth;
      var y = 0, el = pill;
      while (el) { y += el.offsetTop; el = el.offsetParent; }
      // 0.069 del ancho: lo que los pies cuelgan por debajo del asiento
      var rope = y - header.offsetHeight - lastW * 0.069 - (narrow.matches ? 14 : 24);
      box.style.setProperty('--rope-fit', Math.round(clamp(rope, lastW * 0.95, 320)) + 'px');
    }
    fitRope();
    onLang.push(fitRope);
    var fitRaf = 0;
    addEventListener('resize', function () { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitRope); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitRope);
    function perch() {
      box.classList.toggle('is-perched', perched);
      titi.setPerched(perched && !narrow.matches);
      titi.setHidden(perched && narrow.matches);
    }
    addEventListener('scroll', function () {
      var p = scrollY > 140;
      if (p === perched) return;
      perched = p;
      perch();
    }, { passive: true });
    narrow.addEventListener('change', perch);
    // Cada toque, un gesto distinto; cuatro toques seguidos, festeja
    var CYCLE = ['tickle', 'surprise', 'idea'], i = 0, taps = 0, tapTimer = null;
    box.addEventListener('click', function () {
      if (paused || reduce) { titi.smile(); return; }
      taps++;
      clearTimeout(tapTimer);
      tapTimer = setTimeout(function () { taps = 0; }, 2500);
      if (taps >= 4) { taps = 0; titi.play('party'); return; }
      if (!titi.busy()) titi.play(CYCLE[i++ % CYCLE.length]);
    });
    // Con teclado, Enter o espacio hacen lo mismo que tocarlo.
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); box.click(); } });
    // Saluda una vez, al entrar (y no si las animaciones están en pausa)
    setTimeout(function () { if (!perched && !paused) titi.play('wave'); }, 1400);

    /* Sus momentos: reacciona a lo que pasa en la página (nunca en pausa ni con movimiento reducido). */
    var calm = function () { return !paused && !reduce; }, seen = !narrow.matches;
    var deep = false, lastBack = 0, lastIdea = 0, lastTouch = performance.now(), nudged = false, partied = false;
    // Cambiar de idioma: saluda en el idioma nuevo.
    onLang.push(function (user) {
      if (!user || !calm()) return;
      setTimeout(function () { if (!perched) titi.play('wave', 'lang'); else if (!narrow.matches) titi.play('surprise'); }, 80);
    });
    // Volver arriba después de recorrer la página: "¡Volviste!"
    addEventListener('scroll', function () {
      lastTouch = performance.now();
      if (scrollY > innerHeight * 1.5) deep = true;
      if (deep && scrollY < 40 && calm() && lastTouch - lastBack > 15000) {
        deep = false; lastBack = lastTouch;
        setTimeout(function () { if (!perched && scrollY < 140) titi.play('wave', 'back'); }, 700);
      }
    }, { passive: true });
    ['pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { lastTouch = performance.now(); }, { passive: true }); });
    // Si nadie se mueve un rato arriba de todo, avisa que hay más abajo (una sola vez).
    (function nudge() {
      setTimeout(function () {
        if (nudged) return;
        if (scrollY < 10 && calm() && !titi.busy() && performance.now() - lastTouch > 11000) { nudged = true; titi.play('surprise', 'wait'); }
        else nudge();
      }, 3000);
    })();
    // Sentado en la barra (compu) mira los productos: con lo que sigue se le prende la lamparita.
    actHooks.push(function (p) {
      var now = performance.now();
      if (p === 'next' && perched && seen && calm() && now - lastIdea > 20000) { lastIdea = now; titi.play('idea'); }
    });
    narrow.addEventListener('change', function () { seen = !narrow.matches; });
    // Al llegar al pie, festeja (una vez).
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !partied && perched && seen && calm()) { partied = true; titi.play('party'); }
    }, { threshold: 0.5 }).observe($('#xGiant'));
  })();

  /* =========================
     TITÍ CON SU CAFÉ (la tarjeta de Ko-fi): saluda al llegar, se entusiasma cuando te acercás
     al botón y festeja si lo invitás. El medidor de energía sube con él.
     ========================= */
  (function initKofi() {
    var box = $('#kofiTiti'), card = $('#apoyo');
    if (!box || !card || !window.Titi) return;
    var btn = $('.btn-support', card), meter = $('.kofi-meter', card), pctEl = $('#kofiPct'), moodEl = $('#kofiMood');
    var k = window.Titi.mount($('svg', box), { id: 'tk', reduce: reduce, bubble: $('.kofi-bubble', box), line: function (key) { return t('kofi.' + key); } });
    k.setPerched(true); k.setPaused(paused);
    onPause.push(function (v) { k.setPaused(v); });
    var LOW = 23, fuel = LOW, shownF = LOW, fRaf = 0, hovered = false, thanked = 0, leaveT = null;
    function mood() { moodEl.textContent = t(fuel >= 100 ? 'kofi.full' : 'kofi.low'); }
    function setFuel(v) {
      fuel = v; meter.style.setProperty('--f', v / 100); card.classList.toggle('is-fueled', v >= 100); mood();
      cancelAnimationFrame(fRaf);
      if (reduce || paused) { shownF = v; pctEl.textContent = v + '%'; return; }
      var from = shownF, t0 = performance.now();
      (function step(now) {
        var e = clamp((now - t0) / 900); e = 1 - Math.pow(1 - e, 3);
        shownF = Math.round(from + (v - from) * e); pctEl.textContent = shownF + '%';
        if (e < 1) fRaf = requestAnimationFrame(step);
      })(t0);
    }
    onLang.push(function () { k.hush(); mood(); });
    setFuel(LOW);
    if (fine && !reduce) addEventListener('pointermove', function (e) { k.look(e.clientX, e.clientY); }, { passive: true });
    new IntersectionObserver(function (es, ob) {
      if (!es[0].isIntersecting) return;
      ob.disconnect();
      setTimeout(function () { k.play('wave', 'hi'); }, 350);
    }, { threshold: 0.55 }).observe(card);
    function near() {
      clearTimeout(leaveT);
      if (fuel >= 100) return;
      setFuel(100);
      if (!hovered) { hovered = true; if (!k.play('surprise', 'yum')) k.smile('sonrisa'); }
      else k.smile('sonrisa', 2200);
    }
    function away() {
      clearTimeout(leaveT);
      // Después de invitarlo se queda a full un rato; si no, vuelve a tener sueño.
      leaveT = setTimeout(function () { setFuel(LOW); }, Math.max(900, 4000 - (performance.now() - thanked)));
    }
    btn.addEventListener('pointerenter', near); btn.addEventListener('focus', near);
    btn.addEventListener('pointerleave', away); btn.addEventListener('blur', away);
    btn.addEventListener('click', function () {
      thanked = performance.now(); setFuel(100);
      if (!k.play('party', 'thanks')) k.smile('feliz', 2400);
      away();
    });
    // Tocarlo a él también tiene respuesta.
    var KC = ['tickle', 'idea', 'surprise'], ki = 0;
    box.addEventListener('click', function () { if (!k.busy() && !k.play(KC[ki++ % KC.length])) k.smile(); });
  })();

  /* =========================
     IDIOMA
     ========================= */
  function applyLang(l, save) {
    if (!T[l]) return;
    lang = l;
    root.lang = l;
    $$('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n')); if (v === undefined) return;
      if (el.hasAttribute('data-i18n-html')) el.innerHTML = v; else el.textContent = v;
    });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $$('[data-i18n-alt]').forEach(function (el) { el.setAttribute('alt', t(el.getAttribute('data-i18n-alt'))); });
    $$('[data-i18n-href]').forEach(function (el) { el.setAttribute('href', t(el.getAttribute('data-i18n-href'))); });
    $$('[data-i18n-content]').forEach(function (el) { el.setAttribute('content', t(el.getAttribute('data-i18n-content'))); });
    $$('.lang-option').forEach(function (o) { var on = o.getAttribute('data-lang') === l; o.classList.toggle('active', on); o.setAttribute('aria-pressed', String(on)); });
    // Lo que se arma con JS.
    buildWords(); var keep = shown; shown = -1; showWord(keep < 0 ? active : keep); viz.lang();
    buildManifesto(); onScroll();
    pauseTxt.textContent = t(paused ? 'pause.play' : 'pause.stop');
    navToggle.setAttribute('aria-label', t(navLinks.classList.contains('active') ? 'nav.menuClose' : 'nav.menu'));
    $('#xNomiGain').textContent = t('nomi.gain').replace('{n}', money(38000));
    $$('[data-amt]').forEach(function (b) { b.textContent = money(+b.dataset.amt); });
    if (!scrambling) scrEl.textContent = t('next.name');
    setCode();
    copyTxt.textContent = t(copyBtn.classList.contains('ok') ? 'cta.copied' : 'cta.copy');
    acts.forEach(function (a, k) { paint(k, curP[k], true); });
    onLang.forEach(function (f) { f(save); });
    if (save) { try { localStorage.setItem('dimonkey-lang', l); } catch (e) { /* ignorar */ } }
  }
  // Cada botón elige su idioma; tocar el resto de la píldora alterna, como antes.
  var langToggle = $('#langToggle');
  langToggle.addEventListener('click', function (e) {
    var o = e.target.closest('.lang-option'), l = o ? o.getAttribute('data-lang') : (lang === 'en' ? 'es' : 'en');
    if (l !== lang) applyLang(l, true);
  });

  /* =========================
     UN SOLO BUCLE
     ========================= */
  function onScroll() {
    var vh = innerHeight;
    if (pinned) {
      var g = theaterGeom(), raw = clamp((scrollY - g.top) / g.len) * acts.length;
      var i = Math.min(acts.length - 1, Math.floor(raw)), local = clamp(raw - i);
      // El primero se arma cuando el escenario ya se ve, no antes.
      if (scrollY < g.top - vh * 0.45) setAct(-1);
      else { setAct(i); paint(i, clamp(local * 1.35)); }
      rail.forEach(function (b, k) { $('b', b).style.setProperty('--f', k < i ? 1 : k === i ? local.toFixed(3) : 0); });
    }
    if (!reduce && mw.length) {
      var r = mani.getBoundingClientRect();
      var p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.35));
      var n = Math.round(p * mw.length);
      if (n !== maniLit) { maniLit = n; mw.forEach(function (w, k) { w.classList.toggle('lit', k < n); }); }
    }
  }
  var ticking = false;
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
  var rsT = null;
  addEventListener('resize', function () { clearTimeout(rsT); rsT = setTimeout(function () { sizeGrid(); setMode(); onScroll(); if (paused) drawGrid(0); }, 120); });

  /* Corre solo mientras hay algo que mover a la vista (cielo del hero, cinta, monolitos armándose, pie);
     si no, se duerme y lo despiertan los observadores, la pausa o un producto que aparece. */
  var running = false;
  function wake() { if (!running) { running = true; lastY = scrollY; requestAnimationFrame(frame); } }
  function frame(tm) {
    running = false;
    var more = false;
    var dy = scrollY - lastY; lastY = scrollY; vel += (Math.abs(dy) - vel) * 0.1;
    mxs += (mx - mxs) * 0.05;
    if (!paused) {
      if (heroVisible) {
        more = true;
        drawGrid(tm);
        if (!orbitHover && tm - lastCycle > CYCLE) { lastCycle = tm; goTo(nextProduct()); }
        if (viz.tick) viz.tick(tm);
      }
      if (bandVisible) {
        more = true;
        var third = band.scrollWidth / 3;
        bandX -= 0.6 + Math.min(vel, 40) * 0.12; if (-bandX >= third) bandX += third;
        band.style.transform = 'translate3d(' + bandX.toFixed(1) + 'px,0,0)';
      }
      // Sin escenario fijo: cada monolito se arma solo al aparecer.
      if (!pinned) acts.forEach(function (a, k) { if (autoStart[k] != null) { var f = (tm - autoStart[k]) / 3600; paint(k, clamp(f)); if (f < 1) more = true; } });
      if (footVisible) {
        more = true;
        GL.forEach(function (g, i) {
          var target;
          if (gHover != null) { var r = g.o.getBoundingClientRect(); target = clamp(1 - Math.abs(gHover - (r.left + r.width / 2)) / (innerWidth * 0.16)); }
          else { var ph = (tm * 0.00035) % 1.6 - 0.3; target = clamp(1 - Math.abs(ph - i / 7) * 3.2) * 0.85; }
          g.k += (target - g.k) * 0.12;
          g.o.style.setProperty('--k', g.k.toFixed(3)); g.f.style.setProperty('--k', g.k.toFixed(3));
        });
      }
    } else if (!pinned) {
      acts.forEach(function (a, k) { if (autoStart[k] != null) paint(k, 1); });
    }
    if (more) { running = true; requestAnimationFrame(frame); }
  }

  // En pausa: todo queda en su estado final y quieto.
  onPause.push(function (v) {
    if (v) { drawGrid(0); giantStill(0.5); band.style.transform = 'translate3d(0,0,0)'; }
    else wake();
  });

  // Arranque
  try { var saved = localStorage.getItem('dimonkey-lang'); if (saved && T[saved]) lang = saved; } catch (e) { /* ignorar */ }
  sizeGrid(); setMode();
  applyLang(lang, false);
  viz.go(active, -1);
  setPaused(paused, false);
  onScroll();
  wake();
})();
