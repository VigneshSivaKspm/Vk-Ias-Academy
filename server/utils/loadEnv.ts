import fs from 'node:fs';
import path from 'node:path';

// Loads .env for the Node server and the embedded Vite API. Variables already set by the host win.
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
