const { loadScript } = require('./helpers/loadScript');

function stubLocation() {
    const location = { href: 'http://localhost/' };
    delete window.location;
    window.location = location;
    return location;
}

async function submitForm(value) {
    document.querySelector('input').value = value;
    document.querySelector('form').dispatchEvent(
        new window.Event('submit', { bubbles: true, cancelable: true })
    );
    // let the service worker registration promise settle
    await Promise.resolve();
    await Promise.resolve();
}

describe('index.js', () => {
    let location;
    let register;

    beforeEach(() => {
        document.body.innerHTML = '<form><input type="text"></form>';
        location = stubLocation();
        register = jest.fn().mockResolvedValue(undefined);
        window.navigator.serviceWorker = { register };
        window.__uv$config = {
            prefix: '/service/',
            encodeUrl: url => `encoded(${url})`
        };
        loadScript('index.js');
    });

    it('registers the service worker scoped to the proxy prefix', async () => {
        await submitForm('example.com');

        expect(register).toHaveBeenCalledWith('./sw.js', { scope: '/service/' });
    });

    it('does not navigate away before the service worker is registered', () => {
        let resolveRegistration;
        register.mockReturnValue(new Promise(resolve => { resolveRegistration = resolve; }));

        document.querySelector('input').value = 'example.com';
        document.querySelector('form').dispatchEvent(
            new window.Event('submit', { bubbles: true, cancelable: true })
        );

        expect(location.href).toBe('http://localhost/');
        resolveRegistration();
    });

    it.each([
        ['https://example.com', '/service/encoded(https://example.com)'],
        ['http://example.com/path', '/service/encoded(http://example.com/path)']
    ])('proxies %s as-is', async (input, expected) => {
        await submitForm(input);

        expect(location.href).toBe(expected);
    });

    it.each([
        ['example.com'],
        ['sub.example.com/path']
    ])('prefixes the scheme-less host %s with http://', async input => {
        await submitForm(input);

        expect(location.href).toBe(`/service/encoded(http://${input})`);
    });

    it.each([
        ['flappy bird'],
        ['what is 2+2'],
        ['free online games']
    ])('searches Google for the non-url query %j', async input => {
        await submitForm(input);

        expect(location.href).toBe(
            `/service/encoded(https://www.google.com/search?q=${input.trim()})`
        );
    });

    it('trims surrounding whitespace from the input', async () => {
        await submitForm('   example.com   ');

        expect(location.href).toBe('/service/encoded(http://example.com)');
    });

    it('suppresses the default form submission', () => {
        document.querySelector('input').value = 'example.com';
        const event = new window.Event('submit', { bubbles: true, cancelable: true });
        document.querySelector('form').dispatchEvent(event);

        expect(event.defaultPrevented).toBe(true);
    });

    describe('quickLink', () => {
        it('navigates to an already encoded url under the proxy prefix', () => {
            window.quickLink('encoded-url');

            expect(location.href).toBe('/service/encoded-url');
        });
    });
});
