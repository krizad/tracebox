export const REDACTED_VALUE = '<REDACTED>';

export const SENSITIVE_HEADERS = [
  'authorization',
  'cookie',
  'set-cookie',
  'x-api-key',
  'x-auth-token',
  'proxy-authorization',
] as const;

export const SENSITIVE_KEY_FRAGMENTS = [
  'password',
  'passwd',
  'pwd',
  'token',
  'secret',
  'api_key',
  'apikey',
  'credit_card',
  'creditcard',
  'card_number',
  'cvv',
  'otp',
  'ssn',
  'pin',
] as const;

export const JWT_PATTERN = /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;
export const BEARER_PATTERN = /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi;
