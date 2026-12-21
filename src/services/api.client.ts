import { sistema, tr } from '../presentacion/idioma';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('apparca_admin_token');
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return {} as T;
  }

  let data: any = null;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      (typeof data === 'string' && data) ||
      tr('api.error', { v0: response.status, v1: response.statusText });

    const formattedMessage = Array.isArray(errorMsg) ? errorMsg.join(', ') : String(errorMsg);

    if (response.status === 401 || response.status === 403) {
      if (endpoint !== '/auth/login') {
        // Token inválido o sin permisos
        localStorage.removeItem('apparca_admin_token');
        localStorage.removeItem('apparca_admin_user');
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }

    throw new ApiError(sistema(formattedMessage, data?.codigoMensaje), response.status, data);
  }

  return data as T;
}
