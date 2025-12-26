import React, { useRef } from 'react';
import { AppState } from '../../types';
import { Button } from '../Button/Button';
import { XIcon, DownloadIcon, UploadIcon, TrashIcon } from '../Icons';
import { exportData, importData, clearAllData } from '../../utils/storage';
import styles from './Settings.module.css';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  state: AppState;
  onImportData: (data: AppState) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  isOpen,
  onClose,
  state,
  onImportData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `api-playground-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result as string;
        const newState = importData(data);
        onImportData(newState);
        alert('Data imported successfully!');
      } catch (error) {
        alert('Failed to import data. Please check the file format.');
      }
    };
    reader.readAsText(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearAll = () => {
    if (confirm('This will delete all your collections, requests, and data. Are you sure?')) {
      clearAllData();
      window.location.reload();
    }
  };

  const handleOverlayClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const totalRequests = state.requests.length;
  const totalCollections = state.collections.length;
  const totalResponses = state.responses.length;
  const totalPayloads = state.savedPayloads.length;

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>Settings</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <XIcon size={16} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Data Management</h3>
            
            <div className={styles.dataSection}>
              <div className={styles.settingLabel}>Backup & Restore</div>
              <div className={styles.settingDescription}>
                Export your data to a JSON file or import from a backup
              </div>
              
              <div className={styles.dataActions}>
                <Button variant="secondary" onClick={handleExport}>
                  <DownloadIcon size={14} />
                  Export Data
                </Button>
                
                <label className={styles.fileLabel}>
                  <UploadIcon size={14} />
                  Import Data
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className={styles.fileInput}
                  />
                </label>
                
                <Button variant="danger" onClick={handleClearAll}>
                  <TrashIcon size={14} />
                  Clear All Data
                </Button>
              </div>

              <div className={styles.stats}>
                <div className={styles.stat}>
                  <div className={styles.statValue}>{totalCollections}</div>
                  <div className={styles.statLabel}>Collections</div>
                </div>
                <div className={styles.stat}>
                  <div className={styles.statValue}>{totalRequests}</div>
                  <div className={styles.statLabel}>Requests</div>
                </div>
                <div className={styles.stat}>
                  <div className={styles.statValue}>{totalResponses}</div>
                  <div className={styles.statLabel}>Responses</div>
                </div>
                <div className={styles.stat}>
                  <div className={styles.statValue}>{totalPayloads}</div>
                  <div className={styles.statLabel}>Saved Payloads</div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>About</h3>
            <div className={styles.setting}>
              <div className={styles.settingInfo}>
                <div className={styles.settingLabel}>API Playground</div>
                <div className={styles.settingDescription}>
                  A powerful frontend-only API testing tool built with React and TypeScript
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};