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

connectDB();

app.use('/', router);
const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});