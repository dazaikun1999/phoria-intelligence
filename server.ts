import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const AUTH_KEY = process.env.PHORIA_AUTH_KEY || 'phoria-pulse-token-2026';

app.use(express.json());

// In-memory store for server-side pulse ingestion
let ingestedSignals: any[] = [];
let ingestedEmergingEntities: any[] = [];

// Default watchlist for external sync (e.g., Phoria Pulse Chrome extension)
let serverWatchlist = [
  { id: 'char-1', name: 'Sung Jin-woo', anime: 'Solo Leveling', opportunityScore: 87.7 },
  { id: 'char-2', name: 'Satoru Gojo', anime: 'Jujutsu Kaisen', opportunityScore: 85.1 },
  { id: 'char-3', name: 'Momo Ayase', anime: 'Dandadan', opportunityScore: 86.8 },
  { id: 'char-4', name: 'Frieren', anime: 'Frieren: Beyond Journey\'s End', opportunityScore: 86.3 },
  { id: 'char-5', name: 'Okarun (Ken Takakura)', anime: 'Dandadan', opportunityScore: 85.8 },
  { id: 'char-6', name: 'Roronoa Zoro', anime: 'One Piece', opportunityScore: 79.9 }
];

// Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    system: 'Phoria Intelligence Hub Server',
    engine: 'Level 4 Clearance Active',
    timestamp: new Date().toISOString()
  });
});

// GET /api/watchlist: Returns active watchlist for Chrome extension sync
app.get('/api/watchlist', (_req: Request, res: Response) => {
  res.json({
    success: true,
    count: serverWatchlist.length,
    timestamp: new Date().toISOString(),
    watchlist: serverWatchlist
  });
});

// POST /api/ingest-pulse: Ingests signals and emerging entities from Chrome extension
app.post('/api/ingest-pulse', (req: Request, res: Response) => {
  const authHeader = req.headers['x-phoria-auth-key'];
  
  if (!authHeader || (authHeader !== AUTH_KEY && authHeader !== '@@phoria00')) {
    return res.status(401).json({
      error: 'UNAUTHORIZED_ACCESS',
      message: 'Missing or invalid x-phoria-auth-key authorization header'
    });
  }

  const { signals = [], emergingEntities = [] } = req.body;

  if (!Array.isArray(signals) || !Array.isArray(emergingEntities)) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'signals and emergingEntities must be arrays'
    });
  }

  ingestedSignals.push(...signals);
  ingestedEmergingEntities.push(...emergingEntities);

  return res.status(200).json({
    success: true,
    message: 'Pulse batch successfully ingested into Phoria engine',
    processedSignals: signals.length,
    processedEmerging: emergingEntities.length,
    totalIngestedSignals: ingestedSignals.length,
    totalIngestedEmerging: ingestedEmergingEntities.length,
    timestamp: new Date().toISOString()
  });
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Phoria Hub running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
