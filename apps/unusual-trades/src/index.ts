import cluster from 'cluster';
import { Worker, Queue } from 'bullmq';
import WebSocket from 'ws';
import IORedis from 'ioredis';
import { Pool } from 'pg';
import { DxFeedData } from './types/data';
import { config } from '@optionswatch/shared';

const envConfig = config();
const connection = new IORedis(envConfig.redisUrl, { maxRetriesPerRequest: null });
const pool = new Pool({ connectionString: envConfig.databaseUrl });

let ws: WebSocket;

function connectWebSocket(queue: Queue) {
    ws = new WebSocket(envConfig.dxFeedUnusualTradesUrl || '');

    ws.on('open', () => {
        console.log('Connection established');
        const message = JSON.stringify({
            filters: ['dxOutliers'],
            script: 'out = mergedOption.price * mergedOption.size > 100000',
            symbols: ['*']
        });
        ws.send(message);
    });

    ws.on('message', (data: string) => {
        const unusualTrade: DxFeedData = JSON.parse(data);
        // console.log('Received message:', unusualTrade);
        queue.add('process_trade', unusualTrade);
    });

    ws.on('ping', () => console.log('INFO: Connection is active'));

    ws.on('error', (error: Error) => {
        console.error('WebSocket error:', error.message);
        reconnectWebSocket(queue);
    });

    ws.on('close', () => {
        console.log('WebSocket connection closed');
        reconnectWebSocket(queue);
    });
}

function reconnectWebSocket(queue: Queue) {
    console.log('Reconnecting WebSocket...');
    setTimeout(() => {
        connectWebSocket(queue);
    }, 5000); // Reconnect after 5 seconds
}

if (cluster.isPrimary) {
    console.log(`Master ${process.pid} is running`);

    const queue = new Queue<DxFeedData>('unusual_trades', {
        connection,
        defaultJobOptions: {
            attempts: 1,
            delay: 500,
            removeOnComplete: { count: 0 }
        }
    });

    for (let i = 0; i < parseInt(envConfig.numWorkers || '4'); i++) {
        cluster.fork();
    }

    cluster.on('exit', (worker) => {
        console.log(`Worker ${worker.process.pid} died`);
    });

    connectWebSocket(queue);
} else {
    console.log(`Worker ${process.pid} started`);

    new Worker(
        'unusual_trades',
        async (job) => {
            console.log(`Worker ${process.pid} processing job ${job.id} with data:`, job.data);

            // Run insert query to unusual_trades table
            // const client = await pool.connect();
            // await client.query('INSERT INTO your_table_name (column1, column2, ...) VALUES ($1, $2, ...)', [job.data.column1, job.data.column2, ...]);
            // client.release();

            console.log(`Worker ${process.pid} completed job ${job.id}`);
        },
        { connection }
    );
}
