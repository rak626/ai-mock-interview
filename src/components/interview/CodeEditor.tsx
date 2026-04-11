'use client';

import { useRef, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import type { Extension } from '@codemirror/state';

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  className?: string;
}

const languageExtensions: Record<string, () => Extension> = {
  python: python,
  javascript: javascript,
  typescript: javascript,
  java: python,
  cpp: python,
  c: python,
  csharp: python,
  go: python,
  rust: python,
};

export function CodeEditor({ value, onChange, language = 'python', className = '' }: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const getLanguageExtension = () => {
    const extFn = languageExtensions[language];
    return extFn ? extFn() : python();
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    const editor = container.querySelector('.cm-editor') as HTMLElement;
    if (editor) {
      editor.style.height = '100%';
    }
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`flex flex-col flex-1 min-h-0 rounded-lg overflow-hidden bg-slate-800 ${className}`}
    >
      <CodeMirror
        value={value}
        height="100%"
        theme={oneDark}
        extensions={[getLanguageExtension()]}
        onChange={onChange}
        style={{ flex: 1 }}
        className="flex-1"
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightSpecialChars: true,
          foldGutter: true,
          drawSelection: true,
          dropCursor: true,
          allowMultipleSelections: true,
          indentOnInput: true,
          syntaxHighlighting: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: true,
          rectangularSelection: true,
          crosshairCursor: true,
          highlightActiveLine: true,
          highlightSelectionMatches: true,
          closeBracketsKeymap: true,
          defaultKeymap: true,
          searchKeymap: true,
          historyKeymap: true,
          foldKeymap: true,
          completionKeymap: true,
          lintKeymap: true,
        }}
      />
    </div>
  );
}
