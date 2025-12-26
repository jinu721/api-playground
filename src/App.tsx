import React, { useState } from 'react';
import { useAppState } from './hooks/useAppState';
import { Header } from './components/Header/Header';
import { Sidebar } from './components/Sidebar/Sidebar';
import { RequestEditor } from './components/RequestEditor/RequestEditor';
import { ResponseViewer } from './components/ResponseViewer/ResponseViewer';
import { Settings } from './components/Settings/Settings';
import { executeRequest } from './utils/api';
import { generateId } from './utils/drag';
import styles from './App.module.css';

function App() {
  const {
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
  } = useAppState();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [currentResponse, setCurrentResponse] = useState<string | null>(null);

  const activeRequest = state.requests.find(req => req.id === state.activeRequestId) || null;
  const activeResponse = currentResponse 
    ? state.responses.find(res => res.id === currentResponse) || null
    : state.responses.find(res => res.requestId === state.activeRequestId) || null;

  const handleExecuteRequest = async (request: any) => {
    try {
      const response = await executeRequest(request);
      addResponse(response);
      setCurrentResponse(response.id);
      
      if (response.error) {
        addError({
          id: generateId(),
          requestId: request.id,
          message: response.error,
          status: response.status,
          timestamp: Date.now(),
        });
      }
    } catch (error) {
      const errorResponse = {
        id: generateId(),
        requestId: request.id,
        status: 0,
        statusText: 'Network Error',
        headers: {},
        body: '',
        responseTime: 0,
        timestamp: Date.now(),
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      
      addResponse(errorResponse);
      setCurrentResponse(errorResponse.id);
      
      addError({
        id: generateId(),
        requestId: request.id,
        message: errorResponse.error || 'Unknown error',
        timestamp: Date.now(),
      });
    }
  };

  const handleSelectRequest = (id: string) => {
    setActiveRequest(id);
    const latestResponse = state.responses.find(res => res.requestId === id);
    if (latestResponse) {
      setCurrentResponse(latestResponse.id);
    } else {
      setCurrentResponse(null);
    }
  };

  const handleImportData = (newState: any) => {
    window.location.reload();
  };

  return (
    <div className={styles.app}>
      <Header
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      
      <div className={styles.main}>
        <Sidebar
          collections={state.collections}
          requests={state.requests}
          activeRequestId={state.activeRequestId}
          activeCollectionId={state.activeCollectionId}
          collapsed={state.sidebarCollapsed}
          onToggleCollapse={toggleSidebar}
          onCreateCollection={createCollection}
          onDeleteCollection={deleteCollection}
          onCreateRequest={createRequest}
          onDeleteRequest={deleteRequest}
          onSelectRequest={handleSelectRequest}
          onSelectCollection={setActiveCollection}
          onMoveRequest={moveRequest}
        />
        
        <div className={styles.workspace}>
          <RequestEditor
            request={activeRequest}
            savedPayloads={state.savedPayloads}
            onUpdateRequest={updateRequest}
            onExecuteRequest={handleExecuteRequest}
            onSavePayload={savePayload}
            onDeletePayload={deletePayload}
          />
          
          <ResponseViewer
            response={activeResponse}
            responses={state.responses}
            onSelectResponse={(response) => setCurrentResponse(response.id)}
          />
        </div>
      </div>

      <Settings
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        state={state}
        onImportData={handleImportData}
      />
    </div>
  );
}

export default App;