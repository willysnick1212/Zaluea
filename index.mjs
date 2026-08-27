import Server from 'bare-server-node';
import http from 'http';
import nodeStatic from 'node-static';


const bare =  new Server('/bare/', true);
const serve = new nodeStatic.Server('Site/');
const server = http.createServer();

function sendError(response, status, message) {
    if (response.headersSent) {
        response.destroy();
        return;
    }

    response.writeHead(status, { 'content-type': 'text/plain' });
    response.end(message);
}

server.on('request', (request, response) => {
    try {
        if (bare.route_request(request, response)) return true;

        serve.serve(request, response).on('error', error => {
            const status = error && error.status ? error.status : 500;
            if (status >= 500) console.error(`Error serving ${request.url}:`, error);
            sendError(response, status, error && error.message ? error.message : 'Internal Server Error');
        });
    } catch (error) {
        console.error(`Error handling ${request.url}:`, error);
        sendError(response, 500, 'Internal Server Error');
    }
});

server.on('upgrade', (req, socket, head) => {
	socket.on('error', error => {
		console.error(`Socket error on ${req.url}:`, error);
		socket.destroy();
	});

	try {
		if(bare.route_upgrade(req, socket, head))return;
	} catch (error) {
		console.error(`Error upgrading ${req.url}:`, error);
	}

	socket.end();
});

server.on('clientError', (error, socket) => {
    console.error('Client error:', error);
    if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
    else socket.destroy();
});

server.on('error', error => {
    console.error('Server error:', error);
    process.exit(1);
});

process.on('unhandledRejection', error => {
    console.error('Unhandled rejection:', error);
});

const port = process.env.PORT || 8080;

server.listen(port, () => {
    console.log(`Listening on port ${port}`);
});
