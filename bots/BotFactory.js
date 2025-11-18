import mineflayer from 'mineflayer';
import pathfinderPlugin from 'mineflayer-pathfinder';
const { pathfinder } = pathfinderPlugin;
import logger from '../utils/Logger.js';
import { BotBehaviors } from './BotBehaviors.js';

export class BotFactory {
  static createBot(options) {
    const { host, port, username, version, behavior } = options;

    try {
      const bot = mineflayer.createBot({
        host: host,
        port: port || 25565,
        username: username,
        version: version || false,
        auth: 'offline',
        hideErrors: true,
        checkTimeoutInterval: 30000,
        keepAlive: true,
        closeTimeout: 120000
      });

      bot.loadPlugin(pathfinder);

      bot.behaviorController = new BotBehaviors(bot, behavior);

      this.setupEventHandlers(bot);

      return bot;
    } catch (error) {
      logger.error(`Failed to create bot ${username}:`, error.message);
      throw error;
    }
  }

  static setupEventHandlers(bot) {
    bot.once('spawn', () => {
      logger.bot(bot.username, `Spawned successfully at (${Math.round(bot.entity.position.x)}, ${Math.round(bot.entity.position.y)}, ${Math.round(bot.entity.position.z)})`);
      
      if (bot.behaviorController) {
        bot.behaviorController.start();
      }
    });

    bot.on('error', (err) => {
      logger.debug(`${bot.username}: Error - ${err.message}`);
    });

    bot.on('kicked', (reason) => {
      try {
        const parsedReason = JSON.parse(reason);
        logger.warn(`${bot.username}: Kicked - ${parsedReason.text || reason}`);
      } catch {
        logger.warn(`${bot.username}: Kicked - ${reason}`);
      }
    });

    bot.on('end', (reason) => {
      if (bot.behaviorController) {
        bot.behaviorController.stop();
      }
      logger.debug(`${bot.username}: Disconnected - ${reason || 'Unknown reason'}`);
    });

    bot.on('death', () => {
      logger.debug(`${bot.username}: Died and respawning`);
      setTimeout(() => {
        if (bot && !bot._client?.ended) {
          bot.chat('/respawn');
        }
      }, 1000);
    });

    bot.on('messagestr', (message) => {
      logger.debug(`${bot.username}: Received message: ${message}`);
    });

    bot.on('health', () => {
      if (bot.health <= 5) {
        logger.debug(`${bot.username}: Low health (${bot.health})`);
      }
    });
  }

  static async disconnectBot(bot) {
    if (!bot) return;

    try {
      if (bot.behaviorController) {
        bot.behaviorController.stop();
      }

      bot.removeAllListeners();
      
      if (bot._client && !bot._client.ended) {
        bot.quit();
      }
    } catch (error) {
      logger.debug(`Error disconnecting bot: ${error.message}`);
    }
  }
}
