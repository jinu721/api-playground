export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export type BodyType = 'json' | 'form-data' | 'x-www-form-urlencoded' | 'raw';

export interface Header {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface QueryParam {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface FormField {
  id: string;
  key: string;
  value: string;
  type: 'text' | 'file';
  enabled: boolean;
}

export interface AuthConfig {
  type: 'bearer' | 'custom' | 'none';
  token: string;
  headerName: string;
  enabled: boolean;
}

export interface ApiRequest {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  headers: Header[];
  queryParams: QueryParam[];
  bodyType: BodyType;
  body: string;
  formData: FormField[];
  auth: AuthConfig;
  collectionId: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface ApiResponse {
  id: string;
  requestId: string;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  responseTime: number;
  timestamp: number;
  error?: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: number;
  updatedAt: number;
}

export interface SavedPayload {
  id: string;
  requestId: string;
  name: string;
  bodyType: BodyType;
  content: string;
  createdAt: number;
}

export interface AppError {
  id: string;
  requestId: string;
  message: string;
  status?: number;
  timestamp: number;
}

export interface AppState {
  collections: Collection[];
  requests: ApiRequest[];
  responses: ApiResponse[];
  savedPayloads: SavedPayload[];
  errors: AppError[];
  activeRequestId: string | null;
  activeCollectionId: string | null;
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
}