import fs from 'fs';
import Table from 'cli-table3';
import chalk from 'chalk';
import { BotManager } from './bots/BotManager.js';
import { WebServer } from './server/WebServer.js';
import logger from './utils/Logger.js';
import { formatUptime, calculateSuccessRate } from './utils/Helpers.js';

let botManager = null;
let webServer = null;
let monitoringInterval = null;
let isRunning = false;

async function loadConfig(filepath) {
  try {
    const data = fs.readFileSync(filepath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    logger.error(`Failed to load config from ${filepath}:`, error.message);
    process.exit(1);
  }
}

function displayHeader() {
  console.clear();
  console.log(chalk.bold.cyan('\n╔════════════════════════════════════════════════════════════╗'));
  console.log(chalk.bold.cyan('║     MINECRAFT SERVER STRESS TESTING TOOL v1.0.0           ║'));
  console.log(chalk.bold.cyan('╚════════════════════════════════════════════════════════════╝\n'));
}

function displayConfiguration(serverConfig, settings) {
  const configTable = new Table({
    head: [chalk.bold('Configuration'), chalk.bold('Value')],
    colWidths: [30, 35],
    style: { head: [], border: [] }
  });

  configTable.push(
    ['Server', `${serverConfig.host}:${serverConfig.port}`],
    ['Version', serverConfig.version || 'Auto-detect'],
    ['Bot Count', settings.botSettings.botCount],
    ['Bot Prefix', settings.botSettings.botNamePrefix],
    ['Spawn Delay', `${settings.botSettings.spawnDelay}ms`],
    ['Default Behavior', settings.behaviorSettings.defaultBehavior],
    ['Connection Timeout', `${settings.botSettings.connectionTimeout}ms`],
    ['Max Retries', settings.botSettings.maxRetries]
  );

  console.log(configTable.toString());
  console.log('');
}

function displayStatistics(stats) {
  const successRate = calculateSuccessRate(stats.successful, stats.total);
  const uptimeFormatted = formatUptime(stats.uptime);

  const statsTable = new Table({
    head: [chalk.bold('Metric'), chalk.bold('Value')],
    colWidths: [30, 35],
    style: { head: [], border: [] }
  });

  statsTable.push(
    ['Active Bots', chalk.green(stats.active.toString())],
    ['Total Attempts', stats.total],
    ['Successful', chalk.green(stats.successful.toString())],
    ['Failed', stats.failed > 0 ? chalk.red(stats.failed.toString()) : '0'],
    ['Success Rate', `${successRate}%`],
    ['Uptime', uptimeFormatted]
  );

  console.log('\n' + chalk.bold.white('Current Statistics:'));
  console.log(statsTable.toString());
}

function displayActiveBots(stats) {
  if (stats.active > 0) {
    console.log('\n' + chalk.bold.white('Active Bots:'));
    
    const botTable = new Table({
      head: [chalk.bold('#'), chalk.bold('Bot Name'), chalk.bold('Status')],
      colWidths: [8, 30, 20],
      style: { head: [], border: [] }
    });

    stats.botList.slice(0, 10).forEach((botName, index) => {
      botTable.push([
        index + 1,
        botName,
        chalk.green('Connected')
      ]);
    });

    console.log(botTable.toString());

    if (stats.botList.length > 10) {
      console.log(chalk.gray(`... and ${stats.botList.length - 10} more bots`));
    }
  }
}

function startMonitoring(updateInterval) {
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
  }

  monitoringInterval = setInterval(() => {
    if (botManager && isRunning) {
      displayHeader();
      const stats = botManager.getStats();
      displayStatistics(stats);
      displayActiveBots(stats);
      
      console.log('\n' + chalk.yellow('Press Ctrl+C to shutdown gracefully'));
    }
  }, updateInterval);
}

function stopMonitoring() {
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
    monitoringInterval = null;
  }
}

async function shutdown() {
  if (!isRunning) {
    process.exit(0);
  }

  isRunning = false;
  stopMonitoring();
  
  console.log('\n');
  logger.section('Shutdown Signal Received');
  
  if (webServer) {
    await webServer.stop();
  }
  
  if (botManager) {
    await botManager.shutdown();
  }

  logger.success('Shutdown completed successfully');
  process.exit(0);
}

async function main() {
  try {
    displayHeader();

    logger.info('Loading configuration files...');
    const serverConfigs = await loadConfig('./config/servers.json');
    const settings = await loadConfig('./config/settings.json');

    const enabledServers = serverConfigs.servers.filter(s => s.enabled);
    
    if (enabledServers.length === 0) {
      logger.error('No enabled servers found in servers.json');
      process.exit(1);
    }

    const serverConfig = enabledServers[0];
    logger.setLogLevel(settings.monitoringSettings.logLevel);

    logger.success('Configuration loaded successfully\n');
    displayConfiguration(serverConfig, settings);

    logger.info('Starting web dashboard on port 5000...');
    botManager = new BotManager(serverConfig, settings);
    webServer = new WebServer(botManager, 5000);
    
    try {
      await webServer.start();
      logger.success('Web dashboard is ready! Open your browser to view the interface.\n');
    } catch (error) {
      logger.error('Failed to start web server:', error.message);
      logger.warn('Continuing with console-only mode...\n');
    }

    logger.info('Important: Make sure your Minecraft server is running and accessible');
    logger.info('Press Ctrl+C at any time to gracefully shutdown all bots\n');

    await new Promise(resolve => setTimeout(resolve, 3000));

    isRunning = true;

    startMonitoring(settings.monitoringSettings.updateInterval);

    await botManager.spawnBots();

    if (botManager.isActive()) {
      logger.success('Stress test is running. Monitoring active bots...\n');
    } else {
      logger.error('No bots connected successfully. Check your server configuration.');
      await shutdown();
    }

  } catch (error) {
    logger.error('Fatal error:', error.message);
    console.error(error);
    await shutdown();
  }
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception:', error.message);
  shutdown();
});
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection at:', promise, 'reason:', reason);
  shutdown();
});

main();
