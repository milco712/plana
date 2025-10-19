import React, { useState, useMemo } from 'react';
import { Project, Requirement, Column, VersionMetadata } from '../types';
import { ExcelImportModal } from './ExcelImportModal';
import { RequirementsSidePanel } from './RequirementsSidePanel';

interface RequirementsViewProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
}

type SortConfig = {
    key: string;
    direction: 'ascending' | 'descending';
} | null;

const statusOptions = ['초안', '검토중', '승인', '구현', '테스트'];
const priorityOptions = ['높음', '중간', '낮음'];

const CreateVersionModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onCreate: (versionTag: string) => void;
    existingTags: string[];
}> = ({ isOpen, onClose, onCreate, existingTags }) => {
    const [tag, setTag] = useState('');
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = () => {
        const trimmedTag = tag.trim();
        if (!trimmedTag) {
            setError('버전 이름을 입력해주세요.');
            return;
        }
        if (existingTags.includes(trimmedTag)) {
            setError('이미 존재하는 버전 이름입니다.');
            return;
        }
        onCreate(trimmedTag);
        setTag('');
        setError('');
        onClose();
    };

    const handleClose = () => {
        setTag('');
        setError('');
        onClose();
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h2 className="text-xl font-bold mb-4">새 버전 생성</h2>
                <p className="text-sm text-gray-600 mb-4">현재 선택된 버전의 모든 요구사항을 복제하여 새 버전을 만듭니다.</p>
                <div>
                    <label htmlFor="version-tag" className="block text-sm font-medium text-gray-700">새 버전 이름 (예: v1.1)</label>
                    <input
                        type="text"
                        id="version-tag"
                        value={tag}
                        onChange={(e) => setTag(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    />
                    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                </div>
                <div className="mt-6 flex justify-end space-x-2">
                    <button onClick={handleClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">취소</button>
                    <button onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover">생성</button>
                </div>
            </div>
        </div>
    );
};


// FilterBar Component
const FilterBar: React.FC<{
    onFilterChange: (filters: any) => void;
}> = ({ onFilterChange }) => {
    const [filters, setFilters] = useState({ status: '', priority: '', owner: '', search: '' });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const newFilters = { ...filters, [name]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
    };

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <input type="text" name="search" placeholder="검색..." value={filters.search} onChange={handleInputChange} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
            <select name="status" value={filters.status} onChange={handleInputChange} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                <option value="">모든 상태</option>
                {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select name="priority" value={filters.priority} onChange={handleInputChange} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                <option value="">모든 우선순위</option>
                {priorityOptions.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <input type="text" name="owner" placeholder="담당자..." value={filters.owner} onChange={handleInputChange} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
        </div>
    );
};


const TableHeader: React.FC<{ 
    children: React.ReactNode;
    sortKey: string;
    sortConfig: SortConfig;
    onSort: (key: string) => void;
}> = ({ children, sortKey, sortConfig, onSort }) => {
    const isSorted = sortConfig?.key === sortKey;
    const directionIcon = isSorted ? (sortConfig?.direction === 'ascending' ? '▲' : '▼') : '';

    return (
      <th 
        className="sticky top-0 px-4 py-2 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200 cursor-pointer"
        onClick={() => onSort(sortKey)}
    >
        {children} {directionIcon}
      </th>
    );
};

const TableCell: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className="" }) => (
  <td className={`px-4 py-3 border-b border-gray-200 text-sm ${className}`}>
    <div className="truncate">{children}</div>
  </td>
);

const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void; }> = ({ checked, onChange }) => (
    <button
        type="button"
        className={`${
        checked ? 'bg-primary' : 'bg-gray-200'
        } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2`}
        role="switch"
        aria-checked={checked}
        onClick={onChange}
    >
        <span
        aria-hidden="true"
        className={`${
            checked ? 'translate-x-5' : 'translate-x-0'
        } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
        />
    </button>
);


const EditableColumnRow: React.FC<{
    column: Column;
    onUpdate: (newName: string) => void;
    onDelete: () => void;
    onToggleVisibility: () => void;
}> = ({ column, onUpdate, onDelete, onToggleVisibility }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(column.name);

    const handleSave = () => {
        if (name.trim() && name.trim() !== column.name) {
            onUpdate(name.trim());
        }
        setIsEditing(false);
    };

    return (
        <div className="flex items-center justify-between p-2 bg-gray-50 rounded-md group">
            <div className="flex items-center space-x-3 flex-grow min-w-0">
                <ToggleSwitch checked={column.visible} onChange={onToggleVisibility} />
                {isEditing ? (
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onBlur={handleSave}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setIsEditing(false); }}
                        className="flex-grow block w-full px-2 py-1 bg-white border border-primary rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        autoFocus
                    />
                ) : (
                    <span className={`text-sm font-medium truncate ${!column.visible ? 'text-gray-400' : 'text-gray-800'}`}>{column.name}</span>
                )}
            </div>
            
            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                 {!column.isCustom && (
                    <button className="p-1 text-gray-300 cursor-not-allowed" aria-label={`Standard column ${column.name} cannot be edited`}>
                        <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" /></svg>
                    </button>
                 )}
                {column.isCustom && (
                <>
                <button onClick={() => setIsEditing(true)} className="p-1 text-gray-400 hover:text-primary rounded-md" aria-label={`Edit column ${column.name}`}>
                    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z" /><path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z" /></svg>
                </button>
                    <button onClick={onDelete} className="p-1 text-gray-400 hover:text-red-500 rounded-md" aria-label={`Delete column ${column.name}`}>
                        <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.58.22-2.365.468a.75.75 0 1 0 .53 1.402c.79.246 1.58.386 2.37.463V16.25A2.75 2.75 0 0 0 8.75 19h2.5A2.75 2.75 0 0 0 14 16.25V6.526c.79-.077 1.58-.217 2.37-.463a.75.75 0 1 0-.53-1.402c-.785-.248-1.57-.391-2.365-.468V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM7.5 3.75c0-.69.56-1.25 1.25-1.25h2.5c.69 0 1.25.56 1.25 1.25v.489c-.795.072-1.584.208-2.37.452a.75.75 0 0 1-.26 0c-.786-.244-1.575-.38-2.37-.452V3.75Z" clipRule="evenodd" /></svg>
                    </button>
                </>
                )}
            </div>
        </div>
    );
};

const ColumnManagerModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    columns: Column[];
    onAddColumn: (name: string) => void;
    onDeleteColumn: (key: string) => void;
    onUpdateColumn: (key: string, newName: string) => void;
    onToggleVisibility: (key: string) => void;
}> = ({ isOpen, onClose, columns, onAddColumn, onDeleteColumn, onUpdateColumn, onToggleVisibility }) => {
    const [newColumnName, setNewColumnName] = useState('');

    if (!isOpen) return null;

    const handleAdd = () => {
        if (newColumnName.trim()) {
            onAddColumn(newColumnName.trim());
            setNewColumnName('');
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h2 className="text-xl font-bold mb-4">컬럼 관리</h2>
                
                <div className="flex space-x-2 mb-4">
                    <input 
                        type="text" 
                        value={newColumnName}
                        onChange={(e) => setNewColumnName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                        placeholder="새 컬럼 이름"
                        className="flex-grow block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    />
                    <button onClick={handleAdd} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover transition-colors">추가</button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-2">
                    {columns.map(col => (
                        <EditableColumnRow
                            key={col.key}
                            column={col}
                            onUpdate={(newName) => onUpdateColumn(col.key, newName)}
                            onDelete={() => onDeleteColumn(col.key)}
                            onToggleVisibility={() => onToggleVisibility(col.key)}
                        />
                    ))}
                </div>

                <div className="mt-6 text-right">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">완료</button>
                </div>
            </div>
        </div>
    );
};


export const RequirementsView: React.FC<RequirementsViewProps> = ({ project, onUpdateProject }) => {
  const { requirements, requirementColumns: columns, requirementVersionMetadata } = project;
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isVersionModalOpen, setIsVersionModalOpen] = useState(false);
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [filters, setFilters] = useState({});
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);

  const versionTags = useMemo(() => (requirementVersionMetadata || []).map(m => m.tag).sort((a, b) => b.localeCompare(a, undefined, { numeric: true })), [requirementVersionMetadata]);
  const [currentVersionTag, setCurrentVersionTag] = useState<string>(versionTags[0] || 'v1.0');
  
  const visibleColumns = columns.filter(c => c.visible);

  const requirementsForCurrentVersion = useMemo(() => {
    return requirements.filter(r => r.versionTag === currentVersionTag);
  }, [requirements, currentVersionTag]);

  const filteredRequirements = useMemo(() => {
    return requirementsForCurrentVersion.filter(req => {
        const { status, priority, owner, search } = filters as any;
        if (status && req.status !== status) return false;
        if (priority && req.priority !== priority) return false;
        if (owner && !req.owner.toLowerCase().includes(owner.toLowerCase())) return false;
        if (search) {
            const searchTerm = search.toLowerCase();
            return req.name.toLowerCase().includes(searchTerm) ||
                   req.id.toLowerCase().includes(searchTerm) ||
                   req.description.toLowerCase().includes(searchTerm);
        }
        return true;
    });
  }, [requirementsForCurrentVersion, filters]);

  const sortedRequirements = useMemo(() => {
    let sortableItems = [...filteredRequirements];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aValue = (a as any)[sortConfig.key];
        const bValue = (b as any)[sortConfig.key];
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredRequirements, sortConfig]);

  const requestSort = (key: string) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const setRequirements = (updater: React.SetStateAction<Requirement[]>) => {
    const newRequirements = typeof updater === 'function' ? updater(project.requirements) : updater;
    onUpdateProject({ requirements: newRequirements });
  };
  
  const setColumns = (updater: React.SetStateAction<Column[]>) => {
      const newColumns = typeof updater === 'function' ? updater(columns) : updater;
      onUpdateProject({ requirementColumns: newColumns });
  };

  const addRow = () => {
    const maxIdNum = requirements.reduce((max, r) => {
        const num = parseInt(r.id.split('-')[1]);
        return isNaN(num) ? max : Math.max(max, num);
    }, 0);
    const newId = `REQ-${String(maxIdNum + 1).padStart(3, '0')}`;
    
    const newRequirement: Requirement = {
      id: newId,
      name: '새로운 요구사항',
      type: '기능',
      description: '',
      constraints: '',
      discussion: '',
      source: '',
      status: '초안',
      priority: '중간',
      owner: '',
      version: 1,
      versionTag: currentVersionTag,
      changeLog: [],
      acceptanceCriteria: '',
      validationMethod: '',
      compliance: '',
      customFields: columns.filter(c => c.isCustom).reduce((acc, col) => ({ ...acc, [col.key]: '' }), {}),
    };
    setRequirements([...requirements, newRequirement]);
    setSelectedReqId(newId);
  };
  
  const addColumn = (name: string) => {
    const key = `custom_${name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;
    if (columns.some(c => c.name.toLowerCase() === name.toLowerCase())) {
        alert('동일한 이름의 컬럼이 이미 존재합니다.');
        return;
    }
    setColumns([...columns, { key, name, isCustom: true, visible: true }]);
    setRequirements(prevReqs => prevReqs.map(req => ({
        ...req,
        customFields: { ...req.customFields, [key]: '' }
    })));
  };

  const deleteColumn = (key: string) => {
    setColumns(columns.filter(c => c.key !== key));
    setRequirements(prevReqs => prevReqs.map(req => {
        const newCustomFields = { ...req.customFields };
        delete newCustomFields[key];
        return { ...req, customFields: newCustomFields };
    }));
  };

  const updateColumn = (key: string, newName: string) => {
      if (columns.some(c => c.key !== key && c.name.toLowerCase() === newName.toLowerCase())) {
          alert('동일한 이름의 컬럼이 이미 존재합니다.');
          return;
      }
      setColumns(prevCols =>
        prevCols.map(col => (col.key === key ? { ...col, name: newName } : col))
      );
  };

  const toggleColumnVisibility = (key: string) => {
      setColumns(prevCols =>
          prevCols.map(col =>
              col.key === key ? { ...col, visible: !col.visible } : col
          )
      );
  };
  
  const handleImport = (newRequirements: Requirement[], mode: 'append' | 'replace') => {
    const maxIdNum = requirements.reduce((max, r) => Math.max(max, parseInt(r.id.split('-')[1])), 0);
    let currentIdCounter = maxIdNum;

    const processedRequirements = newRequirements.map((req) => {
        currentIdCounter++;
        return {
            ...req,
            id: `REQ-${String(currentIdCounter).padStart(3, '0')}`,
            versionTag: currentVersionTag, // Assign to current version
            type: req.type || '기능',
            priority: req.priority || '중간',
            status: req.status || '초안',
            version: req.version || 1,
            changeLog: req.changeLog || [],
            customFields: req.customFields || {},
        };
    });

    if (mode === 'append') {
        setRequirements([...requirements, ...processedRequirements]);
    } else {
        // Replace only the requirements of the current version
        const otherVersionReqs = requirements.filter(r => r.versionTag !== currentVersionTag);
        setRequirements([...otherVersionReqs, ...processedRequirements]);
    }
    alert(`${processedRequirements.length}개의 요구사항을 성공적으로 가져왔습니다.`);
  };

  const handleUpdateRequirement = (updatedReq: Requirement) => {
    setRequirements(prev => prev.map(r => r.id === updatedReq.id ? updatedReq : r));
  };
  
  const handleDeleteRequirement = (reqId: string) => {
    if(confirm('정말로 이 요구사항을 삭제하시겠습니까?')) {
        setRequirements(prev => prev.filter(r => r.id !== reqId));
        setSelectedReqId(null);
    }
  };

  const handleCreateVersion = (newVersionTag: string) => {
      const sourceRequirements = requirements.filter(r => r.versionTag === currentVersionTag);
      
      let maxIdNum = requirements.reduce((max, r) => Math.max(max, parseInt(r.id.split('-')[1])), 0);
      
      const copiedRequirements = sourceRequirements.map(req => {
          maxIdNum++;
          const newReq = JSON.parse(JSON.stringify(req)); // Deep copy
          newReq.id = `REQ-${String(maxIdNum).padStart(3, '0')}`;
          newReq.versionTag = newVersionTag;
          newReq.version = 1;
          newReq.changeLog = [];
          return newReq;
      });

      const newMetadata: VersionMetadata = {
          tag: newVersionTag,
          createdAt: new Date().toISOString(),
          createdBy: "Current User", // Placeholder
          sourceVersion: currentVersionTag,
      };

      onUpdateProject({
          requirements: [...requirements, ...copiedRequirements],
          requirementVersionMetadata: [...(requirementVersionMetadata || []), newMetadata],
      });

      setCurrentVersionTag(newVersionTag);
      alert(`'${newVersionTag}' 버전이 생성되었습니다.`);
  };

  const selectedRequirement = useMemo(() => {
    return requirements.find(r => r.id === selectedReqId) || null;
  }, [selectedReqId, requirements]);

  return (
    <div className="flex h-full overflow-hidden">
        <div className={`flex-grow p-6 h-full overflow-auto transition-all duration-300 ${selectedReqId ? 'w-2/3' : 'w-full'}`}>
            <ExcelImportModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={handleImport}
                columns={columns}
            />
            <ColumnManagerModal 
                isOpen={isColumnModalOpen}
                onClose={() => setIsColumnModalOpen(false)}
                columns={columns}
                onAddColumn={addColumn}
                onDeleteColumn={deleteColumn}
                onUpdateColumn={updateColumn}
                onToggleVisibility={toggleColumnVisibility}
            />
            <CreateVersionModal
                isOpen={isVersionModalOpen}
                onClose={() => setIsVersionModalOpen(false)}
                onCreate={handleCreateVersion}
                existingTags={versionTags}
            />
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-4">
                    <h2 className="text-2xl font-bold text-text-primary">요구사항 정의</h2>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-600">버전:</span>
                        <select 
                            value={currentVersionTag} 
                            onChange={e => setCurrentVersionTag(e.target.value)}
                            className="px-3 py-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        >
                            {versionTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
                        </select>
                        <button onClick={() => setIsVersionModalOpen(true)} className="px-3 py-1 text-sm font-medium text-primary hover:text-primary-hover">
                            + 버전 생성
                        </button>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <button onClick={() => setIsImportModalOpen(true)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors flex items-center">
                        <svg className="h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M9.25 13.25a.75.75 0 0 0 1.5 0V4.636l2.162 2.163a.75.75 0 1 0 1.06-1.06l-3.5-3.5a.75.75 0 0 0-1.06 0l-3.5 3.5a.75.75 0 1 0 1.06 1.06L9.25 4.636v8.614Z" /><path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" /></svg>
                        가져오기
                    </button>
                    <button onClick={() => setIsColumnModalOpen(true)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors flex items-center">
                        <svg className="h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM10 8.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM11.5 15.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0Z" /></svg>
                        컬럼 관리
                    </button>
                    <button onClick={addRow} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover transition-colors flex items-center">
                        <svg className="h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" /></svg>
                        행 추가
                    </button>
                    <button className="px-4 py-2 text-sm font-medium text-white bg-indigo-500 rounded-md hover:bg-indigo-600 transition-colors flex items-center">
                        <svg className="h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.832 2.21a.75.75 0 0 1 .434.901l-1.16 3.896 2.892-1.614a.75.75 0 0 1 .966.733l-2.02 6.06a.75.75 0 0 1-1.396-.465l1.16-3.896-2.892 1.614a.75.75 0 0 1-.966-.733l2.02-6.06a.75.75 0 0 1 .966-.434Z" clipRule="evenodd" /><path d="M11.832 8.21a.75.75 0 0 1 .434.901l-1.16 3.896 2.892-1.614a.75.75 0 0 1 .966.733l-2.02 6.06a.75.75 0 0 1-1.396-.465l1.16-3.896-2.892 1.614a.75.75 0 0 1-.966-.733l2.02-6.06a.75.75 0 0 1 .966-.434Z" /><path fillRule="evenodd" d="M5.832 6.21a.75.75 0 0 1 .434.901l-1.16 3.896 2.892-1.614a.75.75 0 0 1 .966.733l-2.02 6.06a.75.75 0 0 1-1.396-.465l1.16-3.896-2.892 1.614a.75.75 0 0 1-.966-.733l2.02-6.06a.75.75 0 0 1 .966-.434Z" clipRule="evenodd" /></svg>
                        AI 어시스트
                    </button>
                </div>
            </div>
            <FilterBar onFilterChange={setFilters} />
            <div className="overflow-auto border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200 table-fixed">
                    <thead className="bg-gray-50">
                        <tr>
                            {visibleColumns.map(c => 
                                <TableHeader 
                                    key={c.key} 
                                    sortKey={c.key} 
                                    sortConfig={sortConfig} 
                                    onSort={requestSort}
                                >
                                    {c.name}
                                </TableHeader>
                            )}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {sortedRequirements.map((req) => (
                        <tr 
                            key={req.id} 
                            onClick={() => setSelectedReqId(req.id)}
                            className={`cursor-pointer ${selectedReqId === req.id ? 'bg-primary-light' : 'hover:bg-gray-50'}`}
                        >
                            {visibleColumns.map(column => {
                                const value = column.isCustom
                                    ? req.customFields[column.key]
                                    : req[column.key as keyof Omit<Requirement, 'customFields'>];
                                return (
                                    <TableCell key={`${req.id}-${column.key}`}>
                                        {String(value ?? '')}
                                    </TableCell>
                                );
                            })}
                        </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
        {selectedRequirement && (
            <RequirementsSidePanel
                key={selectedReqId}
                requirement={selectedRequirement}
                allColumns={columns}
                onUpdate={handleUpdateRequirement}
                onDelete={handleDeleteRequirement}
                onClose={() => setSelectedReqId(null)}
            />
        )}
    </div>
  );
};