import { create } from 'zustand';
import { ParsedContract, ParsedFunction } from '@/lib/types';

interface ContractState {
  contracts: ParsedContract[];
  analysisResult: ParsedContract[];
  selectedContract: string | null;
  isAnalyzing: boolean;
  
  // Actions
  setContracts: (contracts: ParsedContract[]) => void;
  updateContract: (id: string, updates: Partial<ParsedContract>) => void;
  addContract: (contract: ParsedContract) => void;
  removeContract: (id: string) => void;
  setAnalysisResult: (result: ParsedContract[]) => void;
  setSelectedContract: (id: string | null) => void;
  setIsAnalyzing: (analyzing: boolean) => void;
  clearAnalysis: () => void;
}

export const useContractStore = create<ContractState>((set, get) => ({
  contracts: [],
  analysisResult: [],
  selectedContract: null,
  isAnalyzing: false,

  setContracts: (contracts) => set({ contracts }),
  
  updateContract: (id, updates) => set((state) => ({
    contracts: state.contracts.map((contract) =>
      contract.id === id ? { ...contract, ...updates } : contract
    ),
  })),

  addContract: (contract) => set((state) => ({
    contracts: [...state.contracts, contract],
  })),

  removeContract: (id) => set((state) => ({
    contracts: state.contracts.filter((contract) => contract.id !== id),
    selectedContract: state.selectedContract === id ? null : state.selectedContract,
  })),

  setAnalysisResult: (result) => set({ analysisResult: result }),
  
  setSelectedContract: (id) => set({ selectedContract: id }),
  
  setIsAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),
  
  clearAnalysis: () => set({ analysisResult: [] }),
}));
