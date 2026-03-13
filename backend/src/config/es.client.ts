import { Client } from '@elastic/elasticsearch';
import dotenv from 'dotenv';

dotenv.config();

const ES_NODE = process.env.ELASTICSEARCH_NODE || 'http://localhost:9200';
const ES_API_KEY = process.env.ELASTICSEARCH_API_KEY;

const client = new Client({
    node: ES_NODE,
    auth: ES_API_KEY ? { apiKey: ES_API_KEY } : undefined,
    tls: {
        rejectUnauthorized: false // For local development with self-signed certs
    }
});

export const checkConnection = async (): Promise<boolean> => {
    try {
        const health = await client.cluster.health();
        console.log('Elasticsearch health:', health.status);
        return true;
    } catch (error) {
        console.error('Elasticsearch connection failed:', error);
        return false;
    }
};

export default client;
