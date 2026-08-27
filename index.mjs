import Server from 'bare-server-node';
import dns from 'dns';
import http from 'http';
import net from 'net';
import path from 'path';
import finalhandler from 'finalhandler';
import serveStatic from 'serve-static';


const bare =  new Server('/bare/', '');
const serve = serveStatic(path.join(process.cwd(), 'Site'), {
    dotfiles: 'deny',
    redirect: true,
    index: ['index.html'],
    setHeaders: (response) => {
        response.setHeader('X-Content-Type-Options', 'nosniff');
        response.setHeader('Referrer-Policy', 'no-referrer');
    }
});
const server = http.createServer();

function parseIPv4(address) {
    const parts = address.split('.');
    if (parts.length !== 4) return null;

    const octets = parts.map((part) => Number(part));
    if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
        return null;
    }

    return octets.reduce((value, octet) => value * 256 + octet, 0);
}

function parseIPv6(address) {
    let value = address.toLowerCase();
    if (value.includes('.')) {
        const separator = value.lastIndexOf(':');
        const ipv4 = parseIPv4(value.slice(separator + 1));
        if (separator < 0 || ipv4 === null) return null;
        value = `${value.slice(0, separator)}:${Math.floor(ipv4 / 65536).toString(16)}:${(ipv4 % 65536).toString(16)}`;
    }

    const halves = value.split('::');
    if (halves.length > 2) return null;
    const left = halves[0] ? halves[0].split(':') : [];
    const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
    if (halves.length === 1 && left.length !== 8) return null;
    if (halves.length === 2 && left.length + right.length >= 8) return null;

    const groups = [
        ...left.map((group) => parseInt(group, 16)),
        ...(halves.length === 2 ? Array(8 - left.length - right.length).fill(0) : []),
        ...right.map((group) => parseInt(group, 16))
    ];
    if (groups.length !== 8 || groups.some((group) => !Number.isInteger(group) || group < 0 || group > 65535)) {
        return null;
    }

    return groups;
}

// Loopback, private, link-local, and reserved ranges.
const blockedIPv4Ranges = [
    [0x00000000, 0x00ffffff],
    [0x0a000000, 0x0affffff],
    [0x64400000, 0x647fffff],
    [0x7f000000, 0x7fffffff],
    [0xa9fe0000, 0xa9feffff],
    [0xac100000, 0xac1fffff],
    [0xc0000000, 0xc00000ff],
    [0xc0000200, 0xc00002ff],
    [0xc0a80000, 0xc0a8ffff],
    [0xc6120000, 0xc613ffff],
    [0xe0000000, 0xefffffff],
    [0xf0000000, 0xffffffff],
    [0xffffffff, 0xffffffff]
];

function isBlockedIPv4(address) {
    const value = typeof address === 'number' ? address : parseIPv4(address);
    return value !== null && blockedIPv4Ranges.some(([start, end]) => value >= start && value <= end);
}

function isBlockedIPv6(address) {
    const groups = parseIPv6(address);
    if (!groups) return false;
    if (groups.every((group) => group === 0) ||
        (groups.slice(0, 7).every((group) => group === 0) && groups[7] === 1) ||
        (groups[0] & 0xfe00) === 0xfc00 ||
        (groups[0] & 0xffc0) === 0xfe80) {
        return true;
    }

    if (groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff) {
        const ipv4 = groups[6] * 65536 + groups[7];
        return isBlockedIPv4(ipv4);
    }

    return false;
}

function isBlockedAddress(address) {
    return net.isIP(address) === 4 ? isBlockedIPv4(address) : isBlockedIPv6(address);
}

async function isBlockedBareTarget(request) {
    if (process.env.ALLOW_PRIVATE_PROXY_TARGETS === 'true' || !request.url.startsWith('/bare/')) {
        return false;
    }

    const header = request.headers['x-bare-host'];
    if (!header) return false;
    const host = Array.isArray(header) ? header[0] : header;
    if (net.isIP(host)) return isBlockedAddress(host);

    try {
        const addresses = await dns.promises.lookup(host, { all: true });
        return addresses.length === 0 || addresses.some(({ address }) => isBlockedAddress(address));
    } catch {
        return true;
    }
}

function sendInternalError(response) {
    if (response.headersSent) {
        response.end();
        return;
    }
    response.writeHead(500, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ code: 'INTERNAL_SERVER_ERROR' }));
}

server.on('request', async (request, response) => {
    try {
        if (await isBlockedBareTarget(request)) {
            response.writeHead(403, { 'content-type': 'application/json' });
            response.end(JSON.stringify({ code: 'FORBIDDEN_TARGET' }));
            return;
        }
        if (bare.route_request(request, response)) return true;
        serve(request, response, finalhandler(request, response));
    } catch {
        sendInternalError(response);
    }
});

server.on('upgrade', async (req, socket, head) => {
    try {
        if (await isBlockedBareTarget(req)) {
            socket.destroy();
            return;
        }
        if (bare.route_upgrade(req, socket, head)) return;
        socket.end();
    } catch {
        socket.destroy();
    }
});

server.listen(process.env.PORT || 8080);