import React, { useState, useCallback, useMemo } from 'react';
import { ApiRequest, HttpMethod, BodyType, Header, QueryParam, FormField, SavedPayload } from '../../types';
import { Button } from '../Button/Button';
import { Input, Textarea, Select } from '../Input/Input';
import { SendIcon, PlusIcon, XIcon, SaveIcon, DocumentIcon } from '../Icons';
import { generateId, getDragData } from '../../utils/drag';
import { buildUrl } from '../../utils/api';
import styles from './RequestEditor.module.css';

interface RequestEditorProps {
  request: ApiRequest | null;
  savedPayloads: SavedPayload[];
  onUpdateRequest: (id: string, updates: Partial<ApiRequest>) => void;
  onExecuteRequest: (request: ApiRequest) => Promise<void>;
  onSavePayload: (requestId: string, name: string, bodyType: BodyType, content: string) => void;
  onDeletePayload: (id: string) => void;
}

type TabType = 'params' | 'headers' | 'body' | 'auth' | 'notes';

export const RequestEditor: React.FC<RequestEditorProps> = ({
  request,
  savedPayloads,
  onUpdateRequest,
  onExecuteRequest,
  onSavePayload,
  onDeletePayload,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('params');
  const [isExecuting, setIsExecuting] = useState(false);
  const [dropZoneActive, setDropZoneActive] = useState(false);

  const updateRequest = useCallback((updates: Partial<ApiRequest>) => {
    if (request) {
      onUpdateRequest(request.id, updates);
    }
  }, [request, onUpdateRequest]);

  // Build the full URL with query parameters in real-time
  const fullUrl = useMemo(() => {
    if (!request || !request.url.trim()) return '';
    
    try {
      return buildUrl(request.url, request.queryParams);
    } catch {
      // If URL is invalid, just return the base URL
      return request.url;
    }
  }, [request?.url, request?.queryParams]);

  const handleExecute = async () => {
    if (!request || isExecuting) return;
    
    setIsExecuting(true);
    try {
      await onExecuteRequest(request);
    } finally {
      setIsExecuting(false);
    }
  };

  const addQueryParam = () => {
    if (!request) return;
    const newParam: QueryParam = {
      id: generateId(),
      key: '',
      value: '',
      enabled: true,
    };
    updateRequest({
      queryParams: [...request.queryParams, newParam],
    });
  };

  const updateQueryParam = (id: string, updates: Partial<QueryParam>) => {
    if (!request) return;
    updateRequest({
      queryParams: request.queryParams.map(param =>
        param.id === id ? { ...param, ...updates } : param
      ),
    });
  };

  const removeQueryParam = (id: string) => {
    if (!request) return;
    updateRequest({
      queryParams: request.queryParams.filter(param => param.id !== id),
    });
  };

  const addHeader = () => {
    if (!request) return;
    const newHeader: Header = {
      id: generateId(),
      key: '',
      value: '',
      enabled: true,
    };
    updateRequest({
      headers: [...request.headers, newHeader],
    });
  };

  const updateHeader = (id: string, updates: Partial<Header>) => {
    if (!request) return;
    updateRequest({
      headers: request.headers.map(header =>
        header.id === id ? { ...header, ...updates } : header
      ),
    });
  };

  const removeHeader = (id: string) => {
    if (!request) return;
    updateRequest({
      headers: request.headers.filter(header => header.id !== id),
    });
  };

  const addFormField = () => {
    if (!request) return;
    const newField: FormField = {
      id: generateId(),
      key: '',
      value: '',
      type: 'text',
      enabled: true,
    };
    updateRequest({
      formData: [...request.formData, newField],
    });
  };

  const updateFormField = (id: string, updates: Partial<FormField>) => {
    if (!request) return;
    updateRequest({
      formData: request.formData.map(field =>
        field.id === id ? { ...field, ...updates } : field
      ),
    });
  };

  const removeFormField = (id: string) => {
    if (!request) return;
    updateRequest({
      formData: request.formData.filter(field => field.id !== id),
    });
  };

  const handleSavePayload = () => {
    if (!request) return;
    const name = prompt('Payload name:');
    if (name?.trim()) {
      const content = request.bodyType === 'form-data' || request.bodyType === 'x-www-form-urlencoded'
        ? JSON.stringify(request.formData)
        : request.body;
      onSavePayload(request.id, name.trim(), request.bodyType, content);
    }
  };

  const handleLoadPayload = (payload: SavedPayload) => {
    if (!request) return;
    
    if (payload.bodyType === 'form-data' || payload.bodyType === 'x-www-form-urlencoded') {
      try {
        const formData = JSON.parse(payload.content);
        updateRequest({
          bodyType: payload.bodyType,
          formData,
        });
      } catch {
        updateRequest({
          bodyType: payload.bodyType,
          body: payload.content,
        });
      }
    } else {
      updateRequest({
        bodyType: payload.bodyType,
        body: payload.content,
      });
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDropZoneActive(false);
    
    const dragData = getDragData(event);
    if (dragData?.type === 'payload' && request) {
      const payload = savedPayloads.find(p => p.id === dragData.id);
      if (payload) {
        handleLoadPayload(payload);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setDropZoneActive(true);
  };

  const handleDragLeave = () => {
    setDropZoneActive(false);
  };

  if (!request) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>
          <DocumentIcon size={48} />
        </div>
        <h2 className={styles.emptyTitle}>Select a request to get started</h2>
        <p className={styles.emptyDescription}>
          Choose a request from the sidebar or create a new one to start testing your APIs
        </p>
      </div>
    );
  }

  const requestPayloads = savedPayloads.filter(p => p.requestId === request.id);

  return (
    <div className={styles.editor}>
      <div className={styles.header}>
        <Input
          className={styles.titleInput}
          value={request.name}
          onChange={(e) => updateRequest({ name: e.target.value })}
          placeholder="Request name"
        />
        <Button variant="secondary" onClick={handleSavePayload}>
          <SaveIcon size={14} />
          Save Payload
        </Button>
      </div>

      <div className={styles.content}>
        <div className={styles.requestSection}>
          <div className={styles.urlSection}>
            <div className={styles.urlRow}>
              <Select
                className={styles.methodSelect}
                value={request.method}
                onChange={(e) => updateRequest({ method: e.target.value as HttpMethod })}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
                <option value="HEAD">HEAD</option>
                <option value="OPTIONS">OPTIONS</option>
              </Select>
            </div>
            <div className={styles.urlDisplay}>
              <Input
                className={styles.urlInput}
                value={request.url}
                onChange={(e) => updateRequest({ url: e.target.value })}
                placeholder="Enter request URL (e.g., https://api.example.com/users)"
              />
              {fullUrl !== request.url && (
                <div className={styles.fullUrlPreview}>
                  <span className={styles.previewLabel}>Full URL:</span>
                  <code className={styles.previewUrl}>{fullUrl}</code>
                </div>
              )}
            </div>
            <div className={styles.actionRow}>
              <Button
                className={styles.sendButton}
                onClick={handleExecute}
                disabled={isExecuting || !request.url.trim()}
              >
                <SendIcon size={14} />
                {isExecuting ? 'Sending...' : 'Send'}
              </Button>
            </div>
          </div>
        </div>

        <div className={styles.tabs}>
          {(['params', 'headers', 'body', 'auth', 'notes'] as TabType[]).map(tab => (
            <button
              key={tab}
              className={`${styles.tab} ${activeTab === tab ? styles.active : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className={styles.tabContent}>
          {activeTab === 'params' && (
            <div className={styles.paramSection}>
              <div className={styles.paramHeader}>
                <h3 className={styles.paramTitle}>Query Parameters</h3>
                <Button size="small" variant="ghost" onClick={addQueryParam}>
                  <PlusIcon size={12} />
                  Add Parameter
                </Button>
              </div>
              <div className={styles.paramList}>
                {request.queryParams.map(param => (
                  <div key={param.id} className={styles.paramRow}>
                    <input
                      type="checkbox"
                      className={styles.paramCheckbox}
                      checked={param.enabled}
                      onChange={(e) => updateQueryParam(param.id, { enabled: e.target.checked })}
                    />
                    <Input
                      className={styles.paramKey}
                      value={param.key}
                      onChange={(e) => updateQueryParam(param.id, { key: e.target.value })}
                      placeholder="Key"
                    />
                    <Input
                      className={styles.paramValue}
                      value={param.value}
                      onChange={(e) => updateQueryParam(param.id, { value: e.target.value })}
                      placeholder="Value"
                    />
                    <button
                      className={styles.removeButton}
                      onClick={() => removeQueryParam(param.id)}
                    >
                      <XIcon size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'headers' && (
            <div className={styles.paramSection}>
              <div className={styles.paramHeader}>
                <h3 className={styles.paramTitle}>Headers</h3>
                <Button size="small" variant="ghost" onClick={addHeader}>
                  <PlusIcon size={12} />
                  Add Header
                </Button>
              </div>
              <div className={styles.paramList}>
                {request.headers.map(header => (
                  <div key={header.id} className={styles.paramRow}>
                    <input
                      type="checkbox"
                      className={styles.paramCheckbox}
                      checked={header.enabled}
                      onChange={(e) => updateHeader(header.id, { enabled: e.target.checked })}
                    />
                    <Input
                      className={styles.paramKey}
                      value={header.key}
                      onChange={(e) => updateHeader(header.id, { key: e.target.value })}
                      placeholder="Header name"
                    />
                    <Input
                      className={styles.paramValue}
                      value={header.value}
                      onChange={(e) => updateHeader(header.id, { value: e.target.value })}
                      placeholder="Header value"
                    />
                    <button
                      className={styles.removeButton}
                      onClick={() => removeHeader(header.id)}
                    >
                      <XIcon size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'body' && (
            <div className={styles.bodySection}>
              <div className={styles.bodyTypeSelector}>
                {(['json', 'raw', 'form-data', 'x-www-form-urlencoded'] as BodyType[]).map(type => (
                  <button
                    key={type}
                    className={`${styles.bodyTypeButton} ${request.bodyType === type ? styles.active : ''}`}
                    onClick={() => updateRequest({ bodyType: type })}
                  >
                    {type === 'x-www-form-urlencoded' ? 'URL Encoded' : type.toUpperCase()}
                  </button>
                ))}
              </div>

              {(request.bodyType === 'json' || request.bodyType === 'raw') && (
                <div
                  className={`${styles.dropZone} ${dropZoneActive ? styles.active : ''}`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                >
                  <Textarea
                    className={styles.bodyEditor}
                    value={request.body}
                    onChange={(e) => updateRequest({ body: e.target.value })}
                    placeholder={`Enter ${request.bodyType} content`}
                  />
                </div>
              )}

              {(request.bodyType === 'form-data' || request.bodyType === 'x-www-form-urlencoded') && (
                <div className={styles.paramSection}>
                  <div className={styles.paramHeader}>
                    <h3 className={styles.paramTitle}>Form Fields</h3>
                    <Button size="small" variant="ghost" onClick={addFormField}>
                      <PlusIcon size={12} />
                      Add Field
                    </Button>
                  </div>
                  <div className={styles.paramList}>
                    {request.formData.map(field => (
                      <div key={field.id} className={styles.paramRow}>
                        <input
                          type="checkbox"
                          className={styles.paramCheckbox}
                          checked={field.enabled}
                          onChange={(e) => updateFormField(field.id, { enabled: e.target.checked })}
                        />
                        <Input
                          className={styles.paramKey}
                          value={field.key}
                          onChange={(e) => updateFormField(field.id, { key: e.target.value })}
                          placeholder="Field name"
                        />
                        <Input
                          className={styles.paramValue}
                          value={field.value}
                          onChange={(e) => updateFormField(field.id, { value: e.target.value })}
                          placeholder="Field value"
                        />
                        <button
                          className={styles.removeButton}
                          onClick={() => removeFormField(field.id)}
                        >
                          <XIcon size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {requestPayloads.length > 0 && (
                <div className={styles.payloadList}>
                  <h4>Saved Payloads</h4>
                  {requestPayloads.map(payload => (
                    <div
                      key={payload.id}
                      className={styles.payloadItem}
                      onClick={() => handleLoadPayload(payload)}
                    >
                      <span className={styles.payloadName}>{payload.name}</span>
                      <div className={styles.payloadActions}>
                        <button
                          className={styles.removeButton}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeletePayload(payload.id);
                          }}
                        >
                          <XIcon size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'auth' && (
            <div className={styles.authSection}>
              <div className={styles.authType}>
                <input
                  type="checkbox"
                  checked={request.auth.enabled}
                  onChange={(e) => updateRequest({
                    auth: { ...request.auth, enabled: e.target.checked }
                  })}
                />
                <Select
                  value={request.auth.type}
                  onChange={(e) => updateRequest({
                    auth: { ...request.auth, type: e.target.value as 'bearer' | 'custom' | 'none' }
                  })}
                >
                  <option value="none">No Auth</option>
                  <option value="bearer">Bearer Token</option>
                  <option value="custom">Custom Header</option>
                </Select>
              </div>

              {request.auth.enabled && request.auth.type !== 'none' && (
                <div className={styles.authFields}>
                  {request.auth.type === 'custom' && (
                    <div className={styles.authField}>
                      <label className={styles.authLabel}>Header Name</label>
                      <Input
                        value={request.auth.headerName}
                        onChange={(e) => updateRequest({
                          auth: { ...request.auth, headerName: e.target.value }
                        })}
                        placeholder="Authorization"
                      />
                    </div>
                  )}
                  <div className={styles.authField}>
                    <label className={styles.authLabel}>Token</label>
                    <Input
                      value={request.auth.token}
                      onChange={(e) => updateRequest({
                        auth: { ...request.auth, token: e.target.value }
                      })}
                      placeholder="Enter token"
                      type="password"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'notes' && (
            <div className={styles.notesSection}>
              <Textarea
                className={styles.notesEditor}
                value={request.notes}
                onChange={(e) => updateRequest({ notes: e.target.value })}
                placeholder="Add notes about this request..."
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};