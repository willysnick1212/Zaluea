const { loadScript } = require('./helpers/loadScript');

function setupDom() {
    document.head.innerHTML = '<link rel="shortcut icon" href="/images/logo.png">';
    document.body.innerHTML = `
        <div id="settings"></div>
        <div id="updates"></div>
    `;
    document.title = 'Zaluea';
}

describe('site.js', () => {
    beforeEach(() => {
        localStorage.clear();
        setupDom();
    });

    describe('startup title restore', () => {
        it('applies a stored custom title', () => {
            localStorage.setItem('title', 'My Homework');
            loadScript('site.js');

            expect(document.title).toBe('My Homework');
        });

        it('throws when no title has been stored yet', () => {
            expect(() => loadScript('site.js')).toThrow(TypeError);
        });
    });

    describe('panel toggles', () => {
        beforeEach(() => {
            localStorage.setItem('title', 'Zaluea');
            loadScript('site.js');
        });

        it.each([
            ['settings', 'settings'],
            ['updates', 'updates']
        ])('%s() toggles the #%s panel between hidden and visible', (fn, id) => {
            const panel = document.getElementById(id);

            window[fn]();
            expect(panel.style.display).toBe('initial');

            window[fn]();
            expect(panel.style.display).toBe('none');

            window[fn]();
            expect(panel.style.display).toBe('initial');
        });
    });

    describe('titleSet', () => {
        beforeEach(() => {
            localStorage.setItem('title', 'Zaluea');
            loadScript('site.js');
        });

        it('stores and applies a custom title', () => {
            window.titleSet('Google Docs');

            expect(document.title).toBe('Google Docs');
            expect(localStorage.getItem('title')).toBe('Google Docs');
        });

        it('clears the stored title and restores the default for an empty value', () => {
            window.titleSet('Google Docs');
            window.titleSet('');

            expect(document.title).toBe('Zaluea');
            expect(localStorage.getItem('title')).toBeNull();
        });
    });

    describe('icoSet', () => {
        beforeEach(() => {
            localStorage.setItem('title', 'Zaluea');
            loadScript('site.js');
            window.text = 'non-empty';
        });

        afterEach(() => {
            delete window.text;
        });

        it('points the shortcut icon at the given url', () => {
            window.icoSet('https://example.com/favicon.ico');

            expect(document.querySelector("link[rel='shortcut icon']").getAttribute('href'))
                .toBe('https://example.com/favicon.ico');
        });

        it('leaves the icon untouched when the global text is empty', () => {
            window.text = '';

            window.icoSet('https://example.com/favicon.ico');

            expect(document.querySelector("link[rel='shortcut icon']").getAttribute('href'))
                .toBe('/images/logo.png');
        });
    });

    describe('reset', () => {
        beforeEach(() => {
            localStorage.setItem('title', 'Zaluea');
            loadScript('site.js');
        });

        it('drops the stored title', () => {
            window.reset();

            expect(localStorage.getItem('title')).toBeNull();
        });
    });
});
