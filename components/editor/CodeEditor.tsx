'use client';

import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Copy, 
  Download, 
  Maximize2, 
  Minimize2, 
  RotateCcw,
  Save,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface CodeEditorProps {
  title: string;
  code: string;
  onCodeChange: (newCode: string) => void;
  className?: string;
  readOnly?: boolean;
  language?: string;
}

export function CodeEditor({ 
  title, 
  code, 
  onCodeChange, 
  className,
  readOnly = false,
  language = 'rust' // 'rust' provides decent highlighting for Clarity
}: CodeEditorProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [originalCode, setOriginalCode] = useState(code);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  useEffect(() => {
    setOriginalCode(code);
    setIsDirty(false);
  }, [code]);

  const handleCodeChange = (newCode: string | undefined) => {
    const safeCode = newCode ?? '';
    onCodeChange(safeCode);
    setIsDirty(safeCode !== originalCode);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Code copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy code');
    }
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = title || 'contract.clar';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Code downloaded!');
  };

  const resetCode = () => {
    onCodeChange(originalCode);
    setIsDirty(false);
    toast.success('Code reset to original');
  };

  const saveCode = () => {
    setOriginalCode(code);
    setIsDirty(false);
    toast.success('Changes saved!');
  };

  const lineCount = code.split('\n').length;
  const charCount = code.length;

  return (
    <Card className={cn(
      "flex flex-col overflow-hidden glass-effect border-slate-600",
      isFullscreen ? "fixed inset-4 z-50 h-auto" : "h-[400px]",
      className
    )}>
      {/* Header */}
      {title && (
        <div className="bg-slate-800/80 border-b border-slate-600 px-4 py-2 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-slate-300 font-mono text-sm">{title}</span>
            {isDirty && (
              <span className="text-xs text-amber-400 bg-amber-400/10 px-2 py-1 rounded">
                Unsaved changes
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="text-xs text-slate-400 hidden sm:block">
              {lineCount} lines • {charCount} chars
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className="text-slate-400 hover:text-white p-1"
              title={isPreviewMode ? "Edit Mode" : "Preview Mode"}
            >
              {isPreviewMode ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>

            {!readOnly && isDirty && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetCode}
                  className="text-orange-400 hover:text-orange-300 p-1"
                  title="Reset to original"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={saveCode}
                  className="text-green-400 hover:text-green-300 p-1"
                  title="Save changes"
                >
                  <Save className="h-4 w-4" />
                </Button>
              </>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={copyToClipboard}
              className="text-slate-400 hover:text-white p-1"
              title="Copy to clipboard"
            >
              <Copy className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={downloadCode}
              className="text-slate-400 hover:text-white p-1"
              title="Download file"
            >
              <Download className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="text-slate-400 hover:text-white p-1"
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      )}

      {/* Editor */}
      <div className="flex-grow relative">
        {isPreviewMode ? (
          <div className="h-full p-4 bg-slate-900/50 overflow-auto">
            <pre className="text-slate-300 font-mono text-sm whitespace-pre-wrap">
              {code}
            </pre>
          </div>
        ) : (
          <Editor
            height="100%"
            language={language}
            theme="vs-dark"
            value={code}
            onChange={handleCodeChange}
            options={{
              minimap: { enabled: isFullscreen },
              fontSize: 14,
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              readOnly,
              automaticLayout: true,
              padding: { top: 12, bottom: 12 },
              cursorBlinking: 'smooth',
              fontLigatures: true,
              smoothScrolling: true,
              contextmenu: true,
              quickSuggestions: !readOnly,
              suggestOnTriggerCharacters: !readOnly,
              parameterHints: { enabled: !readOnly },
              hover: { enabled: true },
              bracketPairColorization: { enabled: true },
              guides: {
                bracketPairs: true,
                indentation: true
              }
            }}
          />
        )}
      </div>

      {/* Footer */}
      <div className="bg-slate-800/50 border-t border-slate-600 px-4 py-2 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center space-x-4">
          <span>Clarity</span>
          <span>UTF-8</span>
          {!readOnly && <span>Spaces: 2</span>}
        </div>
        <div className="flex items-center space-x-4">
          <span>Line {lineCount}</span>
          <span>{charCount} characters</span>
        </div>
      </div>
    </Card>
  );
}