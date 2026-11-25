import mysql from 'mysql2/promise';
import { env } from './env.js';

const pool = mysql.createPool({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log(`-- Conectado exitosamente a la base de datos MySQL: ${env.DB_NAME} --`);
        connection.release();
        return true;
    } catch (error) {
        console.error('-- Error al conectar a la base de datos MySQL:', error.message);
        return false;
    }
};

export default pool;
