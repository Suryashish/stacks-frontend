'use client';

import { useState } from 'react';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { ParsedContract } from '@/lib/types';
import { 
  Wand2, 
  Plus, 
  Upload, 
  FileText, 
  Copy,
  Download,
  Settings,
  Code2,
  Trash2
} from 'lucide-react';
import { useContractStore } from '@/lib/store';
import { toast } from 'sonner';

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
  const [isNewContractOpen, setIsNewContractOpen] = useState(false);
  const [newContractName, setNewContractName] = useState('');
  const [activeTab, setActiveTab] = useState(contracts[0]?.id || '');
  const { isAnalyzing } = useContractStore();

  const updateContractCode = (id: string, newCode: string) => {
    setContracts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, code: newCode } : c))
    );
  };

  const updateContractTitle = (id: string, newTitle: string) => {
    setContracts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
    );
  };

  const addNewContract = () => {
    if (!newContractName.trim()) {
      toast.error('Please enter a contract name');
      return;
    }

    const newId = `contract-${Date.now()}`;
    const newContract: ParsedContract = {
      id: newId,
      title: newContractName.endsWith('.clar') ? newContractName : `${newContractName}.clar`,
      code: `;; ${newContractName}\n;; New Clarity smart contract\n\n(define-public (hello)\n    (ok "Hello, World!")\n)`,
      functions: []
    };

    setContracts(prev => [...prev, newContract]);
    setActiveTab(newId);
    setNewContractName('');
    setIsNewContractOpen(false);
    toast.success('New contract created!');
  };

  const duplicateContract = (contract: ParsedContract) => {
    const newId = `${contract.id}-copy-${Date.now()}`;
    const duplicatedContract: ParsedContract = {
      ...contract,
      id: newId,
      title: `copy-of-${contract.title}`,
      functions: []
    };

    setContracts(prev => [...prev, duplicatedContract]);
    setActiveTab(newId);
    toast.success('Contract duplicated!');
  };

  const removeContract = (id: string) => {
    setContracts(prev => {
      const filtered = prev.filter(c => c.id !== id);
      if (activeTab === id && filtered.length > 0) {
        setActiveTab(filtered[0].id);
      }
      return filtered;
    });
    toast.success('Contract removed!');
  };

  if (contracts.length === 0) {
    return (
      <Card className="glass-effect border-slate-600 p-8">
        <div className="text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Code2 className="h-8 w-8 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No Contracts Yet
            </h3>
            <p className="text-slate-400 max-w-md mx-auto">
              Start by creating your first Clarity smart contract or upload existing ones to begin analysis.
            </p>
          </div>
          <div className="flex justify-center space-x-4">
            <Dialog open={isNewContractOpen} onOpenChange={setIsNewContractOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Contract
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-effect border-slate-600">
                <DialogHeader>
                  <DialogTitle className="text-white">Create New Contract</DialogTitle>
                  <DialogDescription className="text-slate-400">
                    Enter a name for your new Clarity smart contract
                  </DialogDescription>
                </DialogHeader>
                <Input
                  placeholder="my-contract"
                  value={newContractName}
                  onChange={(e) => setNewContractName(e.target.value)}
                  className="bg-slate-800/50 border-slate-600 text-white"
                  onKeyPress={(e) => e.key === 'Enter' && addNewContract()}
                />
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsNewContractOpen(false)}
                    className="border-slate-600 text-slate-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={addNewContract}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Create
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            <Button
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Files
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Smart Contracts</h2>
          <p className="text-slate-400 mt-1">
            Edit and manage your Clarity smart contracts
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Dialog open={isNewContractOpen} onOpenChange={setIsNewContractOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Contract
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-effect border-slate-600">
              <DialogHeader>
                <DialogTitle className="text-white">Create New Contract</DialogTitle>
                <DialogDescription className="text-slate-400">
                  Enter a name for your new Clarity smart contract
                </DialogDescription>
              </DialogHeader>
              <Input
                placeholder="my-contract"
                value={newContractName}
                onChange={(e) => setNewContractName(e.target.value)}
                className="bg-slate-800/50 border-slate-600 text-white"
                onKeyPress={(e) => e.key === 'Enter' && addNewContract()}
              />
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsNewContractOpen(false)}
                  className="border-slate-600 text-slate-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={addNewContract}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button
            size="sm"
            onClick={handleAnalysis}
            disabled={isAnalyzing}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0 glow"
          >
            {isAnalyzing ? (
              <>
                <div className="animate-spin h-4 w-4 mr-2 border-2 border-white/30 border-t-white rounded-full" />
                Analyzing...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4 mr-2" />
                Analyze Dependencies
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Contract Tabs */}
      <Card className="glass-effect border-slate-600 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="border-b border-slate-600 px-4 pt-4">
            <TabsList className="bg-slate-800/50 border border-slate-600">
              {contracts.map((contract) => (
                <TabsTrigger
                  key={contract.id}
                  value={contract.id}
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-300"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  {contract.title}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {contracts.map((contract) => (
            <TabsContent key={contract.id} value={contract.id} className="m-0">
              <ContractEditor
                contract={contract}
                onCodeChange={(newCode) => updateContractCode(contract.id, newCode)}
                onTitleChange={(newTitle) => updateContractTitle(contract.id, newTitle)}
                onDuplicate={() => duplicateContract(contract)}
                onRemove={() => removeContract(contract.id)}
                canRemove={contracts.length > 1}
              />
            </TabsContent>
          ))}
        </Tabs>
      </Card>
    </div>
  );
}

interface ContractEditorProps {
  contract: ParsedContract;
  onCodeChange: (code: string) => void;
  onTitleChange: (title: string) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  canRemove: boolean;
}

function ContractEditor({
  contract,
  onCodeChange,
  onTitleChange,
  onDuplicate,
  onRemove,
  canRemove
}: ContractEditorProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(contract.title);

  const handleTitleSave = () => {
    if (tempTitle.trim()) {
      onTitleChange(tempTitle.trim());
    } else {
      setTempTitle(contract.title);
    }
    setIsEditingTitle(false);
  };

  return (
    <div className="space-y-4 p-4">
      {/* Contract Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {isEditingTitle ? (
            <Input
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleTitleSave()}
              onBlur={handleTitleSave}
              className="text-lg font-semibold bg-slate-800/50 border-slate-600 text-white w-64"
              autoFocus
            />
          ) : (
            <h3
              className="text-lg font-semibold text-white cursor-pointer hover:text-blue-400 transition-colors"
              onClick={() => setIsEditingTitle(true)}
            >
              {contract.title}
            </h3>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onDuplicate}
            className="text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <Copy className="h-4 w-4" />
          </Button>
          
          {canRemove && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Code Editor */}
      <CodeEditor
        title=""
        code={contract.code}
        onCodeChange={onCodeChange}
        className="min-h-[400px]"
      />
    </div>
  );
}