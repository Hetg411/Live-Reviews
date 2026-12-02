
const http = require('node:http');
const path = require('node:path');
const { Server } = require('socket.io');

const app = require('./app');
const connectDatabase = require('./database/connection');

async function startServer() {
    // Load environment variables
    process.loadEnvFile(path.join(__dirname, '.env'));

    // Connect to MongoDB
    await connectDatabase();

    // Create HTTP server
    const server = http.createServer(app);

    // Initialize Socket.IO
    const io = new Server(server, {
        cors: {
            origin: /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
        }
    });

    // Make Socket.IO available to controllers
    app.set('io', io);

    // Start server
    const PORT = process.env.PORT || 3000;

    server.listen(PORT, function () {
        console.log('Server running on port ' + PORT);
    });
}

// Start server when this file runs directly
if (require.main === module) {
    startServer().catch(function (error) {
        console.error('Failed to start server:', error.message);
        process.exitCode = 1;
    });
}

module.exports = { startServer };
