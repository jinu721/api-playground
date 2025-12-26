import { AppState, Collection, ApiRequest, ApiResponse, SavedPayload, AppError } from '../types';

const STORAGE_KEY = 'api-playground-data';

const defaultState: AppState = {
  collections: [
    {
      id: 'sample-collection',
      name: 'Sample APIs',
      description: 'Example API requests to get you started',
      color: '#3b82f6',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
  ],
  requests: [
    {
      id: 'sample-get',
      name: 'Get Posts',
      method: 'GET',
      url: 'https://jsonplaceholder.typicode.com/posts',
      headers: [],
      queryParams: [],
      bodyType: 'json',
      body: '',
      formData: [],
      auth: {
        type: 'none',
        token: '',
        headerName: '',
        enabled: false,
      },
      collectionId: 'sample-collection',
      notes: 'Fetch a list of sample posts from JSONPlaceholder API',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'sample-post',
      name: 'Create Post',
      method: 'POST',
      url: 'https://jsonplaceholder.typicode.com/posts',
      headers: [
        {
          id: 'header-1',
          key: 'Content-Type',
          value: 'application/json',
          enabled: true,
        }
      ],
      queryParams: [],
      bodyType: 'json',
      body: JSON.stringify({
        title: 'My New Post',
        body: 'This is the content of my new post',
        userId: 1
      }, null, 2),
      formData: [],
      auth: {
        type: 'none',
        token: '',
        headerName: '',
        enabled: false,
      },
      collectionId: 'sample-collection',
      notes: 'Create a new post using JSONPlaceholder API',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
  ],
  responses: [],
  savedPayloads: [],
  errors: [],
  activeRequestId: 'sample-get',
  activeCollectionId: 'sample-collection',
  theme: 'light',
  sidebarCollapsed: false,
};

export const loadState = (): AppState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultState;
    
    const parsed = JSON.parse(stored);
    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
};

export const saveState = (state: AppState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save state:', error);
  }
};

export const exportData = (): string => {
  const state = loadState();
  return JSON.stringify(state, null, 2);
};

export const importData = (data: string): AppState => {
  try {
    const parsed = JSON.parse(data);
    const newState = { ...defaultState, ...parsed };
    saveState(newState);
    return newState;
  } catch {
    throw new Error('Invalid data format');
  }
};

export const clearAllData = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};