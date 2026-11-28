class CustomAPIError extends Error {
  constructor(msg, status, next) {
    super(msg);
    this.statusCode = status;
    if (!next) return;
    next({ message: msg });
  }
}

module.exports = CustomAPIError;
