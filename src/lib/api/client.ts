import { APIError, NetworkError, isAPIError } from '~/lib/utils/errors';

export interface RequestConfig extends RequestInit {
  timeout?: number;
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

const DEFAULT_TIMEOUT = 30000;

export async function fetchAPI<T>(
  endpoint: string,
  options: RequestConfig = {}
): Promise<T> {
  const { timeout = DEFAULT_TIMEOUT, ...fetchOptions } = options;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(endpoint, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
    });

    clearTimeout(timeoutId);

    const data = (await response.json()) as APIResponse<T>;

    if (!response.ok) {
      throw new APIError(
        data.error ?? `HTTP error ${response.status}`,
        response.status
      );
    }

    if (data.success === false) {
      throw new APIError(data.error ?? 'Request failed', response.status);
    }

    if (data.data === undefined) {
      console.error('[API Client] Response data is undefined:', { endpoint, response: data });
      throw new APIError('Invalid API response: data is undefined', 500);
    }

    return data.data;
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new APIError('Request timeout', 408, 'TIMEOUT');
    }
    
    if (isAPIError(error)) {
      throw error;
    }
    
    if (error instanceof TypeError) {
      throw new NetworkError('Failed to connect to server');
    }
    
    throw error;
  }
}

export function createRequestInit<T>(body?: T): RequestInit {
  return {
    method: body ? 'POST' : 'GET',
    body: body ? JSON.stringify(body) : undefined,
  };
}

export function createPATCHInit<T>(body?: Partial<T>): RequestInit {
  return {
    method: 'PATCH',
    body: body ? JSON.stringify(body) : undefined,
  };
}

export function createDELETEInit(): RequestInit {
  return {
    method: 'DELETE',
  };
}

export function isSuccessResponse<T>(response: APIResponse<T>): response is APIResponse<T> & { data: T } {
  return response.success === true && response.data !== undefined;
}
