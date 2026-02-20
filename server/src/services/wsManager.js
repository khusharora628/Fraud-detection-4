const WebSocket = require('ws');

let wss = null;

function initWebSocket(server) {
    wss = new WebSocket.Server({ server, path: '/ws/alerts' });

    wss.on('connection', (ws) => {
        console.log('WebSocket client connected');
        ws.send(JSON.stringify({ type: 'connected', message: 'Connected to alert stream' }));

        ws.on('close', () => {
            console.log('WebSocket client disconnected');
        });
    });

    return wss;
}

function broadcast(data) {
    if (!wss) return;
    const message = JSON.stringify(data);
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

module.exports = { initWebSocket, broadcast };
