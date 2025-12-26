import { ApiRequest, ApiResponse, Header, QueryParam, FormField } from '../types';

export const buildUrl = (baseUrl: string, queryParams: QueryParam[]): string => {
  const url = new URL(baseUrl);
  
  queryParams
    .filter(param => param.enabled && param.key.trim())
    .forEach(param => {
      url.searchParams.append(param.key.trim(), param.value);
    });
  
  return url.toString();
};

export const buildHeaders = (headers: Header[], auth: ApiRequest['auth']): Record<string, string> => {
  const headerMap: Record<string, string> = {};
  
  headers
    .filter(header => header.enabled && header.key.trim())
    .forEach(header => {
      headerMap[header.key.trim()] = header.value;
    });
  
  if (auth.enabled && auth.type !== 'none') {
    if (auth.type === 'bearer' && auth.token.trim()) {
      headerMap['Authorization'] = `Bearer ${auth.token.trim()}`;
    } else if (auth.type === 'custom' && auth.headerName.trim() && auth.token.trim()) {
      headerMap[auth.headerName.trim()] = auth.token.trim();
    }
  }
  
  return headerMap;
};

export const buildBody = (request: ApiRequest): string | FormData | null => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    return null;
  }
  
  switch (request.bodyType) {
    case 'json':
      return request.body || null;
    
    case 'raw':
      return request.body || null;
    
    case 'x-www-form-urlencoded':
      const urlencoded = new URLSearchParams();
      request.formData
        .filter(field => field.enabled && field.key.trim())
        .forEach(field => {
          urlencoded.append(field.key.trim(), field.value);
        });
      return urlencoded.toString();
    
    case 'form-data':
      const formData = new FormData();
      request.formData
        .filter(field => field.enabled && field.key.trim())
        .forEach(field => {
          formData.append(field.key.trim(), field.value);
        });
      return formData;
    
    default:
      return null;
  }
};

export const executeRequest = async (request: ApiRequest): Promise<ApiResponse> => {
  const startTime = Date.now();
  
  try {
    const url = buildUrl(request.url, request.queryParams);
    const headers = buildHeaders(request.headers, request.auth);
    const body = buildBody(request);
    
    if (request.bodyType === 'json' && body && typeof body === 'string') {
      headers['Content-Type'] = 'application/json';
    } else if (request.bodyType === 'x-www-form-urlencoded') {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }
    
    const response = await fetch(url, {
      method: request.method,
      headers,
      body: body as BodyInit,
    });
    
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });
    
    const responseBody = await response.text();
    const responseTime = Date.now() - startTime;
    
    return {
      id: crypto.randomUUID(),
      requestId: request.id,
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      body: responseBody,
      responseTime,
      timestamp: Date.now(),
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    return {
      id: crypto.randomUUID(),
      requestId: request.id,
      status: 0,
      statusText: 'Network Error',
      headers: {},
      body: '',
      responseTime,
      timestamp: Date.now(),
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

export const formatJson = (text: string): string => {
  try {
    const parsed = JSON.parse(text);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return text;
  }
};

export const isJsonString = (text: string): boolean => {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
};