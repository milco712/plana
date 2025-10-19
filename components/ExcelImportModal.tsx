import React, { useState, useEffect, useCallback, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { Requirement, Column } from '../types';

type ImportMode = 'append' | 'replace';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (newRequirements: Requirement[], mode: ImportMode) => void;
  columns: Column[];
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({ isOpen, onClose, onImport, columns }) => {
  const [file, setFile] = useState<File | null>(null);
  const [excelHeaders, setExcelHeaders] = useState<string[]>([]);
  const [excelData, setExcelData] = useState<any[]>([]);
  const [columnMapping, setColumnMapping] = useState<{ [key: string]: string }>({});
  const [importMode, setImportMode] = useState<ImportMode>('append');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setFile(null);
    setExcelHeaders([]);
    setExcelData([]);
    setColumnMapping({});
    setImportMode('append');
    setIsLoading(false);
    setError(null);
  }, []);

  const handleClose = () => {
    resetState();
    onClose();
  };
  
  const attemptAutoMapping = useCallback((headers: string[]) => {
    const mapping: { [key: string]: string } = {};
    const availableColumns = columns.map(c => ({...c, nameLower: c.name.toLowerCase()}));

    headers.forEach(header => {
      const headerLower = header.toLowerCase();
      const bestMatch = availableColumns.find(col => col.nameLower === headerLower || col.key.toLowerCase() === headerLower);
      if (bestMatch) {
        mapping[header] = bestMatch.key;
      } else {
        mapping[header] = 'ignore';
      }
    });
    setColumnMapping(mapping);
  }, [columns]);

  useEffect(() => {
    if (!file) return;

    const readFile = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            
            if (jsonData.length < 1) {
              throw new Error("파일이 비어있습니다.");
            }
            
            const headers = jsonData[0] as string[];
            const dataRows = (jsonData.length > 1) ? jsonData.slice(1).map((row: any) => 
                headers.reduce((obj, header, index) => {
                    obj[header] = row[index];
                    return obj;
                }, {} as {[key: string]: any})
            ) : [];
            
            setExcelHeaders(headers);
            setExcelData(dataRows);
            attemptAutoMapping(headers);

          } catch (err) {
            setError(err instanceof Error ? err.message : "파일 처리 중 오류가 발생했습니다.");
            resetState();
          }
        };
        reader.onerror = () => {
            setError("파일을 읽는 데 실패했습니다.");
            resetState();
        }
        reader.readAsArrayBuffer(file);
      } catch (err) {
        setError(err instanceof Error ? err.message : "파일 처리 중 오류가 발생했습니다.");
        resetState();
      } finally {
        setIsLoading(false);
      }
    };

    readFile();
  }, [file, resetState, attemptAutoMapping]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleMappingChange = (header: string, appColumnKey: string) => {
    setColumnMapping(prev => ({ ...prev, [header]: appColumnKey }));
  };
  
  const handleDownloadTemplate = () => {
    const headers = columns.map(c => c.name);
    const exampleData = columns.reduce((acc, col) => {
        switch(col.key) {
            case 'id': acc[col.name] = 'REQ-001'; break;
            case 'type': acc[col.name] = '기능'; break;
            case 'name': acc[col.name] = '예시: 사용자 회원가입'; break;
            case 'description': acc[col.name] = '예시: 사용자는 이메일과 비밀번호로 가입할 수 있습니다.'; break;
            case 'priority': acc[col.name] = '높음'; break;
            case 'status': acc[col.name] = '초안'; break;
            case 'source': acc[col.name] = '기획팀'; break;
            case 'owner': acc[col.name] = '김기획'; break;
            default: acc[col.name] = ''; break;
        }
        return acc;
    }, {} as {[key: string]: string});

    const worksheet = XLSX.utils.json_to_sheet([exampleData], { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '요구사항 정의');
    
    // Auto-fit columns
    const cols = headers.map(header => ({ wch: Math.max(header.length, String(exampleData[header]).length) + 2 }));
    worksheet['!cols'] = cols;

    XLSX.writeFile(workbook, 'plana_requirements_template.xlsx');
  };

  const handlePerformImport = () => {
    const newRequirements = excelData.map((row) => {
      const requirement: Partial<Requirement> & { customFields: { [key: string]: string } } = { customFields: {} };
      
      for (const excelHeader in columnMapping) {
        const appColumnKey = columnMapping[excelHeader];
        if (appColumnKey !== 'ignore' && row[excelHeader] !== undefined) {
          const columnDef = columns.find(c => c.key === appColumnKey);
          const value = String(row[excelHeader]);
          
          if (columnDef?.isCustom) {
            requirement.customFields[appColumnKey] = value;
          } else if(appColumnKey) {
            (requirement as any)[appColumnKey] = value;
          }
        }
      }
      return requirement as Requirement; // IDs will be added in the parent component
    });
    
    onImport(newRequirements, importMode);
    handleClose();
  };

  const previewData = useMemo(() => {
    return excelData.slice(0, 5).map((row, index) => {
      const previewRow: {[key: string]: any} = { __originalIndex: index };
      columns.forEach(col => {
        previewRow[col.key] = '';
      });

      for (const excelHeader in columnMapping) {
        const appColumnKey = columnMapping[excelHeader];
        if (appColumnKey !== 'ignore') {
          previewRow[appColumnKey] = row[excelHeader];
        }
      }
      return previewRow;
    });
  }, [excelData, columnMapping, columns]);


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col p-6">
        <h2 className="text-xl font-bold mb-4 flex-shrink-0">Excel에서 가져오기</h2>
        
        <div className="flex-grow overflow-y-auto pr-2">
          {!file ? (
            <div className="flex items-center justify-center w-full">
                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <svg className="w-8 h-8 mb-4 text-gray-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/></svg>
                        <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">클릭하여 업로드</span>하거나 파일을 드래그하세요</p>
                        <p className="text-xs text-gray-500">XLSX, XLS, CSV</p>
                        <button type="button" onClick={(e) => { e.preventDefault(); handleDownloadTemplate(); }} className="mt-4 text-sm text-primary hover:underline font-medium">
                            양식 다운로드
                        </button>
                    </div>
                    <input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept=".xlsx, .xls, .csv" />
                </label>
            </div>
          ) : isLoading ? (
             <div className="text-center p-8">파일을 읽는 중...</div>
          ) : error ? (
            <div className="text-center p-8 text-red-600">{error}</div>
          ) : (
            <div>
              <h3 className="font-semibold text-lg mb-2">1. 컬럼 매핑</h3>
              <p className="text-sm text-gray-600 mb-4">Excel 파일의 각 컬럼을 플라나의 필드에 연결해주세요. '무시'를 선택하면 해당 컬럼은 가져오지 않습니다.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-48 overflow-y-auto p-2 bg-gray-50 rounded-md">
                {excelHeaders.map(header => (
                  <div key={header} className="flex items-center space-x-2">
                    <span className="font-medium text-sm text-gray-700 w-1/2 truncate">{header}</span>
                    <select
                      value={columnMapping[header] || 'ignore'}
                      onChange={(e) => handleMappingChange(header, e.target.value)}
                      className="block w-1/2 px-2 py-1 bg-white border border-gray-300 rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="ignore">무시</option>
                      {columns.map(col => (
                        <option key={col.key} value={col.key}>{col.name}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <h3 className="font-semibold text-lg mt-6 mb-2">2. 데이터 미리보기 (상위 5개)</h3>
              <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            {columns.filter(c => Object.values(columnMapping).includes(c.key)).map(c => <th key={c.key} className="p-2 text-left font-medium">{c.name}</th>)}
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {previewData.map((row, index) => (
                            <tr key={index}>
                                {columns.filter(c => Object.values(columnMapping).includes(c.key)).map(c => <td key={`${c.key}-${index}`} className="p-2 truncate max-w-xs">{String(row[c.key] ?? '')}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
              </div>
              
              <h3 className="font-semibold text-lg mt-6 mb-2">3. 가져오기 옵션</h3>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input type="radio" name="importMode" value="append" checked={importMode === 'append'} onChange={() => setImportMode('append')} className="h-4 w-4 text-primary focus:ring-primary border-gray-300" />
                  <span className="ml-2 text-sm">기존 요구사항에 추가</span>
                </label>
                <label className="flex items-center">
                  <input type="radio" name="importMode" value="replace" checked={importMode === 'replace'} onChange={() => setImportMode('replace')} className="h-4 w-4 text-primary focus:ring-primary border-gray-300" />
                  <span className="ml-2 text-sm">기존 요구사항을 모두 교체</span>
                </label>
              </div>

            </div>
          )}
        </div>
        
        <div className="mt-6 text-right flex-shrink-0">
          <button onClick={handleClose} className="px-4 py-2 mr-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">취소</button>
          <button onClick={handlePerformImport} disabled={!file || excelData.length === 0 || isLoading} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover disabled:bg-gray-300">가져오기</button>
        </div>
      </div>
    </div>
  );
};