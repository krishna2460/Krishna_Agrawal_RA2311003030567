const fs = require('fs');
const path = require('path');

const logFilePath = path.join(__dirname, '..', 'server.log');

// Core logging function
function log(message, level = 'INFO') {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level}] ${message}\n`;
  
  // Append to file synchronously to ensure logs are written
  fs.appendFileSync(logFilePath, logMessage, 'utf8');
}

// Logging middleware for Express
const loggerMiddleware = (req, res, next) => {
  log(`${req.method} ${req.url}`, 'INFO');
  next();
};

module.exports = { log, loggerMiddleware };