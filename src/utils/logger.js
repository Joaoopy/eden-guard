const colors = {
  reset: "\x1b[0m",
  info: "\x1b[36m",   // cyan
  warn: "\x1b[33m",   // amarelo
  error: "\x1b[31m",  // vermelho
  success: "\x1b[32m" // verde
};

function timestamp() {
  return new Date().toLocaleString("pt-BR");
}

const logger = {
  info: (msg, ...args) =>
    console.log(`${colors.info}[INFO]${colors.reset} [${timestamp()}] ${msg}`, ...args),
  warn: (msg, ...args) =>
    console.warn(`${colors.warn}[WARN]${colors.reset} [${timestamp()}] ${msg}`, ...args),
  error: (msg, ...args) =>
    console.error(`${colors.error}[ERROR]${colors.reset} [${timestamp()}] ${msg}`, ...args),
  success: (msg, ...args) =>
    console.log(`${colors.success}[OK]${colors.reset} [${timestamp()}] ${msg}`, ...args),
};

module.exports = logger;
