import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env if present, then backend .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const port = Number(process.env.PORT) || 5000;
const app = createApp();

app.listen(port, () => {
  const hasKey = Boolean(
    process.env.GEMINI_API_KEY?.trim() &&
      process.env.GEMINI_API_KEY?.trim() !== 'your_gemini_api_key_here'
  );
  console.log(
    `[MINDORA API] Listening on http://localhost:${port} | Gemini key configured: ${hasKey}`
  );
});
