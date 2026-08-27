const { loadScript } = require('./helpers/loadScript');

describe('updates.js', () => {
    beforeEach(() => {
        document.body.innerHTML = '<div id="updatespage"></div>';
        loadScript('updates.js');
    });

    it('renders one entry per update message', () => {
        const page = document.getElementById('updatespage');
        expect(page.children).toHaveLength(window.updates.length);
    });

    it('wraps each message in a .updatespage element containing a <message>', () => {
        const entry = document.getElementById('updatespage').children[0];
        expect(entry.tagName).toBe('UPDATESPAGE');
        expect(entry.className).toBe('updatespage');
        expect(entry.children[0].tagName).toBe('MESSAGE');
        expect(entry.children[0].textContent).toBe(window.updates[0].message);
    });

    it('exposes the update list on the global scope', () => {
        expect(Array.isArray(window.updates)).toBe(true);
        window.updates.forEach(update => {
            expect(typeof update.message).toBe('string');
            expect(update.message).not.toBe('');
        });
    });
});
