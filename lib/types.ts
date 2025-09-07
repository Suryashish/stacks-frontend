export interface ParsedFunction {
  id: string;
  name: string;
  contractId: string;
  args: { name: string; type: string }[];
  logicSummary: string;
  dependencies: string[]; // List of function IDs it calls
}

export interface ParsedContract {
  id: string;
  title: string;
  code: string;
  functions: ParsedFunction[];
}