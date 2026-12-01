const urlInput = document.getElementById('url-input');
const btnGo = document.getElementById('btn-go');
const btnHome = document.getElementById('btn-home');
const dashboard = document.getElementById('dashboard');
const webFrame = document.getElementById('web-frame');
const cards = document.querySelectorAll('.card');

function showDashboard() {
    urlInput.value = 'furia://dashboard';
    webFrame.classList.remove('active');
    webFrame.src = 'about:blank';
    dashboard.classList.add('active');
}

function navigateTo(rawUrl, forceExternal = false) {
    let target = rawUrl.trim();

    if (!target || target === 'furia://dashboard') {
        showDashboard();
        return;
    }

    // Adiciona https:// ou transforma em busca no Bing (aceita iframe)
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
        if (target.includes('.') && !target.includes(' ')) {
            target = 'https://' + target;
        } else {
            target = `https://www.bing.com/search?q=${encodeURIComponent(target)}`;
        }
    }

    if (forceExternal) {
        window.open(target, '_blank');
        return;
    }

    urlInput.value = target;
    dashboard.classList.remove('active');
    webFrame.classList.add('active');
    webFrame.src = target;
}

btnGo.addEventListener('click', () => navigateTo(urlInput.value));

urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        navigateTo(urlInput.value);
    }
});

btnHome.addEventListener('click', showDashboard);

cards.forEach(card => {
    card.addEventListener('click', () => {
        const url = card.getAttribute('data-url');
        const external = card.getAttribute('data-external') === 'true';
        navigateTo(url, external);
    });
});
