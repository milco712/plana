import React, { useState, useCallback } from 'react';
import { IANode, Requirement } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import { AIButton } from './AIButton';

interface IAViewProps {
  iaTree: IANode[];
  setIaTree: React.Dispatch<React.SetStateAction<IANode[]>>;
  requirements: Requirement[];
}

// Helper functions for immutable tree updates
const updateTree = (nodes: IANode[], targetId: string, updater: (node: IANode) => IANode): IANode[] => {
    return nodes.map(node => {
        if (node.id === targetId) {
            return updater(node);
        }
        if (node.children && node.children.length > 0) {
            const newChildren = updateTree(node.children, targetId, updater);
            if (newChildren !== node.children) {
                 return { ...node, children: newChildren };
            }
        }
        return node;
    });
};

const deleteFromTree = (nodes: IANode[], targetId: string): IANode[] => {
    return nodes
        .filter(node => node.id !== targetId)
        .map(node => {
            if (node.children && node.children.length > 0) {
                return { ...node, children: deleteFromTree(node.children, targetId) };
            }
            return node;
        });
};


interface IANodeProps {
  node: IANode;
  depth: number;
  onSelect: (node: IANode) => void;
  selectedNodeId: string | null;
  onDelete: (nodeId: string) => void;
  onAddChild: (parentId: string) => void;
}

const TreeNode: React.FC<IANodeProps> = ({ node, depth, onSelect, selectedNodeId, onDelete, onAddChild }) => {
    const isSelected = selectedNodeId === node.id;

    return (
        <div style={{ marginLeft: `${depth * 20}px` }}>
            <div className={`flex items-center justify-between p-2 rounded-md cursor-pointer group ${isSelected ? 'bg-primary-light' : 'hover:bg-gray-100'}`} onClick={() => onSelect(node)}>
                <span className={`text-sm ${isSelected ? 'font-semibold text-primary' : ''}`}>{node.name}</span>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity space-x-1">
                    {depth < 3 && 
                        <button onClick={(e) => { e.stopPropagation(); onAddChild(node.id); }} className="p-1 hover:bg-gray-200 rounded"><svg className="h-4 w-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" /></svg></button>
                    }
                    <button onClick={(e) => { e.stopPropagation(); onDelete(node.id); }} className="p-1 hover:bg-gray-200 rounded"><svg className="h-4 w-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.58.22-2.365.468a.75.75 0 1 0 .53 1.402c.79.246 1.58.386 2.37.463V16.25A2.75 2.75 0 0 0 8.75 19h2.5A2.75 2.75 0 0 0 14 16.25V6.526c.79-.077 1.58-.217 2.37-.463a.75.75 0 1 0-.53-1.402c-.785-.248-1.57-.391-2.365-.468V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM7.5 3.75c0-.69.56-1.25 1.25-1.25h2.5c.69 0 1.25.56 1.25 1.25v.489c-.795.072-1.584.208-2.37.452a.75.75 0 0 1-.26 0c-.786-.244-1.575-.38-2.37-.452V3.75Z" clipRule="evenodd" /></svg></button>
                </div>
            </div>
            {node.children.map(child => (
                <TreeNode key={child.id} node={child} depth={depth + 1} onSelect={onSelect} selectedNodeId={selectedNodeId} onDelete={onDelete} onAddChild={onAddChild} />
            ))}
        </div>
    );
};

export const IAView: React.FC<IAViewProps> = ({ iaTree, setIaTree, requirements }) => {
    const [selectedNode, setSelectedNode] = useState<IANode | null>(iaTree[0] || null);
    const [isGenerating, setIsGenerating] = useState(false);
    
    const handleUpdateNode = useCallback((updatedNode: IANode) => {
        const newTree = updateTree(iaTree, updatedNode.id, () => updatedNode);
        setIaTree(newTree);
        if (selectedNode?.id === updatedNode.id) {
            setSelectedNode(updatedNode);
        }
    }, [iaTree, selectedNode, setIaTree]);
    
    const handleDeleteNode = useCallback((nodeId: string) => {
        const newTree = deleteFromTree(iaTree, nodeId);
        setIaTree(newTree);
        if (selectedNode?.id === nodeId) {
            setSelectedNode(null);
        }
    }, [iaTree, selectedNode, setIaTree]);

    const handleAddChild = useCallback((parentId: string | null) => {
        const newNode: IANode = {
            id: `IA-${Date.now()}`,
            name: '새 페이지',
            children: [],
            linkedRequirements: [],
            featureDetails: '',
            notes: '',
        };

        if (parentId === null) { // Add to root
            setIaTree(prev => [...prev, newNode]);
        } else {
            const newTree = updateTree(iaTree, parentId, (node) => ({
                ...node,
                children: [...node.children, newNode],
            }));
            setIaTree(newTree);
        }
    }, [iaTree, setIaTree]);

    const handleGenerateIA = async () => {
        if (!confirm('현재 IA 구조를 AI가 생성한 구조로 대체합니다. 계속하시겠습니까?')) {
            return;
        }

        setIsGenerating(true);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const requirementsText = requirements.map(r => `ID: ${r.id}, 이름: ${r.name}, 상세: ${r.description}`).join('\n');
            
            const prompt = `다음 프로젝트 요구사항을 기반으로 웹 애플리케이션의 계층적 정보 구조(IA) 트리를 생성해주세요.

            **규칙:**
            1. 구조는 논리적이어야 하며, 관련된 기능들을 부모 노드 아래에 그룹화해야 합니다 (예: "사용자 설정" 아래에 "프로필", "인증" 포함).
            2. 최대 4단계 깊이의 트리 구조를 생성해주세요.
            3. 각 노드에 대해 다음을 제공해주세요:
               - 고유한 'id' (예: 'IA-1', 'IA-1-1').
               - 설명적인 'name' (예: "사용자 프로필").
               - 연결된 요구사항을 기반으로 한 간결한 'featureDetails' 요약.
               - 이 노드에서 직접적으로 다루는 'linkedRequirements' ID 배열.
               - 'notes'는 빈 문자열로 남겨주세요.
               - 가장 깊은 노드에는 빈 'children' 배열을 포함해주세요.
            4. 명시적으로 언급된 요구사항만 연결해주세요.

            **사용 가능한 요구사항:**
            ${requirementsText}

            지정된 JSON 형식으로 IA 구조를 생성해주세요.`;
            
            const baseNodeProperties = {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                featureDetails: { type: Type.STRING },
                notes: { type: Type.STRING },
                linkedRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
            };

            const responseSchema = {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        ...baseNodeProperties,
                        children: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    ...baseNodeProperties,
                                    children: {
                                        type: Type.ARRAY,
                                        items: {
                                            type: Type.OBJECT,
                                            properties: {
                                                ...baseNodeProperties,
                                                children: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING } } } }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            };
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: responseSchema
                },
            });

            const jsonString = response.text;
            const generatedIA = JSON.parse(jsonString);

            if (Array.isArray(generatedIA)) {
                 setIaTree(generatedIA);
                 setSelectedNode(generatedIA[0] || null);
            } else {
                throw new Error("Generated IA is not in the expected array format.");
            }

        } catch (error) {
            console.error("Error generating IA:", error);
            alert("IA 생성에 실패했습니다. 자세한 내용은 콘솔을 확인해주세요.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleRequirementLink = (reqId: string) => {
        if (!selectedNode) return;
        const isLinked = selectedNode.linkedRequirements.includes(reqId);
        const newLinks = isLinked
            ? selectedNode.linkedRequirements.filter(id => id !== reqId)
            : [...selectedNode.linkedRequirements, reqId];
        handleUpdateNode({ ...selectedNode, linkedRequirements: newLinks });
    };


    return (
        <div className="flex h-full">
            <aside className="w-1/3 max-w-sm h-full border-r border-border-color p-4 overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">IA 구조</h2>
                    <div className="flex items-center space-x-2">
                        <AIButton onClick={handleGenerateIA} isLoading={isGenerating}>
                            IA 생성
                        </AIButton>
                        <button onClick={() => handleAddChild(null)} className="px-3 py-1 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover transition-colors">루트 추가</button>
                    </div>
                </div>
                <div className="space-y-1">
                    {(iaTree || []).map(rootNode => (
                        <TreeNode 
                            key={rootNode.id} 
                            node={rootNode} 
                            depth={0} 
                            onSelect={setSelectedNode} 
                            selectedNodeId={selectedNode?.id || null} 
                            onDelete={handleDeleteNode} 
                            onAddChild={handleAddChild} 
                        />
                    ))}
                </div>
            </aside>
            <main className="w-2/3 h-full p-6 overflow-y-auto">
                {selectedNode ? (
                    <div>
                        <input
                            type="text"
                            value={selectedNode.name}
                            onChange={(e) => handleUpdateNode({ ...selectedNode, name: e.target.value })}
                            className="text-2xl font-bold text-text-primary w-full p-2 -ml-2 rounded-md hover:bg-gray-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        
                        <div className="mt-6">
                            <h3 className="text-lg font-semibold mb-2">기능 상세</h3>
                            <textarea 
                                value={selectedNode.featureDetails}
                                onChange={(e) => handleUpdateNode({ ...selectedNode, featureDetails: e.target.value })}
                                rows={4}
                                className="w-full p-2 border rounded-md text-sm"
                                placeholder="이 페이지의 기능에 대해 설명해주세요..."
                            />
                        </div>

                         <div className="mt-6">
                            <h3 className="text-lg font-semibold mb-2">메모</h3>
                            <textarea 
                                value={selectedNode.notes}
                                onChange={(e) => handleUpdateNode({ ...selectedNode, notes: e.target.value })}
                                rows={3}
                                className="w-full p-2 border rounded-md text-sm"
                                placeholder="메모나 코멘트를 추가하세요..."
                            />
                        </div>

                        <div className="mt-6">
                             <h3 className="text-lg font-semibold mb-2">연결된 요구사항</h3>
                            <div className="p-4 border rounded-lg max-h-80 overflow-y-auto">
                               {requirements.map(req => (
                                   <div key={req.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md">
                                       <div>
                                           <span className="font-medium text-sm text-gray-800">{req.id}</span>
                                           <p className="text-xs text-gray-500">{req.name}</p>
                                       </div>
                                       <button 
                                            onClick={() => handleRequirementLink(req.id)}
                                            className={`px-3 py-1 text-xs rounded-full ${selectedNode.linkedRequirements.includes(req.id) ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                        >
                                           {selectedNode.linkedRequirements.includes(req.id) ? '연결 해제' : '연결'}
                                       </button>
                                   </div>
                               ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-text-secondary">
                        IA 트리에서 노드를 선택하여 상세 정보를 확인하세요.
                    </div>
                )}
            </main>
        </div>
    );
};