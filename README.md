# Minecraft Server Stress Testing Tool

A professional Node.js application for stress testing your own Minecraft servers with configurable bot connections, real-time monitoring, and comprehensive statistics.

## ⚠️ Important Notice

**This tool is designed exclusively for testing YOUR OWN Minecraft servers.** 

- ✅ Use on servers you own or have explicit permission to test
- ❌ Never use on servers without authorization
- ❌ Do not use for malicious purposes, griefing, or DDoS attacks

Unauthorized use may violate Minecraft's Terms of Service and could be illegal.

## Features

- 🌐 **Web Dashboard**: Beautiful real-time web interface with live charts and monitoring
- 🤖 **Mass Bot Spawning**: Spawn multiple bots with configurable delays
- 📊 **Real-time Monitoring**: Live stats, performance charts, and bot status tracking
- 🎯 **Multiple Behaviors**: Observer, social, and explorer bot modes
- 🔄 **Auto-reconnect**: Retry logic for failed connections
- 🛡️ **Error Handling**: Comprehensive error handling and graceful shutdown
- ⚙️ **Easy Configuration**: JSON-based configuration files
- 📝 **Detailed Logging**: Multiple log levels with colored console output
- 🔌 **WebSocket Updates**: Real-time data streaming via Socket.IO

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure your server details in `config/servers.json`:
```json
{
  "servers": [
    {
      "name": "My Test Server",
      "host": "localhost",
      "port": 25565,
      "version": "1.20.1",
      "enabled": true
    }
  ]
}
```

3. Adjust settings in `config/settings.json`:
```json
{
  "botSettings": {
    "botCount": 5,
    "botNamePrefix": "StressBot",
    "spawnDelay": 1000
  }
}
```

## Usage

### Start the stress test:
```bash
npm start
```

The application will:
1. Start a web server on port 5000
2. Launch the web dashboard (accessible via browser)
3. Begin connecting bots to your configured Minecraft server
4. Display real-time statistics in both console and web interface

### Web Dashboard

Access the beautiful web interface at **http://localhost:5000** (or your Replit URL) to view:

- 📈 **Live Performance Charts**: Track active bots, successful connections, and failures over time
- 📊 **Real-time Statistics**: Success rate, uptime, and connection metrics
- 🤖 **Active Bot List**: See all connected bots with health, hunger, and position data
- ⚙️ **Configuration Panel**: View current server and bot settings
- 📝 **Activity Log**: Monitor connection events and system messages

The dashboard updates automatically every 2 seconds via WebSocket connection - no refresh needed!

### Quick Test (recommended for first run):
Start with a small number of bots (5-10) to verify everything works:

1. Edit `config/settings.json` and set `"botCount": 5`
2. Run `npm start`
3. Open the web dashboard in your browser
4. Verify bots connect successfully
5. Gradually increase bot count for stress testing

### Configuration Options

#### Bot Settings
- `botCount`: Number of bots to spawn (start small: 5-10)
- `botNamePrefix`: Prefix for bot usernames
- `spawnDelay`: Milliseconds between spawning each bot
- `connectionTimeout`: Time to wait for connection before failing
- `maxRetries`: How many times to retry failed connections

#### Behavior Settings
- `defaultBehavior`: 
  - `observer`: Bots stay idle (lowest server impact)
  - `social`: Bots occasionally send chat messages
  - `explorer`: Bots move around randomly

#### Monitoring Settings
- `updateInterval`: How often to refresh the dashboard (ms)
- `logLevel`: `error`, `warn`, `info`, or `debug`
- `showDetailedStats`: Display detailed statistics

## Bot Behaviors

### Observer Mode
- Bots connect and stay idle
- Minimal server resource usage
- Best for pure connection testing

### Social Mode
- Bots send occasional chat messages
- Tests chat system load
- Random greetings every 30-60 seconds

### Explorer Mode
- Bots move around the spawn area
- Tests pathfinding and entity tracking
- Random movement every 30-60 seconds

## Monitoring Dashboard

The application displays:
- Active bot count
- Connection success/failure statistics
- Success rate percentage
- Uptime
- List of active bots
- Real-time updates

## Graceful Shutdown

Press `Ctrl+C` to gracefully shutdown:
1. Stops spawning new bots
2. Disconnects all active bots cleanly
3. Displays final statistics
4. Exits safely

## Best Practices

### Starting Small
1. Always start with 5-10 bots
2. Verify successful connections
3. Gradually increase bot count
4. Monitor your server's performance

### Server Requirements
- Ensure your Minecraft server is running
- Check that the server is accessible
- Verify the correct port and version
- Consider server capacity limits

### Troubleshooting

**Bots won't connect:**
- Verify server is running
- Check host and port in `config/servers.json`
- Ensure server allows offline-mode connections
- Check firewall settings

**Connection timeouts:**
- Increase `connectionTimeout` in settings
- Reduce `botCount` to lower load
- Increase `spawnDelay` between bots

**High failure rate:**
- Server may be rate-limiting connections
- Increase spawn delay
- Reduce bot count
- Check server logs for errors

## Technical Details

### Dependencies
- `mineflayer`: Minecraft bot framework
- `mineflayer-pathfinder`: Navigation and movement
- `prismarine-vec3`: 3D vector operations
- `chalk`: Colored console output
- `cli-table3`: Formatted tables

### Architecture
- **BotFactory**: Creates and configures bot instances
- **BotManager**: Manages bot lifecycle and statistics
- **BotBehaviors**: Implements different bot behaviors
- **Logger**: Centralized logging system
- **Helpers**: Utility functions

## Project Structure

```
/
├── config/
│   ├── servers.json       # Server configurations
│   └── settings.json      # Bot and test settings
├── bots/
│   ├── BotFactory.js      # Bot creation and setup
│   ├── BotManager.js      # Bot lifecycle management
│   └── BotBehaviors.js    # Bot behavior implementations
├── utils/
│   ├── Logger.js          # Logging system
│   └── Helpers.js         # Utility functions
├── index.js               # Main application entry
├── package.json
└── README.md
```

## License

MIT License - Use responsibly and ethically.

## Disclaimer

This tool is provided for educational and authorized testing purposes only. The authors are not responsible for misuse or any damage caused by this software. Always obtain proper authorization before testing any server.
