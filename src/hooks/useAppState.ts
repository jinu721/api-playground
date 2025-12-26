import { useState, useEffect, useCallback } from 'react';
import { AppState, Collection, ApiRequest, ApiResponse, SavedPayload, AppError } from '../types';
import { loadState, saveState } from '../utils/storage';
import { generateId } from '../utils/drag';

export const useAppState = () => {
  const [state, setState] = useState<AppState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    setState(updater);
  }, []);

  const createCollection = useCallback((name: string, description: string = '', color: string = '#3b82f6') => {
    const collection: Collection = {
      id: generateId(),
      name,
      description,
      color,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    updateState(prev => ({
      ...prev,
      collections: [...prev.collections, collection],
      activeCollectionId: collection.id,
    }));

    return collection.id;
  }, [updateState]);

  const updateCollection = useCallback((id: string, updates: Partial<Collection>) => {
    updateState(prev => ({
      ...prev,
      collections: prev.collections.map(col =>
        col.id === id ? { ...col, ...updates, updatedAt: Date.now() } : col
      ),
    }));
  }, [updateState]);

  const deleteCollection = useCallback((id: string) => {
    updateState(prev => ({
      ...prev,
      collections: prev.collections.filter(col => col.id !== id),
      requests: prev.requests.filter(req => req.collectionId !== id),
      activeCollectionId: prev.activeCollectionId === id ? null : prev.activeCollectionId,
    }));
  }, [updateState]);

  const createRequest = useCallback((collectionId: string, name: string = 'New Request') => {
    const request: ApiRequest = {
      id: generateId(),
      name,
      method: 'GET',
      url: '',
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
      collectionId,
      notes: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    updateState(prev => ({
      ...prev,
      requests: [...prev.requests, request],
      activeRequestId: request.id,
    }));

    return request.id;
  }, [updateState]);

  const updateRequest = useCallback((id: string, updates: Partial<ApiRequest>) => {
    updateState(prev => ({
      ...prev,
      requests: prev.requests.map(req =>
        req.id === id ? { ...req, ...updates, updatedAt: Date.now() } : req
      ),
    }));
  }, [updateState]);

  const deleteRequest = useCallback((id: string) => {
    updateState(prev => ({
      ...prev,
      requests: prev.requests.filter(req => req.id !== id),
      responses: prev.responses.filter(res => res.requestId !== id),
      savedPayloads: prev.savedPayloads.filter(payload => payload.requestId !== id),
      errors: prev.errors.filter(error => error.requestId !== id),
      activeRequestId: prev.activeRequestId === id ? null : prev.activeRequestId,
    }));
  }, [updateState]);

  const addResponse = useCallback((response: ApiResponse) => {
    updateState(prev => ({
      ...prev,
      responses: [response, ...prev.responses.filter(res => res.requestId !== response.requestId)],
    }));
  }, [updateState]);

  const addError = useCallback((error: AppError) => {
    updateState(prev => ({
      ...prev,
      errors: [error, ...prev.errors],
    }));
  }, [updateState]);

  const savePayload = useCallback((requestId: string, name: string, bodyType: ApiRequest['bodyType'], content: string) => {
    const payload: SavedPayload = {
      id: generateId(),
      requestId,
      name,
      bodyType,
      content,
      createdAt: Date.now(),
    };

    updateState(prev => ({
      ...prev,
      savedPayloads: [...prev.savedPayloads, payload],
    }));
  }, [updateState]);

  const deletePayload = useCallback((id: string) => {
    updateState(prev => ({
      ...prev,
      savedPayloads: prev.savedPayloads.filter(payload => payload.id !== id),
    }));
  }, [updateState]);

  const setActiveRequest = useCallback((id: string | null) => {
    updateState(prev => ({ ...prev, activeRequestId: id }));
  }, [updateState]);

  const setActiveCollection = useCallback((id: string | null) => {
    updateState(prev => ({ ...prev, activeCollectionId: id }));
  }, [updateState]);

  const toggleTheme = useCallback(() => {
    updateState(prev => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, [updateState]);

  const toggleSidebar = useCallback(() => {
    updateState(prev => ({
      ...prev,
      sidebarCollapsed: !prev.sidebarCollapsed,
    }));
  }, [updateState]);

  const moveRequest = useCallback((requestId: string, targetCollectionId: string) => {
    updateState(prev => ({
      ...prev,
      requests: prev.requests.map(req =>
        req.id === requestId ? { ...req, collectionId: targetCollectionId, updatedAt: Date.now() } : req
      ),
    }));
  }, [updateState]);

  return {
    state,
    createCollection,
    updateCollection,
    deleteCollection,
    createRequest,
    updateRequest,
    deleteRequest,
    addResponse,
    addError,
    savePayload,
    deletePayload,
    setActiveRequest,
    setActiveCollection,
    toggleTheme,
    toggleSidebar,
    moveRequest,
  };
};