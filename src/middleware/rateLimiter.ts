// Rate Limiter Middleware
// VeritasChain Standards Organization (VSO)

import rateLimit, { AugmentedRequest } from 'express-rate-limit';

/**
 * API全体に適用するレート制限
 * IPv4アドレスまたはネイティブIPv6 /56単位で60リクエスト/分
 */
export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1分間
  max: 60, // IPv4 address or native IPv6 /56
  ipv6Subnet: 56,
  standardHeaders: true, // Rate-Limit-* ヘッダーを返す
  legacyHeaders: false, // X-RateLimit-* ヘッダーを無効化
  message: {
    error: 'rate_limit_exceeded',
    message: 'Too many requests for this client address or IPv6 subnet, please try again later'
  },
  handler: (req, res) => {
    res.status(429).json({
      error: 'rate_limit_exceeded',
      message: 'Too many requests for this client address or IPv6 subnet, please try again later',
      retry_after: (req as AugmentedRequest).rateLimit?.resetTime || 'unknown'
    });
  }
});

/**
 * より厳しいレート制限（将来の機密エンドポイント用）
 */
export const strictLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 10,
  ipv6Subnet: 56,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'rate_limit_exceeded',
    message: 'Rate limit exceeded for sensitive endpoint'
  }
});
