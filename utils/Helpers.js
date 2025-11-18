export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function generateBotName(prefix, index) {
  const paddedIndex = String(index).padStart(4, '0');
  return `${prefix}_${paddedIndex}`;
}

export function formatUptime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

export function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

export function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

export function calculateSuccessRate(successful, total) {
  if (total === 0) return 0;
  return Math.round((successful / total) * 100);
}

export function isValidMinecraftVersion(version) {
  const versionPattern = /^\d+\.\d+(\.\d+)?$/;
  return versionPattern.test(version);
}

export function sanitizeInput(input) {
  return input.toString().replace(/[^\w\s.-]/gi, '');
}

export class RateLimiter {
  constructor(maxOps, timeWindow) {
    this.maxOps = maxOps;
    this.timeWindow = timeWindow;
    this.operations = [];
  }

  async execute(operation) {
    const now = Date.now();
    this.operations = this.operations.filter(op => now - op < this.timeWindow);

    if (this.operations.length >= this.maxOps) {
      const oldestOp = this.operations[0];
      const waitTime = this.timeWindow - (now - oldestOp);
      await delay(waitTime);
      return this.execute(operation);
    }

    this.operations.push(now);
    return operation();
  }
}
