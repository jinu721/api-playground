import React, { useState } from 'react';
import { ApiResponse } from '../../types';
import { formatJson, isJsonString } from '../../utils/api';
import { NetworkIcon, ClockIcon, AlertIcon, CodeIcon, LayersIcon, EyeIcon } from '../Icons';
import styles from './ResponseViewer.module.css';

interface ResponseViewerProps {
  response: ApiResponse | null;
  responses: ApiResponse[];
  onSelectResponse: (response: ApiResponse) => void;
}

type TabType = 'body' | 'headers' | 'history';
type ViewMode = 'formatted' | 'raw';

export const ResponseViewer: React.FC<ResponseViewerProps> = ({
  response,
  responses,
  onSelectResponse,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('body');
  const [viewMode, setViewMode] = useState<ViewMode>('formatted');

  if (!response) {
    return (
      <div className={styles.viewer}>
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <NetworkIcon size={48} />
          </div>
          <h2 className={styles.emptyTitle}>No response yet</h2>
          <p className={styles.emptyDescription}>
            Send a request to see the response here
          </p>
        </div>
      </div>
    );
  }

  if (response.error) {
    return (
      <div className={styles.viewer}>
        <div className={styles.errorState}>
          <div className={styles.errorIcon}>
            <AlertIcon size={48} />
          </div>
          <h2 className={styles.errorTitle}>Request Failed</h2>
          <p className={styles.errorMessage}>{response.error}</p>
        </div>
      </div>
    );
  }

  const getStatusClass = (status: number) => {
    if (status >= 200 && status < 300) return styles.status2xx;
    if (status >= 300 && status < 400) return styles.status3xx;
    if (status >= 400 && status < 500) return styles.status4xx;
    if (status >= 500) return styles.status5xx;
    return styles.statusError;
  };

  const formatResponseBody = (body: string) => {
    if (viewMode === 'raw') return body;
    
    if (isJsonString(body)) {
      return formatJson(body);
    }
    
    return body;
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const requestResponses = responses.filter(r => r.requestId === response.requestId);

  return (
    <div className={styles.viewer}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <NetworkIcon size={16} />
          <h2 className={styles.title}>Response</h2>
        </div>
        <div className={styles.statusInfo}>
          <span className={`${styles.statusBadge} ${getStatusClass(response.status)}`}>
            {response.status} {response.statusText}
          </span>
          <div className={styles.responseTime}>
            <ClockIcon size={14} />
            <span>{response.responseTime}ms</span>
          </div>
        </div>
      </div>

      <div className={styles.tabs}>
        {(['body', 'headers', 'history'] as TabType[]).map(tab => (
          <button
            key={tab}
            className={`${styles.tab} ${activeTab === tab ? styles.active : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'body' && <CodeIcon size={14} />}
            {tab === 'headers' && <LayersIcon size={14} />}
            {tab === 'history' && <ClockIcon size={14} />}
            <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
            {tab === 'history' && requestResponses.length > 1 && (
              <span className={styles.tabBadge}>({requestResponses.length})</span>
            )}
          </button>
        ))}
      </div>

      <div className={styles.content}>
        {activeTab === 'body' && (
          <div className={styles.bodyViewer}>
            <div className={styles.bodyControls}>
              <button
                className={`${styles.viewModeButton} ${viewMode === 'formatted' ? styles.active : ''}`}
                onClick={() => setViewMode('formatted')}
              >
                <CodeIcon size={14} />
                Formatted
              </button>
              <button
                className={`${styles.viewModeButton} ${viewMode === 'raw' ? styles.active : ''}`}
                onClick={() => setViewMode('raw')}
              >
                <EyeIcon size={14} />
                Raw
              </button>
            </div>
            <div className={styles.bodyContent}>
              {formatResponseBody(response.body)}
            </div>
          </div>
        )}

        {activeTab === 'headers' && (
          <table className={styles.headersTable}>
            <thead>
              <tr>
                <th>Header</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(response.headers).map(([key, value]) => (
                <tr key={key}>
                  <td>{key}</td>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'history' && (
          <div className={styles.historyList}>
            {requestResponses
              .sort((a, b) => b.timestamp - a.timestamp)
              .map(historyResponse => (
                <div
                  key={historyResponse.id}
                  className={`${styles.historyItem} ${historyResponse.id === response.id ? styles.active : ''}`}
                  onClick={() => onSelectResponse(historyResponse)}
                >
                  <div className={styles.historyHeader}>
                    <div className={styles.historyStatus}>
                      <span className={`${styles.statusBadge} ${getStatusClass(historyResponse.status)}`}>
                        {historyResponse.status}
                      </span>
                      <div className={styles.historyTime}>
                        <ClockIcon size={12} />
                        <span>{historyResponse.responseTime}ms</span>
                      </div>
                    </div>
                    <span className={styles.historyTimestamp}>
                      {formatTimestamp(historyResponse.timestamp)}
                    </span>
                  </div>
                  <div className={styles.historyPreview}>
                    {historyResponse.error || historyResponse.body.substring(0, 100)}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};