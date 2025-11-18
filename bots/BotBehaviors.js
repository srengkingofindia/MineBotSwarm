import pathfinderPlugin from 'mineflayer-pathfinder';
const { goals } = pathfinderPlugin;
import { getRandomInt, getRandomElement } from '../utils/Helpers.js';
import logger from '../utils/Logger.js';

export class BotBehaviors {
  constructor(bot, behaviorType = 'observer') {
    this.bot = bot;
    this.behaviorType = behaviorType;
    this.isActive = false;
    this.intervals = [];
  }

  start() {
    this.isActive = true;
    
    switch (this.behaviorType) {
      case 'observer':
        this.observerBehavior();
        break;
      case 'social':
        this.socialBehavior();
        break;
      case 'explorer':
        this.explorerBehavior();
        break;
      default:
        this.observerBehavior();
    }
  }

  stop() {
    this.isActive = false;
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals = [];
  }

  observerBehavior() {
    logger.debug(`${this.bot.username}: Running observer behavior (idle mode)`);
  }

  socialBehavior() {
    const greetings = [
      'Hello!',
      'Hi there!',
      'How is everyone?',
      'Good day!',
      'Greetings!'
    ];

    const interval = setInterval(() => {
      if (!this.isActive || !this.bot || this.bot._client?.ended) {
        clearInterval(interval);
        return;
      }

      try {
        const message = getRandomElement(greetings);
        this.bot.chat(message);
        logger.debug(`${this.bot.username}: Sent chat message: ${message}`);
      } catch (error) {
        logger.debug(`${this.bot.username}: Failed to send chat message`);
      }
    }, 45000 + getRandomInt(0, 15000));

    this.intervals.push(interval);
  }

  explorerBehavior() {
    if (!this.bot.pathfinder) {
      logger.warn(`${this.bot.username}: Pathfinder not loaded, switching to observer mode`);
      return;
    }

    const moveInterval = setInterval(() => {
      if (!this.isActive || !this.bot || this.bot._client?.ended) {
        clearInterval(moveInterval);
        return;
      }

      try {
        const pos = this.bot.entity.position;
        const randomX = pos.x + getRandomInt(-10, 10);
        const randomZ = pos.z + getRandomInt(-10, 10);
        const randomY = pos.y;

        const goal = new goals.GoalNear(randomX, randomY, randomZ, 1);
        this.bot.pathfinder.setGoal(goal);
        
        logger.debug(`${this.bot.username}: Moving to position (${Math.round(randomX)}, ${Math.round(randomY)}, ${Math.round(randomZ)})`);
      } catch (error) {
        logger.debug(`${this.bot.username}: Movement failed`);
      }
    }, 30000 + getRandomInt(0, 30000));

    this.intervals.push(moveInterval);
  }

  lookAtNearestPlayer() {
    if (!this.bot || !this.isActive) return;

    try {
      const players = Object.values(this.bot.players).filter(p => p.entity && p.username !== this.bot.username);
      
      if (players.length > 0) {
        const nearestPlayer = players.reduce((nearest, player) => {
          const dist = this.bot.entity.position.distanceTo(player.entity.position);
          const nearestDist = this.bot.entity.position.distanceTo(nearest.entity.position);
          return dist < nearestDist ? player : nearest;
        });

        this.bot.lookAt(nearestPlayer.entity.position.offset(0, 1.6, 0));
      }
    } catch (error) {
      logger.debug(`${this.bot.username}: Look at player failed`);
    }
  }
}
