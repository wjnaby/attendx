/**
 * Helper Utilities
 */

/**
 * Create a standardized error with status code
 */
const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Paginate results helper
 */
const paginate = (page = 1, limit = 20) => ({
  limit: Math.min(parseInt(limit), 100),
  offset: (Math.max(parseInt(page), 1) - 1) * Math.min(parseInt(limit), 100),
});

/**
 * Format response
 */
const formatResponse = (data, message = 'Success') => ({
  success: true,
  message,
  data,
  timestamp: new Date().toISOString(),
});

module.exports = { createError, paginate, formatResponse };
