import jwt from 'jsonwebtoken';
import { jwtConfig, serverConfig } from '../../config/index.js';

export const signAuthToken = (payload) => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn,
  });
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, jwtConfig.secret);
};

export const getAuthCookieOptions = () => ({
  httpOnly: true,
  sameSite: serverConfig.nodeEnv === 'production' ? 'none' : 'lax',
  secure: serverConfig.nodeEnv === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});
