const urlInput = document.getElementById('url-input');
const btnGo = document.getElementById('btn-go');
const btnHome = document.getElementById('btn-home');
const btnBack = document.getElementById('btn-back');
const btnForward = document.getElementById('btn-forward');
const dashboard = document.getElementById('dashboard');
const webFrame = document.getElementById('web-frame');
const cards = document.querySelectorAll('.card');

const searchEngine = document.getElementById('search-engine');
const dashboardSearch = document.getElementById('dashboard-search');
const btnDashboardSearch = document.getElementById('btn-dashboard-search');

// Histórico de navegação interno
let historyStack = ['furia://dashboard'];
let historyIndex = 0;

function updateNavButtons() {
    btnBack.disabled = historyIndex <= 0;
    btnForward.disabled = historyIndex >= historyStack.length - 1;
}

function buildSearchUrl(query) {
    const engine = searchEngine.value;
    const encoded = encodeURIComponent(query);

    if (engine === 'wikipedia') {
        return { url: `https://pt.wikipedia.org/w/index.php?search=${encoded}`, external: false };
    }
    if (engine === 'google') {
        // Google bloqueia iframe na web, então abre em nova aba externa
        return { url: `https://www.google.com/search?q=${encoded}`, external: true };
    }
    // Padrão: Bing (funciona dentro da tela)
    return { url: `https://www.bing.com/search?q=${encoded}`, external: false };
}

function renderState(targetUrl) {
    if (targetUrl === 'furia://dashboard') {
        urlInput.value = 'furia://dashboard';
        dashboardSearch.value = '';
        webFrame.classList.remove('active');
        webFrame.src = 'about:blank';
        dashboard.classList.add('active');
    } else {
        urlInput.value = targetUrl;
        dashboard.classList.remove('active');
        webFrame.classList.add('active');
        webFrame.src = targetUrl;
    }
    updateNavButtons();
}

function navigateTo(rawInput, forceExternal = false) {
    let input = rawInput.trim();

    if (!input || input === 'furia://dashboard') {
        if (historyStack[historyIndex] !== 'furia://dashboard') {
            historyStack = historyStack.slice(0, historyIndex + 1);
            historyStack.push('furia://dashboard');
            historyIndex++;
        }
        renderState('furia://dashboard');
        return;
    }

    let finalUrl = input;
    let openExternal = forceExternal;

    if (!input.startsWith('http://') && !input.startsWith('https://')) {
        if (input.includes('.') && !input.includes(' ')) {
            finalUrl = 'https://' + input;
        } else {
            const searchObj = buildSearchUrl(input);
            finalUrl = searchObj.url;
            openExternal = openExternal || searchObj.external;
        }
    }

    if (openExternal) {
        window.open(finalUrl, '_blank');
        return;
    }

    historyStack = historyStack.slice(0, historyIndex + 1);
    historyStack.push(finalUrl);
    historyIndex++;

    renderState(finalUrl);
}

// Eventos da barra superior
btnGo.addEventListener('click', () => navigateTo(urlInput.value));
urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') navigateTo(urlInput.value);
});

btnHome.addEventListener('click', () => navigateTo('furia://dashboard'));

btnBack.addEventListener('click', () => {
    if (historyIndex > 0) {
        historyIndex--;
        renderState(historyStack[historyIndex]);
    }
});

btnForward.addEventListener('click', () => {
    if (historyIndex < historyStack.length - 1) {
        historyIndex++;
        renderState(historyStack[historyIndex]);
    }
});

// Eventos da barra de pesquisa central
btnDashboardSearch.addEventListener('click', () => navigateTo(dashboardSearch.value));
dashboardSearch.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') navigateTo(dashboardSearch.value);
});

// Atalhos do Dashboard
cards.forEach(card => {
    card.addEventListener('click', () => {
        const url = card.getAttribute('data-url');
        const external = card.getAttribute('data-external') === 'true';
        navigateTo(url, external);
    });
});

updateNavButtons();
