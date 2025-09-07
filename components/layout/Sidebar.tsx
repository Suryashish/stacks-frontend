'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  FolderOpen,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useContractStore } from '@/lib/store';
import { ParsedContract } from '@/lib/types';

interface SidebarProps {
  onNewContract: () => void;
}

export function Sidebar({ onNewContract }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const { 
    contracts, 
    selectedContract, 
    setSelectedContract, 
    removeContract 
  } = useContractStore();

  const filteredContracts = contracts.filter(contract =>
    contract.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contract.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isCollapsed) {
    return (
      <div className="w-16 glass-effect border-r border-white/10 p-2 flex flex-col items-center space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(false)}
          className="text-slate-400 hover:text-white p-2"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onNewContract}
          className="text-blue-400 hover:text-white hover:bg-blue-400/10 p-2"
        >
          <Plus className="h-4 w-4" />
        </Button>

        <div className="flex-1 flex flex-col space-y-2 w-full">
          {contracts.slice(0, 3).map((contract) => (
            <Button
              key={contract.id}
              variant="ghost"
              size="sm"
              onClick={() => setSelectedContract(contract.id)}
              className={`p-2 w-full ${
                selectedContract === contract.id
                  ? 'bg-blue-400/20 text-blue-400'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <FileText className="h-4 w-4" />
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 glass-effect border-r border-white/10 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center">
            <FolderOpen className="h-5 w-5 mr-2 text-blue-400" />
            Contracts
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(true)}
            className="text-slate-400 hover:text-white p-1"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search contracts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-slate-800/50 border-slate-600 text-white placeholder-slate-400"
          />
        </div>

        {/* New Contract Button */}
        <Button
          onClick={onNewContract}
          className="w-full mt-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Contract
        </Button>
      </div>

      {/* Contracts List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filteredContracts.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400 text-sm">
              {searchTerm ? 'No contracts found' : 'No contracts yet'}
            </p>
            <p className="text-slate-500 text-xs mt-1">
              {searchTerm ? 'Try a different search term' : 'Create your first contract to get started'}
            </p>
          </div>
        ) : (
          filteredContracts.map((contract) => (
            <ContractCard
              key={contract.id}
              contract={contract}
              isSelected={selectedContract === contract.id}
              onSelect={() => setSelectedContract(contract.id)}
              onDelete={() => removeContract(contract.id)}
            />
          ))
        )}
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-white/10">
        <div className="text-xs text-slate-400 space-y-1">
          <div className="flex justify-between">
            <span>Total Contracts:</span>
            <span className="text-white">{contracts.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Functions:</span>
            <span className="text-white">
              {contracts.reduce((acc, contract) => acc + (contract.functions?.length || 0), 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ContractCardProps {
  contract: ParsedContract;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function ContractCard({ contract, isSelected, onSelect, onDelete }: ContractCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  const functionCount = contract.functions?.length || 0;
  const codeLines = contract.code.split('\n').length;

  return (
    <Card
      className={`p-3 cursor-pointer transition-all duration-200 border ${
        isSelected
          ? 'border-blue-400/50 bg-blue-400/10 shadow-lg shadow-blue-400/20'
          : 'border-slate-600 bg-slate-800/30 hover:border-slate-500 hover:bg-slate-700/30'
      }`}
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-2">
            <FileText className={`h-4 w-4 ${isSelected ? 'text-blue-400' : 'text-slate-400'}`} />
            <h3 className={`font-medium truncate ${isSelected ? 'text-blue-300' : 'text-white'}`}>
              {contract.title}
            </h3>
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Functions:</span>
              <span className={isSelected ? 'text-blue-300' : 'text-slate-300'}>
                {functionCount}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Lines:</span>
              <span className={isSelected ? 'text-blue-300' : 'text-slate-300'}>
                {codeLines}
              </span>
            </div>
          </div>
        </div>

        {isHovered && (
          <div className="flex space-x-1 ml-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-red-400/10"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
