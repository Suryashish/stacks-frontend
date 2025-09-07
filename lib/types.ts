export interface ParsedFunction {
  id: string;
  name: string;
  contractId: string;
  type: 'public' | 'private' | 'read-only';
  args: { name: string; type: string }[];
  returnType?: string;
  logicSummary: string;
  dependencies: string[]; // List of function IDs it calls
  complexity: 'low' | 'medium' | 'high';
  contractCalls: Array<{ contract: string; function: string }>;
  code: string;
}

export interface ParsedContract {
  id: string;
  title: string;
  code: string;
  functions: ParsedFunction[];
  constants?: Array<{ name: string; type: string; value: string }>;
  variables?: Array<{ name: string; type: string; initialValue: string }>;
  metrics?: {
    totalFunctions: number;
    publicFunctions: number;
    privateFunctions: number;
    readOnlyFunctions: number;
    dependencies: number;
    complexity: 'low' | 'medium' | 'high';
    linesOfCode: number;
    codeSize: number;
  };
}

export interface AnalysisResult {
  contracts: ParsedContract[];
  globalMetrics: {
    totalContracts: number;
    totalFunctions: number;
    totalDependencies: number;
    averageComplexity: number;
    crossContractCalls: number;
  };
}