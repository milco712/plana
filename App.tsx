import React, { useState, useCallback } from 'react';
import { ProjectCreation } from './components/ProjectCreation';
import { Workspace } from './components/Workspace';
import { ProjectList } from './components/ProjectList';
import { AppState, WorkspaceView, Project } from './types';
import { INITIAL_REQUIREMENTS, INITIAL_IA_TREE, INITIAL_REQUIREMENT_COLUMNS, INITIAL_PROJECTS } from './constants';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.PROJECT_LIST);
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>(WorkspaceView.REQUIREMENTS);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);

  const handleCreateNewProject = useCallback(() => {
    setAppState(AppState.PROJECT_CREATION);
  }, []);
  
  const handleProjectCreate = useCallback((projectData: Omit<Project, 'id' | 'requirements' | 'iaTree' | 'requirementColumns' | 'requirementVersionMetadata'>) => {
    const newProject: Project = {
      ...projectData,
      id: `PROJ-${Date.now()}`,
      requirements: JSON.parse(JSON.stringify(INITIAL_REQUIREMENTS)), // Deep copy
      iaTree: JSON.parse(JSON.stringify(INITIAL_IA_TREE)), // Deep copy
      requirementColumns: JSON.parse(JSON.stringify(INITIAL_REQUIREMENT_COLUMNS)), // Deep copy
      requirementVersionMetadata: [
        { tag: 'v1.0', createdAt: new Date().toISOString(), createdBy: 'System', sourceVersion: 'Initial' }
      ],
    };
    setProjects(prev => [...prev, newProject]);
    setAppState(AppState.PROJECT_LIST);
  }, []);

  const handleSelectProjectAndMethod = useCallback((projectId: string, view: WorkspaceView) => {
    setCurrentProjectId(projectId);
    setWorkspaceView(view);
    setAppState(AppState.WORKSPACE);
  }, []);

  const handleBackToProjectList = useCallback(() => {
    setCurrentProjectId(null);
    setAppState(AppState.PROJECT_LIST);
  }, []);

  const handleUpdateProject = useCallback((projectId: string, updates: Partial<Project>) => {
    setProjects(prevProjects => 
      prevProjects.map(p => p.id === projectId ? { ...p, ...updates } : p)
    );
  }, []);

  const renderContent = () => {
    const currentProject = projects.find(p => p.id === currentProjectId);

    switch (appState) {
      case AppState.PROJECT_LIST:
        return <ProjectList projects={projects} onSelectProjectAndMethod={handleSelectProjectAndMethod} onCreateNew={handleCreateNewProject} />;
      case AppState.PROJECT_CREATION:
        return <ProjectCreation onProjectCreate={handleProjectCreate} onBack={handleBackToProjectList} />;
      case AppState.WORKSPACE:
        return currentProject ? (
          <Workspace
            project={currentProject}
            initialView={workspaceView}
            onUpdateProject={(updates) => handleUpdateProject(currentProject.id, updates)}
            onBack={handleBackToProjectList}
          />
        ) : <div>프로젝트를 찾을 수 없습니다. <button onClick={handleBackToProjectList}>돌아가기</button></div>;
      default:
        return <div>잘못된 상태입니다</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans antialiased">
      {renderContent()}
    </div>
  );
};

export default App;