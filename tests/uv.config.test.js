const { loadScript } = require('./helpers/loadScript');

describe('uv/uv.config.js', () => {
    let encode;
    let decode;

    beforeEach(() => {
        encode = jest.fn(url => `xor(${url})`);
        decode = jest.fn(url => `unxor(${url})`);
        window.Ultraviolet = { codec: { xor: { encode, decode } } };
        window.self = window;
        loadScript('uv/uv.config.js');
    });

    it('serves the proxy under /service/ and the bare server under /bare/', () => {
        expect(window.__uv$config.prefix).toBe('/service/');
        expect(window.__uv$config.bare).toBe('/bare/');
    });

    it('points every asset path at a file that exists in the uv directory', () => {
        const { handler, bundle, config, sw } = window.__uv$config;
        const fs = require('fs');
        const path = require('path');
        const { SITE_DIR } = require('./helpers/loadScript');

        [handler, bundle, config, sw].forEach(assetPath => {
            expect(assetPath).toMatch(/^\/uv\/.+\.js$/);
            expect(fs.existsSync(path.join(SITE_DIR, assetPath))).toBe(true);
        });
    });

    it('uses the xor codec for url encoding and decoding', () => {
        expect(window.__uv$config.encodeUrl('https://example.com')).toBe('xor(https://example.com)');
        expect(window.__uv$config.decodeUrl('xor')).toBe('unxor(xor)');
        expect(encode).toHaveBeenCalledTimes(1);
        expect(decode).toHaveBeenCalledTimes(1);
    });
});
