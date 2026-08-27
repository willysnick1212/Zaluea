const { loadScript } = require('./helpers/loadScript');

describe('sw.js', () => {
    let fetchHandler;
    let importScripts;
    let listeners;

    beforeEach(() => {
        fetchHandler = jest.fn(event => `response for ${event.request.url}`);
        importScripts = jest.fn();
        listeners = {};

        window.self = window;
        window.importScripts = importScripts;
        window.UVServiceWorker = jest.fn(function UVServiceWorker() {
            this.fetch = fetchHandler;
        });
        window.addEventListener = jest.fn((type, listener) => {
            listeners[type] = listener;
        });

        loadScript('sw.js');
    });

    it('imports the Ultraviolet service worker bundle', () => {
        expect(importScripts).toHaveBeenCalledWith('./uv/uv.sw.js');
    });

    it('creates a single Ultraviolet service worker', () => {
        expect(window.UVServiceWorker).toHaveBeenCalledTimes(1);
    });

    it('answers fetch events with the Ultraviolet response', () => {
        expect(typeof listeners.fetch).toBe('function');

        const respondWith = jest.fn();
        const event = { request: { url: 'https://example.com' }, respondWith };
        listeners.fetch(event);

        expect(fetchHandler).toHaveBeenCalledWith(event);
        expect(respondWith).toHaveBeenCalledWith('response for https://example.com');
    });
});
