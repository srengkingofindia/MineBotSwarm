import { BotFactory } from './BotFactory.js';
import logger from '../utils/Logger.js';
import { delay, generateBotName } from '../utils/Helpers.js';

export class BotManager {
  constructor(serverConfig, settings) {
    this.serverConfig = serverConfig;
    this.settings = settings;
    this.bots = new Map();
    this.connectionStats = {
      total: 0,
      successful: 0,
      failed: 0,
      active: 0
    };
    this.startTime = null;
    this.isShuttingDown = false;
  }

  async spawnBots() {
    const botCount = this.settings.botSettings.botCount;
    const spawnDelay = this.settings.botSettings.spawnDelay;
    const namePrefix = this.settings.botSettings.botNamePrefix;
    
    this.startTime = Date.now();
    logger.section('Starting Bot Spawn Sequence');
    logger.info(`Target: ${botCount} bots`);
    logger.info(`Server: ${this.serverConfig.host}:${this.serverConfig.port}`);
    logger.info(`Spawn delay: ${spawnDelay}ms between bots`);
    logger.info('');

    for (let i = 1; i <= botCount; i++) {
      if (this.isShuttingDown) {
        logger.warn('Shutdown requested, stopping bot spawn');
        break;
      }

      const botName = generateBotName(namePrefix, i);
      await this.spawnSingleBot(botName, i, botCount);
      
      if (i < botCount) {
        await delay(spawnDelay);
      }
    }

    logger.success(`Spawn sequence completed. ${this.connectionStats.successful}/${botCount} bots connected successfully.`);
  }

  async spawnSingleBot(botName, index, total, retryAttempt = 0) {
    if (retryAttempt === 0) {
      this.connectionStats.total++;
    }

    try {
      const attemptText = retryAttempt > 0 ? ` (retry ${retryAttempt}/${this.settings.botSettings.maxRetries})` : '';
      logger.info(`[${index}/${total}] Spawning ${botName}...${attemptText}`);

      const bot = BotFactory.createBot({
        host: this.serverConfig.host,
        port: this.serverConfig.port,
        username: botName,
        version: this.serverConfig.version,
        behavior: this.settings.behaviorSettings.defaultBehavior
      });

      const connectionPromise = new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Connection timeout'));
        }, this.settings.botSettings.connectionTimeout);

        bot.once('spawn', () => {
          clearTimeout(timeout);
          this.connectionStats.successful++;
          this.connectionStats.active++;
          resolve();
        });

        bot.once('error', (err) => {
          clearTimeout(timeout);
          reject(err);
        });

        bot.once('kicked', (reason) => {
          clearTimeout(timeout);
          reject(new Error(`Kicked: ${reason}`));
        });
      });

      await connectionPromise;
      this.bots.set(botName, bot);

      this.setupBotMonitoring(bot, botName);

    } catch (error) {
      if (retryAttempt === 0) {
        this.connectionStats.failed++;
      }
      
      logger.error(`Failed to spawn ${botName}:`, error.message);
      
      if (retryAttempt < this.settings.botSettings.maxRetries && !this.isShuttingDown) {
        logger.info(`Retrying ${botName} in ${this.settings.botSettings.retryDelay}ms...`);
        await delay(this.settings.botSettings.retryDelay);
        return this.spawnSingleBot(botName, index, total, retryAttempt + 1);
      } else if (retryAttempt >= this.settings.botSettings.maxRetries) {
        logger.warn(`${botName} failed after ${this.settings.botSettings.maxRetries} retries`);
      }
    }
  }

  setupBotMonitoring(bot, botName) {
    bot.on('end', () => {
      if (this.bots.has(botName)) {
        this.connectionStats.active--;
        this.bots.delete(botName);
      }
    });

    bot.on('error', (err) => {
      if (!this.isShuttingDown) {
        logger.debug(`${botName}: Connection error - ${err.message}`);
      }
    });
  }

  async shutdown() {
    if (this.isShuttingDown) return;
    
    this.isShuttingDown = true;
    logger.section('Initiating Graceful Shutdown');
    logger.info(`Disconnecting ${this.bots.size} active bots...`);

    const disconnectPromises = [];
    
    for (const [name, bot] of this.bots.entries()) {
      disconnectPromises.push(
        BotFactory.disconnectBot(bot).catch(err => 
          logger.debug(`Error disconnecting ${name}: ${err.message}`)
        )
      );
    }

    await Promise.all(disconnectPromises);
    this.bots.clear();
    this.connectionStats.active = 0;

    logger.success('All bots disconnected successfully');
  }

  getStats() {
    const uptime = this.startTime ? Date.now() - this.startTime : 0;
    
    return {
      ...this.connectionStats,
      uptime,
      botList: Array.from(this.bots.keys())
    };
  }

  getActiveBots() {
    return Array.from(this.bots.values());
  }

  getBotCount() {
    return this.bots.size;
  }

  isActive() {
    return this.bots.size > 0;
  }
}
