'use client'; // <-- Mark as a Client Component

import { CodeEditor } from '@/components/editor/CodeEditor';
import { Button } from '@/components/ui/button';
import { ParsedContract } from '@/lib/types';
import { Wand2 } from 'lucide-react';

interface ContractInputAreaProps {
  contracts: ParsedContract[];
  setContracts: React.Dispatch<React.SetStateAction<ParsedContract[]>>;
  handleAnalysis: () => void;
}

export function ContractInputArea({
  contracts,
  setContracts,
  handleAnalysis,
}: ContractInputAreaProps) {
  const updateContractCode = (id: string, newCode: string) => {
    setContracts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, code: newCode } : c))
    );
  };

  return (
    <div className="w-full space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {contracts.map((contract) => (
          <CodeEditor
            key={contract.id}
            title={contract.title}
            code={contract.code}
            onCodeChange={(newCode) => updateContractCode(contract.id, newCode)}
          />
        ))}
      </div>
      <div className="flex justify-center">
        <Button
          size="lg"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
          onClick={handleAnalysis}
        >
          <Wand2 className="mr-2 h-5 w-5" />
          Analyze Dependencies
        </Button>
      </div>
    </div>
  );
}