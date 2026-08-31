import dns from 'dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

import connectDB from './database/connection.js';
import router from './router/routes.js';

dotenv.config();

const app = express();

app.use(cors());

app.use(express.json());

app.use('/', router);


// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 8000;

const startServer = async () => {

    try {

        await connectDB();

        app.listen(PORT, '0.0.0.0', () => {

            console.log(
                `Server is running on port ${PORT}`
            );

        });

    } catch (error) {

        console.error(
            'Server startup failed:',
            error
        );

        process.exit(1);

    }

};

startServer();