/**
 * Local Sync Server for Cross-Browser Data Synchronization
 * 
 * This server enables real-time data synchronization between:
 * - Different browsers (Chrome, Firefox, Edge, etc.)
 * - Different browser profiles/accounts
 * - Different ports (localhost:5173, localhost:5174, etc.)
 * 
 * Run with: node sync-server.js
 */

import { createServer } from 'http';
import { WebSocketServer } from 'ws';

const PORT = 3456;
const clients = new Map();

// Shared state storage
let sharedState = {};

// Create HTTP server for health checks and CORS
const httpServer = createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.url === '/ping') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            status: 'ok',
            clients: clients.size,
            timestamp: new Date().toISOString()
        }));
        return;
    }

    if (req.url === '/state') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(sharedState));
        return;
    }

    res.writeHead(404);
    res.end('Not Found');
});

// Create WebSocket server
const wss = new WebSocketServer({ server: httpServer, path: '/sync' });

wss.on('connection', (ws, req) => {
    const clientId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const clientInfo = {
        id: clientId,
        ws,
        connectedAt: new Date(),
        port: null,
        instanceId: null
    };

    clients.set(clientId, clientInfo);
    console.log(`[Sync Server] Client connected: ${clientId} (Total: ${clients.size})`);

    // Send current state to new client
    ws.send(JSON.stringify({
        type: 'full_state',
        value: sharedState,
        sender: 'server'
    }));

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message.toString());

            switch (data.type) {
                case 'register':
                    clientInfo.port = data.port;
                    clientInfo.instanceId = data.instanceId;
                    console.log(`[Sync Server] Client registered: ${clientId} (Port: ${data.port})`);
                    break;

                case 'update':
                    // Store in shared state
                    if (data.key && data.key !== '_clear') {
                        sharedState[data.key] = data.value;
                    } else if (data.key === '_clear') {
                        sharedState = {};
                    }

                    // Broadcast to all other clients
                    broadcastToOthers(clientId, data);
                    console.log(`[Sync Server] Update from ${clientId}: ${data.key}`);
                    break;

                case 'request_sync':
                    // Send current state to requesting client
                    ws.send(JSON.stringify({
                        type: 'full_state',
                        value: sharedState,
                        sender: 'server'
                    }));
                    break;

                default:
                    console.log(`[Sync Server] Unknown message type: ${data.type}`);
            }
        } catch (e) {
            console.error('[Sync Server] Message parse error:', e);
        }
    });

    ws.on('close', () => {
        clients.delete(clientId);
        console.log(`[Sync Server] Client disconnected: ${clientId} (Total: ${clients.size})`);
    });

    ws.on('error', (error) => {
        console.error(`[Sync Server] Client error (${clientId}):`, error);
        clients.delete(clientId);
    });
});

// Broadcast message to all clients except sender
function broadcastToOthers(senderId, message) {
    clients.forEach((client, id) => {
        if (id !== senderId && client.ws.readyState === 1) {
            try {
                client.ws.send(JSON.stringify(message));
            } catch (e) {
                console.error(`[Sync Server] Broadcast error to ${id}:`, e);
            }
        }
    });
}

// Start server
httpServer.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════════════════════╗');
    console.log('║            🏉 Rugby Tournament Sync Server 🏉                ║');
    console.log('╠══════════════════════════════════════════════════════════════╣');
    console.log(`║  HTTP Server: http://localhost:${PORT}                         ║`);
    console.log(`║  WebSocket:   ws://localhost:${PORT}/sync                       ║`);
    console.log('║                                                              ║');
    console.log('║  This server enables real-time sync between:                 ║');
    console.log('║  ✓ Different browsers (Chrome, Firefox, Edge)                ║');
    console.log('║  ✓ Different browser profiles/accounts                       ║');
    console.log('║  ✓ Different ports (5173, 5174, etc.)                        ║');
    console.log('║                                                              ║');
    console.log('║  Keep this terminal open for cross-browser sync!             ║');
    console.log('╚══════════════════════════════════════════════════════════════╝');
    console.log('');
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n[Sync Server] Shutting down...');
    wss.close();
    httpServer.close();
    process.exit(0);
});
