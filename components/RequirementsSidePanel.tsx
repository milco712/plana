import React, { useState, useEffect } from 'react';
import { Requirement, Column, ChangeLogEntry } from '../types';

interface RequirementsSidePanelProps {
  requirement: Requirement;
  allColumns: Column[];
  onUpdate: (updatedRequirement: Requirement) => void;
  onDelete: (requirementId: string) => void;
  onClose: () => void;
}

const statusOptions = ['초안', '검토중', '승인', '구현', '테스트'];
const priorityOptions = ['높음', '중간', '낮음'];
const typeOptions = ['기능', '비기능'];

const FormField: React.FC<{ label: string; children: React.ReactNode; }> = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        {children}
    </div>
);

const TextInput: React.FC<{ name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }> = (props) => (
    <input type="text" {...props} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-1 focus:ring-primary"/>
);

const TextArea: React.FC<{ name: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; rows?: number }> = ({rows = 3, ...props}) => (
    <textarea {...props} rows={rows} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-1 focus:ring-primary"/>
);

const Select: React.FC<{ name: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; children: React.ReactNode }> = (props) => (
    <select {...props} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-1 focus:ring-primary"/>
);


export const RequirementsSidePanel: React.FC<RequirementsSidePanelProps> = ({ requirement, allColumns, onUpdate, onDelete, onClose }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedReq, setEditedReq] = useState<Requirement>(requirement);
    const [activeTab, setActiveTab] = useState<'details' | 'history'>('details');
    
    // Sync internal state when the requirement prop changes
    useEffect(() => {
        setEditedReq(requirement);
    }, [requirement]);

    // When switching to a new requirement (ID changes), reset view state
    useEffect(() => {
        setIsEditing(false);
        setActiveTab('details');
    }, [requirement.id]);

    const standardColumns = allColumns.filter(c => !c.isCustom);
    const customColumns = allColumns.filter(c => c.isCustom);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        if (allColumns.find(c => c.key === name)?.isCustom) {
            setEditedReq(prev => ({
                ...prev,
                customFields: { ...prev.customFields, [name]: value }
            }));
        } else {
            setEditedReq(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSave = () => {
        const reason = prompt("변경 사유를 입력해주세요:", "");
        if (reason === null) return; // User cancelled

        const newVersion = requirement.version + 1; // Base new version on the incoming prop
        const newLogEntry: ChangeLogEntry = {
            version: newVersion,
            editor: "Current User", // Placeholder
            date: new Date().toISOString(),
            reason: reason || "내용 수정"
        };
        
        const updatedRequirement = {
            ...editedReq,
            version: newVersion,
            changeLog: [newLogEntry, ...requirement.changeLog] // Prepend to the changelog from the prop
        };

        onUpdate(updatedRequirement);
        setIsEditing(false);
    };

    const renderFieldValue = (req: Requirement, col: Column) => {
        const value = col.isCustom ? req.customFields[col.key] : req[col.key as keyof Omit<Requirement, 'customFields'>];
        return <div className="text-sm text-gray-800 bg-gray-50 p-2 rounded-md min-h-[38px] whitespace-pre-wrap">{String(value || '')}</div>;
    }

    const renderEditField = (col: Column) => {
        const key = col.key;
        const value = col.isCustom ? editedReq.customFields[key] : (editedReq as any)[key];

        switch(key) {
            case 'id':
            case 'version':
                return <div className="text-sm text-gray-500 p-2">{value}</div>;
            case 'description':
            case 'constraints':
            case 'discussion':
            case 'acceptanceCriteria':
            case 'validationMethod':
            case 'compliance':
                return <TextArea name={key} value={value} onChange={handleInputChange} rows={4}/>;
            case 'status':
                return <Select name={key} value={value} onChange={handleInputChange}>{statusOptions.map(o => <option key={o} value={o}>{o}</option>)}</Select>;
            case 'priority':
                return <Select name={key} value={value} onChange={handleInputChange}>{priorityOptions.map(o => <option key={o} value={o}>{o}</option>)}</Select>;
            case 'type':
                return <Select name={key} value={value} onChange={handleInputChange}>{typeOptions.map(o => <option key={o} value={o}>{o}</option>)}</Select>;
            default: // Catches name, source, owner, and custom fields
                return <TextInput name={key} value={value} onChange={handleInputChange} />;
        }
    }


    return (
        <aside className="w-1/3 min-w-[400px] max-w-lg h-full bg-white border-l border-gray-200 flex flex-col shadow-lg">
            <header className="p-4 border-b flex-shrink-0">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-900 truncate pr-4">{requirement.id}: {requirement.name}</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200">
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="flex border-b mt-2">
                    <button onClick={() => setActiveTab('details')} className={`px-3 py-2 text-sm font-medium ${activeTab === 'details' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}>Details</button>
                    <button onClick={() => setActiveTab('history')} className={`px-3 py-2 text-sm font-medium ${activeTab === 'history' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}>History ({requirement.changeLog.length})</button>
                </div>
            </header>

            <main className="flex-grow overflow-y-auto p-4">
                {activeTab === 'details' && (
                    <div className="space-y-4">
                        {standardColumns.map(col => (
                            <FormField key={col.key} label={col.name}>
                                {isEditing ? renderEditField(col) : renderFieldValue(requirement, col)}
                            </FormField>
                        ))}
                        {customColumns.length > 0 && <h4 className="text-md font-semibold pt-4 border-t mt-4">추가 필드</h4>}
                        {customColumns.map(col => (
                            <FormField key={col.key} label={col.name}>
                                {isEditing ? renderEditField(col) : renderFieldValue(requirement, col)}
                            </FormField>
                        ))}
                    </div>
                )}
                {activeTab === 'history' && (
                    <div className="space-y-4">
                       {requirement.changeLog.length > 0 ? requirement.changeLog.map(log => (
                           <div key={log.version} className="p-3 bg-gray-50 rounded-md border">
                               <p className="font-semibold text-sm">Version {log.version}</p>
                               <p className="text-xs text-gray-500">{new Date(log.date).toLocaleString()} by {log.editor}</p>
                               <p className="mt-1 text-sm text-gray-800">사유: {log.reason}</p>
                           </div>
                       )) : <p className="text-sm text-gray-500">변경 이력이 없습니다.</p>}
                    </div>
                )}
            </main>

            <footer className="p-4 border-t flex-shrink-0 bg-white flex justify-between">
                 <button onClick={() => onDelete(requirement.id)} className="px-4 py-2 text-sm font-medium text-red-600 bg-red-100 rounded-md hover:bg-red-200">삭제</button>
                 {isEditing ? (
                    <div className="space-x-2">
                        <button onClick={() => { setIsEditing(false); setEditedReq(requirement); }} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">취소</button>
                        <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover">저장</button>
                    </div>
                ) : (
                    <button onClick={() => setIsEditing(true)} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover">수정</button>
                )}
            </footer>
        </aside>
    );
};
