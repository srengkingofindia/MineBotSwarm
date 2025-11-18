import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import logger from '../utils/Logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class WebServer {
  constructor(botManager, port = 5000) {
    this.botManager = botManager;
    this.port = port;
    this.app = express();
    this.httpServer = createServer(this.app);
    this.io = new Server(this.httpServer, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });
    
    this.connectedClients = 0;
    this.statsInterval = null;
    
    this.setupMiddleware();
    this.setupRoutes();
    this.setupWebSocket();
  }

  setupMiddleware() {
    this.app.use(express.json());
    this.app.use(express.static(join(__dirname, '../public')));
    
    this.app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
      next();
    });
  }

  setupRoutes() {
    this.app.get('/', (req, res) => {
      res.sendFile(join(__dirname, '../public/index.html'));
    });

    this.app.get('/api/stats', (req, res) => {
      const stats = this.botManager.getStats();
      res.json(stats);
    });

    this.app.get('/api/bots', (req, res) => {
      const bots = this.botManager.getActiveBots().map(bot => ({
        username: bot.username,
        health: bot.health || 20,
        food: bot.food || 20,
        position: bot.entity ? {
          x: Math.round(bot.entity.position.x),
          y: Math.round(bot.entity.position.y),
          z: Math.round(bot.entity.position.z)
        } : null,
        connected: !bot._client?.ended
      }));
      res.json(bots);
    });

    this.app.get('/api/config', (req, res) => {
      res.json({
        server: this.botManager.serverConfig,
        settings: this.botManager.settings
      });
    });

    this.app.get('/api/health', (req, res) => {
      res.json({
        status: 'ok',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        connectedClients: this.connectedClients
      });
    });
  }

  setupWebSocket() {
    this.io.on('connection', (socket) => {
      this.connectedClients++;
      logger.info(`Web client connected (${this.connectedClients} total)`);

      socket.emit('initial-stats', this.botManager.getStats());

      socket.on('disconnect', () => {
        this.connectedClients--;
        logger.info(`Web client disconnected (${this.connectedClients} remaining)`);
      });

      socket.on('request-stats', () => {
        socket.emit('stats-update', this.botManager.getStats());
      });
    });
  }

  startBroadcasting(interval = 2000) {
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
    }

    this.statsInterval = setInterval(() => {
      if (this.connectedClients > 0) {
        const stats = this.botManager.getStats();
        this.io.emit('stats-update', stats);
        
        const bots = this.botManager.getActiveBots().map(bot => ({
          username: bot.username,
          health: bot.health || 20,
          food: bot.food || 20,
          position: bot.entity ? {
            x: Math.round(bot.entity.position.x),
            y: Math.round(bot.entity.position.y),
            z: Math.round(bot.entity.position.z)
          } : null
        }));
        this.io.emit('bots-update', bots);
      }
    }, interval);
  }

  stopBroadcasting() {
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
      this.statsInterval = null;
    }
  }

  async start() {
    return new Promise((resolve, reject) => {
      this.httpServer.listen(this.port, '0.0.0.0', () => {
        logger.success(`Web dashboard running at http://0.0.0.0:${this.port}`);
        this.startBroadcasting();
        resolve();
      }).on('error', (err) => {
        logger.error(`Failed to start web server: ${err.message}`);
        reject(err);
      });
    });
  }

  async stop() {
    this.stopBroadcasting();
    
    return new Promise((resolve) => {
      this.io.close(() => {
        this.httpServer.close(() => {
          logger.info('Web server stopped');
          resolve();
        });
      });
    });
  }
}
