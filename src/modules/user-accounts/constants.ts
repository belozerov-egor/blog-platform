//TODO: move to env. will be in the following lessons
export const ACCESS_TOKEN_SECRET = 'access-token-secret';
export const REFRESH_TOKEN_SECRET = 'refresh-token-secret';

export const ACCESS_TOKEN_EXPIRES_IN = '10s';
export const REFRESH_TOKEN_EXPIRES_IN = '20s';

//ограничение количества запросов: 5 запросов за 10 секунд с одного ip
export const AUTH_THROTTLE_LIMIT = 5;
export const AUTH_THROTTLE_TTL = 10_000;
