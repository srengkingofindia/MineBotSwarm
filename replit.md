# Minecraft Server Stress Testing Tool

## Overview

A Node.js application designed to stress test Minecraft servers by spawning multiple bot connections with configurable behaviors and real-time monitoring. The tool uses the Mineflayer library to create Minecraft bot clients that can connect to servers, perform various behaviors (observer, social, explorer), and track connection statistics through a live dashboard.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Application Structure

**Modular Component Design**: The application follows a separation of concerns pattern with distinct modules:
- Bot creation and lifecycle management (Factory pattern)
- Bot behavior controllers (Strategy pattern)
- Configuration management (JSON-based)
- Utility functions and logging

**Rationale**: This modular approach makes the codebase maintainable and allows easy extension of bot behaviors without modifying core logic.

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

**Real-Time Console Dashboard**: Uses `cli-table3` for formatted table output and `chalk` for colored console logging, providing live updates on:
- Connection statistics and success rates
- Bot status and uptime
- Configuration summary

**Logging System**: Custom logger with multiple severity levels (error, warn, info, debug) and timestamped output for tracking events during stress tests.

**Rationale**: Visual feedback is essential for stress testing to quickly identify connection issues and monitor server performance under load.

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

### Authentication (Optional/Future Use)

**@azure/msal-node (v2.16.3)**: Microsoft Authentication Library for potential Xbox Live authentication support in future versions

### Runtime

**Node.js**: ES Module (type: "module") based application requiring Node.js runtime
- Uses import/export syntax
- Async/await for asynchronous operations
- No build step required - runs directly with Node.js