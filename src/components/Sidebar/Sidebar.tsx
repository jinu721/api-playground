import React, { useState } from 'react';
import { Collection, ApiRequest } from '../../types';
import { Button } from '../Button/Button';
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, XIcon, FolderIcon } from '../Icons';
import { setDragData, getDragData, handleDragOver, generateId } from '../../utils/drag';
import styles from './Sidebar.module.css';

interface SidebarProps {
  collections: Collection[];
  requests: ApiRequest[];
  activeRequestId: string | null;
  activeCollectionId: string | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCreateCollection: (name: string) => void;
  onDeleteCollection: (id: string) => void;
  onCreateRequest: (collectionId: string) => void;
  onDeleteRequest: (id: string) => void;
  onSelectRequest: (id: string) => void;
  onSelectCollection: (id: string) => void;
  onMoveRequest: (requestId: string, targetCollectionId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collections,
  requests,
  activeRequestId,
  activeCollectionId,
  collapsed,
  onToggleCollapse,
  onCreateCollection,
  onDeleteCollection,
  onCreateRequest,
  onDeleteRequest,
  onSelectRequest,
  onSelectCollection,
  onMoveRequest,
}) => {
  const [dragOverCollection, setDragOverCollection] = useState<string | null>(null);
  const [draggingRequest, setDraggingRequest] = useState<string | null>(null);

  const handleCreateCollection = () => {
    const name = prompt('Collection name:');
    if (name?.trim()) {
      onCreateCollection(name.trim());
    }
  };

  const handleDeleteCollection = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (confirm('Delete this collection and all its requests?')) {
      onDeleteCollection(id);
    }
  };

  const handleCreateRequest = (collectionId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    onCreateRequest(collectionId);
  };

  const handleDeleteRequest = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (confirm('Delete this request?')) {
      onDeleteRequest(id);
    }
  };

  const handleRequestDragStart = (event: React.DragEvent, request: ApiRequest) => {
    setDragData(event, { type: 'request', id: request.id });
    setDraggingRequest(request.id);
  };

  const handleRequestDragEnd = () => {
    setDraggingRequest(null);
  };

  const handleCollectionDragOver = (event: React.DragEvent, collectionId: string) => {
    handleDragOver(event);
    setDragOverCollection(collectionId);
  };

  const handleCollectionDragLeave = () => {
    setDragOverCollection(null);
  };

  const handleCollectionDrop = (event: React.DragEvent, collectionId: string) => {
    event.preventDefault();
    const dragData = getDragData(event);
    
    if (dragData?.type === 'request') {
      onMoveRequest(dragData.id, collectionId);
    }
    
    setDragOverCollection(null);
  };

  const getRequestsForCollection = (collectionId: string) => {
    return requests.filter(req => req.collectionId === collectionId);
  };

  return (
    <div className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerTitle}>
            <FolderIcon size={16} />
            <span className={styles.title}>Collections</span>
          </div>
          <button className={styles.toggleButton} onClick={onToggleCollapse}>
            {collapsed ? <ChevronRightIcon size={16} /> : <ChevronLeftIcon size={16} />}
          </button>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <button className={styles.addButton} onClick={handleCreateCollection} title="New Collection">
              <PlusIcon size={14} />
              {!collapsed && <span>New Collection</span>}
            </button>
          </div>

          {collections.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <FolderIcon size={24} />
              </div>
              <div className={styles.emptyText}>No collections yet</div>
              <Button size="small" onClick={handleCreateCollection}>
                Create Collection
              </Button>
            </div>
          ) : (
            <ul className={styles.collectionList}>
              {collections.map(collection => {
                const collectionRequests = getRequestsForCollection(collection.id);
                const isActive = activeCollectionId === collection.id;
                const isDragOver = dragOverCollection === collection.id;

                return (
                  <li key={collection.id} className={styles.collection}>
                    <div
                      className={`${styles.collectionHeader} ${isActive ? styles.active : ''} ${isDragOver ? styles.dragOver : ''}`}
                      onClick={() => onSelectCollection(collection.id)}
                      onDragOver={(e) => handleCollectionDragOver(e, collection.id)}
                      onDragLeave={handleCollectionDragLeave}
                      onDrop={(e) => handleCollectionDrop(e, collection.id)}
                    >
                      <div
                        className={styles.collectionColor}
                        style={{ backgroundColor: collection.color }}
                      />
                      <span className={styles.collectionName}>{collection.name}</span>
                      <div className={styles.collectionActions}>
                        <button
                          className={styles.actionButton}
                          onClick={(e) => handleCreateRequest(collection.id, e)}
                          title="Add request"
                        >
                          <PlusIcon size={12} />
                        </button>
                        <button
                          className={styles.actionButton}
                          onClick={(e) => handleDeleteCollection(collection.id, e)}
                          title="Delete collection"
                        >
                          <XIcon size={12} />
                        </button>
                      </div>
                    </div>

                    {collectionRequests.length > 0 && (
                      <ul className={styles.requestList}>
                        {collectionRequests.map(request => {
                          const isRequestActive = activeRequestId === request.id;
                          const isDragging = draggingRequest === request.id;

                          return (
                            <li
                              key={request.id}
                              className={`${styles.request} ${isRequestActive ? styles.active : ''} ${isDragging ? styles.dragging : ''}`}
                              draggable
                              onDragStart={(e) => handleRequestDragStart(e, request)}
                              onDragEnd={handleRequestDragEnd}
                              onClick={() => onSelectRequest(request.id)}
                            >
                              <span className={`${styles.methodBadge} ${styles[request.method.toLowerCase()]}`}>
                                {request.method}
                              </span>
                              <span className={styles.requestName}>{request.name}</span>
                              <div className={styles.requestActions}>
                                <button
                                  className={styles.actionButton}
                                  onClick={(e) => handleDeleteRequest(request.id, e)}
                                  title="Delete request"
                                >
                                  <XIcon size={12} />
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};