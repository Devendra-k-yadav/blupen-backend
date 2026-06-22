const ipWhitelist = [
    '127.0.0.1',             
    '::1',                   
    '192.168.1.1',
  ];
  

  const ipWhitelistMiddleware = (req, res, next) => {
    const clientIp = req.ip;
    
    if (ipWhitelist.includes(clientIp)) {
      return next();
    }
    
    
    const isInSubnet = ipWhitelist.some(whitelistedIp => 
      clientIp.startsWith(whitelistedIp.replace(/\.\d+$/, '.'))
    );
    
    if (isInSubnet) {
      return next();
    }
    

    return res.status(403).json({
      success: false,
      message: 'Access denied: Your IP is not whitelisted'
    });
  };
  
  module.exports = {
    ipWhitelist,
    ipWhitelistMiddleware
  };