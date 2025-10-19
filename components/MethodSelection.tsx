import React from 'react';
import { WorkspaceView } from '../types';

interface MethodSelectionProps {
  onMethodSelect: (view: WorkspaceView) => void;
  onBack: () => void;
}

export const MethodSelection: React.FC<MethodSelectionProps> = ({ onMethodSelect, onBack }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-4xl text-center">
        <h1 className="text-4xl font-bold text-gray-900">시작점 선택</h1>
        <p className="mt-2 text-lg text-gray-600">프로젝트 문서 작성을 어떻게 시작하시겠습니까?</p>
      </div>
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <MethodCard
          title="요구사항부터 시작"
          description="프로젝트의 핵심 기능과 제약 조건을 구조화된 목록으로 정의하는 것부터 시작합니다."
          icon={<DocumentIcon />}
          onClick={() => onMethodSelect(WorkspaceView.REQUIREMENTS)}
        />
        <MethodCard
          title="IA부터 시작"
          description="정보 구조(IA)와 화면 레이아웃을 설계한 다음, 각 구성 요소에 요구사항을 연결합니다."
          icon={<IaIcon />}
          onClick={() => onMethodSelect(WorkspaceView.IA)}
        />
      </div>
       <button onClick={onBack} className="mt-12 text-sm text-gray-600 hover:text-primary transition-colors">
        &larr; 프로젝트 목록으로 돌아가기
      </button>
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
        <h3 className="mt-6 text-2xl font-semibold text-gray-900">{title}</h3>
        <p className="mt-2 text-gray-600">{description}</p>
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