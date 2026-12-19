const rutas = {
    '/': {
        template: '/templates/inicio.html',
        scripts: ['/static/scripts/pages/login.js']
    },
    '/login': {
        template: '/templates/login.html',
        style: '/static/styles/login.css',
        scripts: ['/static/scripts/pages/login.js']
    },
    '/registro': {
        template: '/templates/registro.html',
        style: '/static/styles/registro.css',
        scripts: [
            '/static/scripts/pages/registro.js'
        ]
    }
};

async function loadStyle(href) {
    let link = document.querySelector('#page-style');

    if (!href) {
        link?.remove();
        return;
    }

    if (!link) {
        link = document.createElement('link');
        link.id = 'page-style';
        link.rel = 'stylesheet';
        document.head.appendChild(link);
    }

    if (link.getAttribute('href') === href) return;

    await new Promise((resolve) => {
        link.onload = resolve;
        link.onerror = resolve;
        link.href = href;
    });
}

async function loadPage() {
    const app = document.querySelector('#app');
    const ruta = rutas[window.location.pathname];

    if (!ruta) {
        const res404 = await fetch('/templates/404.html');
        app.innerHTML = res404.ok
            ? await res404.text()
            : '<h1>404 - Página no encontrada</h1>';
        return;
    }

    const [res] = await Promise.all([
        fetch(ruta.template),
        loadStyle(ruta.style ?? null)
    ]);

    if (!res.ok) {
        app.innerHTML = '<h1>Error al cargar la vista</h1>';
        return;
    }

    app.innerHTML = await res.text();

    const listaScripts = ruta.scripts ?? [];
    for (const scriptUrl of listaScripts) {
        const modulo = await import(scriptUrl);
        if (typeof modulo.init === 'function') {
            modulo.init();
        }
    }
}

export function goTo(ruta) {
    if (window.location.pathname === ruta) return;
    history.pushState(null, '', ruta);
    loadPage();
}

document.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const enlace = e.target.closest('a[data-link]');
    if (!enlace) return;

    e.preventDefault();
    goTo(enlace.getAttribute('href'));
});

window.addEventListener('popstate', loadPage);
window.addEventListener('DOMContentLoaded', loadPage);
