# Minecraft Server Stress Testing Tool

## Overview

A Node.js application designed to stress test Minecraft servers by spawning multiple bot connections with configurable behaviors and real-time monitoring. The tool uses the Mineflayer library to create Minecraft bot clients that can connect to servers, perform various behaviors (observer, social, explorer), and track connection statistics through both a console interface and a modern web dashboard with live charts and WebSocket updates.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Application Structure

**Modular Component Design**: The application follows a separation of concerns pattern with distinct modules:
- Bot creation and lifecycle management (Factory pattern)
- Bot behavior controllers (Strategy pattern)
- Web server with REST API and WebSocket support
- Configuration management (JSON-based)
- Utility functions and logging

**Rationale**: This modular approach makes the codebase maintainable and allows easy extension of bot behaviors without modifying core logic. The web server is decoupled from bot management, allowing both console and web monitoring to coexist.

### Bot Management Architecture

**BotManager Orchestration Layer**: The `BotManager` class serves as the central orchestrator that:
- Controls the spawning sequence of bots with configurable delays
- Tracks connection statistics (total, successful, failed, active)
- Manages graceful shutdown of all bot instances
- Implements retry logic for failed connections

**Factory Pattern for Bot Creation**: The `BotFactory` creates bot instances with standardized configuration and event handlers, ensuring consistency across all bot connections.

**Behavior System**: Each bot is assigned a `BotBehaviors` controller that implements one of three behavioral patterns:
- Observer: Idle/passive monitoring
- Social: Periodic chat messages
- Explorer: Movement and pathfinding

**Rationale**: The factory pattern centralizes bot creation logic and ensures all bots have proper event handlers. The behavior system allows testing different server load patterns (passive connections vs. active interactions).

### Configuration System

**JSON-Based Configuration Files**: 
- `servers.json`: Server connection details (host, port, version)
- `settings.json`: Bot settings, behaviors, monitoring preferences

**Rationale**: External configuration files allow users to modify test parameters without code changes, making the tool accessible to non-developers.

### Monitoring and Display

**Dual-Interface Monitoring System**: The application provides both console and web-based monitoring:

**Console Dashboard**: Uses `cli-table3` for formatted table output and `chalk` for colored console logging, providing live updates on:
- Connection statistics and success rates
- Bot status and uptime
- Configuration summary

**Web Dashboard**: Modern browser-based interface with real-time updates:
- Live performance charts (Chart.js) tracking bots, successes, and failures over time
- WebSocket-powered statistics updates every 2 seconds
- Active bot list with health, hunger, and position data
- Configuration panel displaying server and bot settings
- Activity log with timestamped events
- Responsive dark-themed UI optimized for monitoring

**WebServer Architecture**: Built with Express.js and Socket.IO:
- REST API endpoints for configuration and statistics (`/api/stats`, `/api/bots`, `/api/config`)
- Socket.IO for real-time bidirectional communication
- Static file serving for the web dashboard
- Graceful startup/shutdown coordination with bot manager

**Logging System**: Custom logger with multiple severity levels (error, warn, info, debug) and timestamped output for tracking events during stress tests.

**Rationale**: Dual interfaces provide flexibility - console for quick checks and automation, web dashboard for detailed monitoring and visual analysis. WebSocket updates eliminate polling and provide instant feedback on connection changes.

### Error Handling and Resilience

**Retry Mechanism**: Failed bot connections automatically retry with configurable attempts and delays before being marked as permanently failed.

**Graceful Shutdown**: Implements proper cleanup on shutdown signals to disconnect all bots and clear monitoring intervals.

**Timeout Protection**: Connection timeout settings prevent indefinite hanging on unresponsive servers.

**Rationale**: Robust error handling ensures the tool can handle network issues, server crashes, and other failure scenarios without breaking the entire test.

## External Dependencies

### Core Minecraft Integration

**Mineflayer (v4.20.1)**: Primary library for creating Minecraft bot clients
- Handles Minecraft protocol communication
- Provides bot entity management and world interaction APIs
- Supports offline authentication mode for testing

**Mineflayer-Pathfinder (v2.4.4)**: Pathfinding plugin for bot movement
- Enables navigation and exploration behaviors
- Provides goal-based movement system

**vec3 (v0.1.8)**: 3D vector mathematics library used for position calculations

### Console Interface

**chalk (v5.3.0)**: Terminal string styling for colored console output

**cli-table3 (v0.6.3)**: ASCII table generation for dashboard display

### Web Server and Real-Time Communication

**Express (v4.18.2)**: Fast, minimalist web framework for Node.js
- Serves the web dashboard on port 5000
- Provides REST API endpoints for statistics and configuration
- Static file serving for HTML/CSS/JS frontend

**Socket.IO (v4.7.2)**: Real-time bidirectional event-based communication
- WebSocket connection for live dashboard updates
- Broadcasts bot statistics every 2 seconds
- Handles client connect/disconnect events
- Enables instant feedback without polling

**Chart.js (CDN)**: JavaScript charting library loaded via CDN
- Renders live performance charts
- Tracks active bots, successful connections, and failures over time
- Responsive canvas-based visualizations

### Runtime

**Node.js**: ES Module (type: "module") based application requiring Node.js runtime
- Uses import/export syntax
- Async/await for asynchronous operations
- No build step required - runs directly with Node.js