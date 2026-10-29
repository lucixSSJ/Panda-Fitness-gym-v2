import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'pandafitnessv2',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log(`✅ Conectado exitosamente a la base de datos MySQL: ${process.env.DB_NAME || 'pandafitnessv2'}`);
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ Error al conectar a la base de datos MySQL:', error.message);
        return false;
    }
};

export default pool;

