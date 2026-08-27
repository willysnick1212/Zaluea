importScripts('./uv/uv.sw.js');

const sw = new UVServiceWorker();

self.addEventListener('fetch', event =>
    event.respondWith(
        (async () => {
            try {
                return await sw.fetch(event);
            } catch (error) {
                console.error(`Failed to proxy ${event.request.url}:`, error);
                return new Response(`Proxy error: ${error && error.message ? error.message : error}`, {
                    status: 502,
                    headers: { 'content-type': 'text/plain' }
                });
            }
        })()
    )
);
