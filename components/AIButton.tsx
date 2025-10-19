import React from 'react';

interface AIButtonProps {
  onClick: () => void;
  isLoading: boolean;
  children: React.ReactNode;
  className?: string;
}

export const AIButton: React.FC<AIButtonProps> = ({ onClick, isLoading, children, className = '' }) => {
  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={`flex items-center justify-center px-3 py-1 text-sm font-medium text-white bg-indigo-500 rounded-md hover:bg-indigo-600 transition-colors disabled:bg-indigo-300 disabled:cursor-not-allowed ${className}`}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          생성 중...
        </>
      ) : (
        <>
           <svg className="h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.832 2.21a.75.75 0 0 1 .434.901l-1.16 3.896 2.892-1.614a.75.75 0 0 1 .966.733l-2.02 6.06a.75.75 0 0 1-1.396-.465l1.16-3.896-2.892 1.614a.75.75 0 0 1-.966-.733l2.02-6.06a.75.75 0 0 1 .966-.434Z" clipRule="evenodd" /><path d="M11.832 8.21a.75.75 0 0 1 .434.901l-1.16 3.896 2.892-1.614a.75.75 0 0 1 .966.733l-2.02 6.06a.75.75 0 0 1-1.396-.465l1.16-3.896-2.892 1.614a.75.75 0 0 1-.966-.733l2.02-6.06a.75.75 0 0 1 .966-.434Z" /><path fillRule="evenodd" d="M5.832 6.21a.75.75 0 0 1 .434.901l-1.16 3.896 2.892-1.614a.75.75 0 0 1 .966.733l-2.02 6.06a.75.75 0 0 1-1.396-.465l1.16-3.896-2.892 1.614a.75.75 0 0 1-.966-.733l2.02-6.06a.75.75 0 0 1 .966-.434Z" clipRule="evenodd" /></svg>
          {children}
        </>
      )}
    </button>
  );
};