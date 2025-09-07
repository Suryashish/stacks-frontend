'use client'; // <-- Mark as a Client Component

import Editor from '@monaco-editor/react';
import { Card } from '@/components/ui/card';

interface CodeEditorProps {
  title: string;
  code: string;
  onCodeChange: (newCode: string) => void;
}

export function CodeEditor({ title, code, onCodeChange }: CodeEditorProps) {
  return (
    <Card className="flex flex-col h-[400px] w-full overflow-hidden border-2 border-slate-800 bg-[#1e1e1e]">
      <div className="bg-slate-900 text-slate-300 px-4 py-2 font-mono text-sm">
        {title}
      </div>
      <div className="flex-grow">
        <Editor
          height="100%"
          language="rust" // 'rust' provides decent highlighting for Clarity
          theme="vs-dark"
          value={code}
          onChange={(value: any) => onCodeChange(value || '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            scrollBeyondLastLine: false,
            wordWrap: 'on',
          }}
        />
      </div>
    </Card>
  );
}