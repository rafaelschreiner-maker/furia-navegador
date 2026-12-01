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
        return `https://pt.wikipedia.org/w/index.php?search=${encoded}`;
    }
    if (engine === 'mojeek') {
        return `https://www.mojeek.com/search?q=${encoded}`;
    }
    // Padrão: Bing (abre direto na tela)
    return `https://www.bing.com/search?q=${encoded}`;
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

function navigateTo(rawInput) {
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

    if (!input.startsWith('http://') && !input.startsWith('https://')) {
        if (input.includes('.') && !input.includes(' ')) {
            finalUrl = 'https://' + input;
        } else {
            finalUrl = buildSearchUrl(input);
        }
    }

    // Sempre carrega dentro do FURIA, sem abrir abas externas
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

// Atalhos do Dashboard (todos abrem direto na tela)
cards.forEach(card => {
    card.addEventListener('click', () => {
        const url = card.getAttribute('data-url');
        navigateTo(url);
    });
});

updateNavButtons();
