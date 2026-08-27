const form = document.querySelector('form');
const input = document.querySelector('input');

if (form && input) {
    form.addEventListener('submit', async event => {
        event.preventDefault();

        if (!('serviceWorker' in window.navigator)) {
            reportError('Service workers are not supported by this browser.');
            return;
        }

        try {
            await window.navigator.serviceWorker.register('./sw.js', {
                scope: __uv$config.prefix
            });
        } catch (error) {
            console.error('Failed to register the service worker:', error);
            reportError('Failed to start the proxy. Please reload the page and try again.');
            return;
        }

        let url = input.value.trim();
        if (!isUrl(url)) url = 'https://www.google.com/search?q=' + url;
        else if (!(url.startsWith('https://') || url.startsWith('http://'))) url = 'http://' + url;


        window.location.href = __uv$config.prefix + __uv$config.encodeUrl(url);
    });
}

function reportError(message) {
    window.alert(message);
}

function isUrl(val = ''){
    if (/^http(s?):\/\//.test(val) || val.includes('.') && val.substr(0, 1) !== ' ') return true;
    return false;
};

function quickLink(url1) {
    window.location.href = __uv$config.prefix + url1;
}
