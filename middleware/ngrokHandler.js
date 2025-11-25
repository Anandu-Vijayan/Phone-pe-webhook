/**
 * Middleware to handle ngrok-specific requirements
 * Ngrok free tier requires ngrok-skip-browser-warning header for API requests
 */
const ngrokHandler = (req, res, next) => {
  // Set ngrok-skip-browser-warning header in response
  // This helps bypass ngrok's browser warning page for API requests
  res.setHeader('ngrok-skip-browser-warning', 'true');
  
  // Log ngrok requests for debugging
  if (req.headers.host && req.headers.host.includes('ngrok')) {
    req.isNgrok = true;
  }
  
  next();
};

module.exports = ngrokHandler;

