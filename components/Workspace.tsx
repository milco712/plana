import React, { useState } from 'react';
import { Project, WorkspaceView, IANode } from '../types';
import { RequirementsView } from './RequirementsView';
import { IAView } from './IAView';

interface WorkspaceProps {
  project: Project;
  initialView: WorkspaceView;
  onUpdateProject: (updates: Partial<Project>) => void;
  onBack: () => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({ 
    project, 
    initialView, 
    onUpdateProject,
    onBack 
}) => {
  const [currentView, setCurrentView] = useState<WorkspaceView>(initialView);

  const setIaTree = (updater: React.SetStateAction<IANode[]>) => {
    const newIaTree = typeof updater === 'function' ? updater(project.iaTree) : updater;
    onUpdateProject({ iaTree: newIaTree });
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      <header className="flex-shrink-0 bg-white border-b border-border-color z-10">
        <div className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-4">
                <button onClick={onBack} className="p-1 rounded-md hover:bg-gray-100 transition-colors">
                    <svg className="h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <div>
                  <h1 className="text-xl font-bold text-text-primary">{project.name}</h1>
                  <p className="text-sm text-text-secondary">{project.description}</p>
                </div>
            </div>
          <div className="flex items-center space-x-2">
            <button className="px-4 py-2 text-sm font-medium text-white bg-secondary rounded-md hover:bg-green-600 transition-colors">
              내보내기
            </button>
          </div>
        </div>
        <nav className="px-4">
            <div className="flex border-b">
                <TabButton
                    label="요구사항"
                    isActive={currentView === WorkspaceView.REQUIREMENTS}
                    onClick={() => setCurrentView(WorkspaceView.REQUIREMENTS)}
                />
                <TabButton
                    label="IA"
                    isActive={currentView === WorkspaceView.IA}
                    onClick={() => setCurrentView(WorkspaceView.IA)}
                />
            </div>
        </nav>
      </header>
      <main className="flex-grow overflow-auto">
        {currentView === WorkspaceView.REQUIREMENTS ? (
          <RequirementsView 
            project={project}
            onUpdateProject={onUpdateProject}
          />
        ) : (
          <IAView iaTree={project.iaTree} setIaTree={setIaTree} requirements={project.requirements}/>
        )}
      </main>
    </div>
  );
};


interface TabButtonProps {
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick }) => {
    const activeClasses = 'border-primary text-primary';
    const inactiveClasses = 'border-transparent text-text-secondary hover:text-gray-700 hover:border-gray-300';
    return (
        <button
            onClick={onClick}
            className={`px-4 py-3 -mb-px text-sm font-medium border-b-2 transition-colors ${isActive ? activeClasses : inactiveClasses}`}
        >
            {label}
        </button>
    );
};