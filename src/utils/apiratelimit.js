// middleware/rateLimit.js
const rateLimit = require('express-rate-limit');
const { ipWhitelist } = require('./apiwhitelist');

// Create a rate limiter middleware
const createRateLimiter = (options = {}) => {
  const defaultOptions = {
    windowMs: 15 * 60 * 1000, 
    max: 100,
    standardHeaders: true,
    legacyHeaders: false, 
    message: 'Too many requests from this IP, please try again later',
    skip: (req, res) => ipWhitelist.includes(req.ip)
  };

  return rateLimit({
    ...defaultOptions,
    ...options
  });
};

const apiLimiter = createRateLimiter();

const authLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts, please try again later'
});

module.exports = {
  apiLimiter,
  authLimiter,
  createRateLimiter
};