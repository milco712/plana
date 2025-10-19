import React, { useState } from 'react';
import { Project, WorkspaceView } from '../types';

interface ProjectListProps {
  projects: Project[];
  onSelectProjectAndMethod: (projectId: string, view: WorkspaceView) => void;
  onCreateNew: () => void;
}

export const ProjectList: React.FC<ProjectListProps> = ({ projects, onSelectProjectAndMethod, onCreateNew }) => {
  const [methodSelectionProject, setMethodSelectionProject] = useState<Project | null>(null);

  const handleSelect = (project: Project) => {
    setMethodSelectionProject(project);
  };

  const handleMethodChoice = (view: WorkspaceView) => {
    if (methodSelectionProject) {
      onSelectProjectAndMethod(methodSelectionProject.id, view);
    }
    setMethodSelectionProject(null); // close modal
  };

  const handleCloseModal = () => {
    setMethodSelectionProject(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">내 프로젝트</h1>
          <button
            onClick={onCreateNew}
            className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
          >
            <svg className="h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            새 프로젝트 생성
          </button>
        </div>

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map(project => (
              <ProjectCard key={project.id} project={project} onSelect={() => handleSelect(project)} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 border-2 border-dashed border-gray-300 rounded-lg">
            <h2 className="text-xl font-medium text-gray-900">아직 프로젝트가 없습니다</h2>
            <p className="text-gray-500 mt-1">첫 번째 프로젝트를 생성하여 시작하세요.</p>
            <button
              onClick={onCreateNew}
              className="mt-6 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
              프로젝트 생성
            </button>
          </div>
        )}
      </div>
      {methodSelectionProject && (
        <MethodSelectionModal 
          project={methodSelectionProject} 
          onSelectMethod={handleMethodChoice} 
          onClose={handleCloseModal} 
        />
      )}
    </div>
  );
};

interface ProjectCardProps {
  project: Project;
  onSelect: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect }) => (
  <div
    onClick={onSelect}
    className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
  >
    <div className="p-6">
      <h3 className="text-xl font-bold text-gray-900 truncate">{project.name}</h3>
      <p className="mt-2 text-sm text-gray-600 line-clamp-3 h-[60px]">{project.description}</p>
    </div>
    <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
      <div className="flex justify-between items-center text-xs text-gray-500">
        <div>
          <span className="font-semibold">클라이언트:</span> {project.client}
        </div>
        <div>
          <span className="font-semibold">PM:</span> {project.pm}
        </div>
      </div>
       <div className="mt-2 text-xs text-gray-500">
          <span className="font-semibold">기간:</span> {project.startDate} &rarr; {project.endDate}
        </div>
    </div>
  </div>
);

const MethodSelectionModal: React.FC<{
  project: Project;
  onSelectMethod: (view: WorkspaceView) => void;
  onClose: () => void;
}> = ({ project, onSelectMethod, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-8" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-2 text-center">"{project.name}"</h2>
        <p className="text-gray-600 mb-8 text-center">어떤 작업을 시작하시겠습니까?</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <MethodCard
            title="요구사항"
            description="프로젝트의 기능과 제약 조건을 정의합니다."
            icon={<DocumentIcon />}
            onClick={() => onSelectMethod(WorkspaceView.REQUIREMENTS)}
          />
          <MethodCard
            title="IA"
            description="정보 구조와 화면 레이아웃을 설계합니다."
            icon={<IaIcon />}
            onClick={() => onSelectMethod(WorkspaceView.IA)}
          />
        </div>
        <div className="text-center mt-8">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-800">
            취소
          </button>
        </div>
      </div>
    </div>
  );
};

interface MethodCardProps {
    title: string;
    description: string;
    icon: React.ReactElement<React.SVGProps<SVGSVGElement>>;
    onClick: () => void;
}

const MethodCard: React.FC<MethodCardProps> = ({ title, description, icon, onClick }) => (
    <div 
        onClick={onClick}
        className="group p-8 bg-white rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transform transition-all duration-300 cursor-pointer border border-transparent hover:border-primary"
    >
        <div className="flex justify-center items-center h-16 w-16 bg-primary-light rounded-full mx-auto group-hover:bg-primary transition-colors duration-300">
            {React.cloneElement(icon, { className: "h-8 w-8 text-primary group-hover:text-white transition-colors duration-300" })}
        </div>
        <h3 className="mt-6 text-2xl font-semibold text-gray-900 text-center">{title}</h3>
        <p className="mt-2 text-gray-600 text-center">{description}</p>
    </div>
);

const DocumentIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
);

const IaIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.25V18a2.25 2.25 0 0 0 2.25 2.25h13.5A2.25 2.25 0 0 0 21 18V8.25m-18 0V6a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 6v2.25m-18 0h18M5.25 6.375l.163.163c.174.174.458.174.632 0l.163-.163m4.5 0l.163.163c.174.174.458.174.632 0l.163-.163m4.5 0l.163.163c.174.174.458.174.632 0l.163-.163" />
    </svg>
);
