const cacheStore = new Map();

export const cacheMiddleware = (ttlSeconds = 30) => {
  return (req, res, next) => {
    if (req.method !== 'GET') return next();

    const start = performance.now();
    const key = req.originalUrl;
    const cached = cacheStore.get(key);

    if (cached && cached.expiresAt > Date.now()) {
      const duration = (performance.now() - start).toFixed(2);
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('X-Response-Time', `${duration}ms`);
      return res.status(200).json(cached.data);
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200) {
        cacheStore.set(key, {
          data: body,
          expiresAt: Date.now() + ttlSeconds * 1000,
        });
      }
      const duration = (performance.now() - start).toFixed(2);
      res.setHeader('X-Cache', 'MISS');
      res.setHeader('X-Response-Time', `${duration}ms`);
      return originalJson(body);
    };

    next();
  };
};

export const limpiarCache = () => cacheStore.clear();