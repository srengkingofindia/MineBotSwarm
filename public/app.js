const socket = io();

let statsHistory = {
    labels: [],
    active: [],
    successful: [],
    failed: []
};

let chart = null;

function initChart() {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) return;

    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: statsHistory.labels,
            datasets: [
                {
                    label: 'Active Bots',
                    data: statsHistory.active,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Successful',
                    data: statsHistory.successful,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Failed',
                    data: statsHistory.failed,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#f1f5f9'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: '#334155'
                    }
                },
                x: {
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: '#334155'
                    }
                }
            }
        }
    });
}

function formatUptime(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
        return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
        return `${minutes}m ${seconds % 60}s`;
    } else {
        return `${seconds}s`;
    }
}

function updateStats(stats) {
    document.getElementById('activeBots').textContent = stats.active || 0;
    document.getElementById('successfulBots').textContent = stats.successful || 0;
    document.getElementById('failedBots').textContent = stats.failed || 0;
    document.getElementById('totalBots').textContent = stats.total || 0;
    document.getElementById('uptime').textContent = formatUptime(stats.uptime || 0);
    
    const successRate = stats.total > 0 
        ? Math.round((stats.successful / stats.total) * 100) 
        : 0;
    document.getElementById('successRate').textContent = `${successRate}%`;
    
    const now = new Date().toLocaleTimeString();
    statsHistory.labels.push(now);
    statsHistory.active.push(stats.active || 0);
    statsHistory.successful.push(stats.successful || 0);
    statsHistory.failed.push(stats.failed || 0);
    
    if (statsHistory.labels.length > 20) {
        statsHistory.labels.shift();
        statsHistory.active.shift();
        statsHistory.successful.shift();
        statsHistory.failed.shift();
    }
    
    if (chart) {
        chart.update();
    }
    
    document.getElementById('lastUpdate').textContent = new Date().toLocaleString();
}

function updateBotsList(bots) {
    const container = document.getElementById('botsContainer');
    
    if (!bots || bots.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No active bots yet. Bots will appear here once connected.</p></div>';
        return;
    }
    
    container.innerHTML = bots.map(bot => `
        <div class="bot-item">
            <div class="bot-name">${bot.username}</div>
            <div class="bot-stats">
                <div class="bot-stat">
                    <span>❤️</span>
                    <span>${bot.health}/20</span>
                </div>
                <div class="bot-stat">
                    <span>🍖</span>
                    <span>${bot.food}/20</span>
                </div>
            </div>
            ${bot.position ? `
                <div class="bot-position">
                    Position: (${bot.position.x}, ${bot.position.y}, ${bot.position.z})
                </div>
            ` : ''}
        </div>
    `).join('');
}

function addLog(message, type = 'info') {
    const container = document.getElementById('logsContainer');
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    const timestamp = new Date().toLocaleTimeString();
    entry.textContent = `[${timestamp}] ${message}`;
    
    container.insertBefore(entry, container.firstChild);
    
    const maxLogs = 50;
    while (container.children.length > maxLogs) {
        container.removeChild(container.lastChild);
    }
}

async function loadConfig() {
    try {
        const response = await fetch('/api/config');
        const data = await response.json();
        
        document.getElementById('serverAddress').textContent = 
            `${data.server.host}:${data.server.port}`;
        document.getElementById('serverVersion').textContent = 
            data.server.version || 'Auto-detect';
        document.getElementById('botCount').textContent = 
            data.settings.botSettings.botCount;
        document.getElementById('botBehavior').textContent = 
            data.settings.behaviorSettings.defaultBehavior;
        document.getElementById('spawnDelay').textContent = 
            `${data.settings.botSettings.spawnDelay}ms`;
        document.getElementById('maxRetries').textContent = 
            data.settings.botSettings.maxRetries;
    } catch (error) {
        console.error('Failed to load config:', error);
    }
}

socket.on('connect', () => {
    const statusBadge = document.getElementById('connectionStatus');
    statusBadge.classList.remove('disconnected');
    statusBadge.querySelector('.status-text').textContent = 'Connected';
    addLog('Connected to monitoring server', 'success');
});

socket.on('disconnect', () => {
    const statusBadge = document.getElementById('connectionStatus');
    statusBadge.classList.add('disconnected');
    statusBadge.querySelector('.status-text').textContent = 'Disconnected';
    addLog('Disconnected from monitoring server', 'error');
});

socket.on('initial-stats', (stats) => {
    updateStats(stats);
    addLog('Received initial statistics', 'success');
});

socket.on('stats-update', (stats) => {
    updateStats(stats);
});

socket.on('bots-update', (bots) => {
    updateBotsList(bots);
});

document.addEventListener('DOMContentLoaded', () => {
    loadConfig();
    
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    script.onload = () => {
        initChart();
    };
    document.head.appendChild(script);
    
    addLog('Dashboard initialized', 'success');
});
