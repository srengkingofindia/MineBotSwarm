import chalk from 'chalk';

class Logger {
  constructor(logLevel = 'info') {
    this.logLevel = logLevel;
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3
    };
  }

  setLogLevel(level) {
    this.logLevel = level;
  }

  getTimestamp() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { hour12: false });
  }

  shouldLog(level) {
    return this.levels[level] <= this.levels[this.logLevel];
  }

  error(message, ...args) {
    if (this.shouldLog('error')) {
      console.error(chalk.red(`[${this.getTimestamp()}] [ERROR]`), message, ...args);
    }
  }

  warn(message, ...args) {
    if (this.shouldLog('warn')) {
      console.warn(chalk.yellow(`[${this.getTimestamp()}] [WARN]`), message, ...args);
    }
  }

  info(message, ...args) {
    if (this.shouldLog('info')) {
      console.log(chalk.blue(`[${this.getTimestamp()}] [INFO]`), message, ...args);
    }
  }

  success(message, ...args) {
    if (this.shouldLog('info')) {
      console.log(chalk.green(`[${this.getTimestamp()}] [SUCCESS]`), message, ...args);
    }
  }

  debug(message, ...args) {
    if (this.shouldLog('debug')) {
      console.log(chalk.gray(`[${this.getTimestamp()}] [DEBUG]`), message, ...args);
    }
  }

  bot(botName, message, ...args) {
    if (this.shouldLog('info')) {
      console.log(chalk.cyan(`[${this.getTimestamp()}] [BOT:${botName}]`), message, ...args);
    }
  }

  section(title) {
    if (this.shouldLog('info')) {
      console.log('\n' + chalk.bold.white('═'.repeat(60)));
      console.log(chalk.bold.white(`  ${title}`));
      console.log(chalk.bold.white('═'.repeat(60)));
    }
  }
}

export default new Logger();
