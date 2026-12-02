require('dotenv').config();
const express = require('express');
const path = require('node:path');
const { Server } = require('socket.io');

const reviewRoutes = require('./routes/reviewRoutes');
const connectDatabase = require('./database/connection');

const app = express();

// Middleware
app.use(express.json());

// API routes
app.use('/api/reviews', reviewRoutes);

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Handle invalid routes
app.use(function (req, res) {
    res.status(404).json({
        message: 'Route not found.'
    });
});

// Global error handler
// Global error handler
app.use(function (error, req, res, next) {
    console.error(error);

    res.status(500).json({
        message: 'Internal server error.'
    });
});

// Connect to MongoDB
connectDatabase()
    .then(function () {
        console.log('Database connected successfully');

        // Start server
        const PORT = 3000;

        const server = app.listen(PORT, function () {
            console.log('Server running on port ' + PORT);
        });

        // Initialize Socket.IO
        const io = new Server(server);

        // Make Socket.IO available to controllers
        app.set('io', io);

        // Socket.IO events
        io.on('connection', function (socket) {
            console.log('User connected:', socket.id);

            socket.on('disconnect', function () {
                console.log('User disconnected:', socket.id);
            });
        });
    })
    .catch(function (error) {
        console.error('Database connection failed:', error.message);
    });
