import React, { useState } from 'react';
import { Project } from '../types';

interface ProjectCreationProps {
  onProjectCreate: (project: Omit<Project, 'id' | 'requirements' | 'iaTree' | 'requirementColumns' | 'requirementVersionMetadata'>) => void;
  onBack: () => void;
}

export const ProjectCreation: React.FC<ProjectCreationProps> = ({ onProjectCreate, onBack }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    client: '',
    pm: '',
    startDate: '',
    endDate: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onProjectCreate(formData);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-2xl p-8 space-y-8 bg-white rounded-xl shadow-lg">
        <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900">플라나</h1>
            <p className="mt-2 text-lg text-gray-600">새 프로젝트 생성</p>
            <p className="text-sm text-gray-500">프로젝트의 범위를 정의하는 것부터 시작해볼까요?</p>
        </div>
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField label="프로젝트명" name="name" value={formData.name} onChange={handleChange} required />
            <InputField label="클라이언트명" name="client" value={formData.client} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">설명</label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="프로젝트에 대한 간략한 설명"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InputField label="프로젝트 관리자" name="pm" value={formData.pm} onChange={handleChange} required />
            <InputField label="시작일" name="startDate" type="date" value={formData.startDate} onChange={handleChange} required />
            <InputField label="종료일" name="endDate" type="date" value={formData.endDate} onChange={handleChange} required />
          </div>
          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors duration-300"
            >
              프로젝트 생성
            </button>
          </div>
        </form>
         <button onClick={onBack} className="w-full text-center mt-4 text-sm text-gray-600 hover:text-primary transition-colors">
            &larr; 프로젝트 목록으로 돌아가기
        </button>
      </div>
    </div>
  );
};

interface InputFieldProps {
    label: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    type?: string;
    required?: boolean;
}

const InputField: React.FC<InputFieldProps> = ({ label, name, value, onChange, type = 'text', required = false }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
        <input
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            required={required}
            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
        />
    </div>
);