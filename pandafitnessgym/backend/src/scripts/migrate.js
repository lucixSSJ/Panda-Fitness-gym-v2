import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MIGRATIONS_DIR = path.resolve(__dirname, '../../../database/migrations');

async function runMigrations() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: env.DB_HOST,
            port: env.DB_PORT,
            user: env.DB_USER,
            password: env.DB_PASSWORD,
            database: env.DB_NAME,
            multipleStatements: true
        });

        await connection.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                filename VARCHAR(255) NOT NULL UNIQUE,
                applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB
        `);

        const [appliedRows] = await connection.query('SELECT filename FROM schema_migrations');
        const appliedSet = new Set(appliedRows.map((row) => row.filename));

        let files = [];
        try {
            const entries = await fs.readdir(MIGRATIONS_DIR);
            files = entries
                .filter((file) => file.endsWith('.sql'))
                .sort((a, b) => a.localeCompare(b));
        } catch (err) {
            if (err.code === 'ENOENT') {
                console.log(`ℹ️ No existe la carpeta de migraciones: ${MIGRATIONS_DIR}`);
                return;
            }
            throw err;
        }

        const pendingFiles = files.filter((file) => !appliedSet.has(file));

        if (pendingFiles.length === 0) {
            console.log(`✅ Base de datos "${env.DB_NAME}" al día. No hay migraciones pendientes.`);
            return;
        }

        console.log(`🚀 Aplicando ${pendingFiles.length} migración(es) en "${env.DB_NAME}"...`);

        for (const filename of pendingFiles) {
            const filePath = path.join(MIGRATIONS_DIR, filename);
            const sql = await fs.readFile(filePath, 'utf8');

            console.log(`  ⏳ Ejecutando ${filename}...`);
            await connection.query(sql);
            await connection.query('INSERT INTO schema_migrations (filename) VALUES (?)', [filename]);
            console.log(`  ✅ Aplicada: ${filename}`);
        }

        console.log('🎉 Todas las migraciones se aplicaron correctamente.');
    } catch (error) {
        console.error(
            '❌ Error al ejecutar migraciones:',
            error.message || error.code || String(error)
        );
        process.exitCode = 1;
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

runMigrations();
