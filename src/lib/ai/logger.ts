function redact(obj: Record<string, unknown>, keys: string[]): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (keys.includes(key.toLowerCase())) {
      result[key] = "[REDACTED]";
    } else if (typeof value === "object" && value !== null) {
      result[key] = redact(value as Record<string, unknown>, keys);
    } else {
      result[key] = value;
    }
  }
  return result;
}

export function truncate(data: unknown, maxLength: number = 500): string {
  if (data === null || data === undefined) {
    return String(data);
  }
  
  const str = typeof data === "string" ? data : JSON.stringify(data, null, 2);
  
  if (str.length <= maxLength) {
    return str;
  }
  
  return str.slice(0, maxLength) + "... [truncated]";
}

export function logAI(
  provider: string,
  method: string,
  request: unknown,
  response: unknown,
  duration: number,
  error?: Error
): void {
  const prefix = `[AI] [${provider}] ${method}`;
  
  if (error) {
    console.log(`${prefix} - Request:`, request);
    console.error(`${prefix} - Error (${duration}ms):`, error.message);
    return;
  }
  
  console.log(`${prefix} - Request:`, request);
  console.log(`${prefix} - Response (${duration}ms):`, truncate(response));
}
