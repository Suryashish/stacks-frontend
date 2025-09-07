import { ParsedContract, ParsedFunction } from './types';

export interface ParseResult {
  contracts: ParsedContract[];
  metrics: {
    totalFunctions: number;
    publicFunctions: number;
    privateFunctions: number;
    readOnlyFunctions: number;
    dependencies: number;
    complexity: 'low' | 'medium' | 'high';
  };
}

// Enhanced parser with better Clarity syntax support
export function parseClarityContracts(contracts: ParsedContract[]): ParsedContract[] {
  return contracts.map(contract => {
    const functions: ParsedFunction[] = [];

    // Parse different types of functions
    const functionTypes = [
      { 
        regex: /\(define-public\s+\(([\w-]+)\s*(.*?)\)\s*([\s\S]*?)\n\)/g, 
        type: 'public' 
      },
      { 
        regex: /\(define-private\s+\(([\w-]+)\s*(.*?)\)\s*([\s\S]*?)\n\)/g, 
        type: 'private' 
      },
      { 
        regex: /\(define-read-only\s+\(([\w-]+)\s*(.*?)\)\s*([\s\S]*?)\n\)/g, 
        type: 'read-only' 
      },
    ];

    functionTypes.forEach(({ regex, type }) => {
      let match;
      const regexCopy = new RegExp(regex.source, regex.flags);
      
      while ((match = regexCopy.exec(contract.code)) !== null) {
        const functionName = match[1];
        const argsString = match[2] || '';
        const body = match[3] || '';

        const args = parseArguments(argsString);
        const functionId = `${contract.id}::${functionName}`;
        
        // Enhanced dependency analysis
        const dependencies = findDependencies(body, contracts, contract.id);
        
        // Analyze function complexity
        const complexity = calculateComplexity(body);
        
        // Extract return type
        const returnType = extractReturnType(body);
        
        // Find contract calls
        const contractCalls = findContractCalls(body);

        functions.push({
          id: functionId,
          name: functionName,
          contractId: contract.id,
          type: type as 'public' | 'private' | 'read-only',
          args,
          returnType,
          logicSummary: generateLogicSummary(body),
          dependencies,
          complexity,
          contractCalls,
          code: body.trim(),
        });
      }
    });

    // Parse constants and variables
    const constants = parseConstants(contract.code);
    const variables = parseVariables(contract.code);

    return { 
      ...contract, 
      functions,
      constants,
      variables,
      metrics: calculateContractMetrics(functions, contract.code)
    };
  });
}

function parseArguments(argsString: string): Array<{ name: string; type: string }> {
  if (!argsString.trim()) return [];
  
  const args: Array<{ name: string; type: string }> = [];
  const argRegex = /\(\s*([\w-]+)\s+([\w-<>?]+)\s*\)/g;
  let match;

  while ((match = argRegex.exec(argsString)) !== null) {
    args.push({
      name: match[1],
      type: match[2]
    });
  }

  return args;
}

function findDependencies(body: string, contracts: ParsedContract[], currentContractId: string): string[] {
  const dependencies: string[] = [];
  
  // Find contract-call? patterns
  const contractCallRegex = /\(contract-call\?\s+'?([^'\s]+)'?\s+([\w-]+)/g;
  let match;

  while ((match = contractCallRegex.exec(body)) !== null) {
    const targetContract = match[1];
    const targetFunction = match[2];
    
    // Try to resolve to actual function ID
    const resolvedDep = resolveContractCall(targetContract, targetFunction, contracts);
    if (resolvedDep && resolvedDep !== currentContractId) {
      dependencies.push(resolvedDep);
    }
  }

  // Find internal function calls
  const internalCallRegex = /\(\s*([\w-]+)\s+/g;
  while ((match = internalCallRegex.exec(body)) !== null) {
    const functionName = match[1];
    
    // Skip built-in functions
    if (!isBuiltinFunction(functionName)) {
      const internalDep = `${currentContractId}::${functionName}`;
      if (!dependencies.includes(internalDep)) {
        dependencies.push(internalDep);
      }
    }
  }

  return dependencies;
}

function resolveContractCall(contractIdentifier: string, functionName: string, contracts: ParsedContract[]): string | null {
  // Simple resolution - in a real app, you'd need proper contract address resolution
  const targetContract = contracts.find(c => 
    c.id.includes(contractIdentifier) || 
    c.title.includes(contractIdentifier) ||
    contractIdentifier.includes(c.id)
  );
  
  if (targetContract) {
    return `${targetContract.id}::${functionName}`;
  }
  
  return null;
}

function calculateComplexity(body: string): 'low' | 'medium' | 'high' {
  const complexity = 
    (body.match(/\(if\s/g) || []).length * 2 +
    (body.match(/\(let\s/g) || []).length * 1 +
    (body.match(/\(match\s/g) || []).length * 3 +
    (body.match(/\(fold\s/g) || []).length * 3 +
    (body.match(/\(map\s/g) || []).length * 2 +
    (body.split('\n').length) * 0.1;

  if (complexity < 5) return 'low';
  if (complexity < 15) return 'medium';
  return 'high';
}

function extractReturnType(body: string): string {
  // Look for explicit response types
  if (body.includes('(ok ')) return 'response';
  if (body.includes('(err ')) return 'response';
  if (body.includes('uint')) return 'uint';
  if (body.includes('principal')) return 'principal';
  if (body.includes('string-ascii')) return 'string-ascii';
  if (body.includes('bool')) return 'bool';
  
  return 'unknown';
}

function generateLogicSummary(body: string): string {
  const lines = body.split('\n').filter(line => line.trim() && !line.trim().startsWith(';;'));
  
  if (lines.length === 0) return 'Empty function';
  if (lines.length === 1) return lines[0].trim().substring(0, 100) + '...';
  
  // Create a concise summary
  const summary = lines.slice(0, 3).map(line => line.trim()).join(' ');
  return summary.substring(0, 150) + (summary.length > 150 ? '...' : '');
}

function findContractCalls(body: string): Array<{ contract: string; function: string }> {
  const calls: Array<{ contract: string; function: string }> = [];
  const contractCallRegex = /\(contract-call\?\s+'?([^'\s]+)'?\s+([\w-]+)/g;
  let match;

  while ((match = contractCallRegex.exec(body)) !== null) {
    calls.push({
      contract: match[1],
      function: match[2]
    });
  }

  return calls;
}

function parseConstants(code: string): Array<{ name: string; type: string; value: string }> {
  const constants: Array<{ name: string; type: string; value: string }> = [];
  const constRegex = /\(define-constant\s+([\w-]+)\s+(.*?)\)/g;
  let match;

  while ((match = constRegex.exec(code)) !== null) {
    constants.push({
      name: match[1],
      type: inferType(match[2]),
      value: match[2].trim()
    });
  }

  return constants;
}

function parseVariables(code: string): Array<{ name: string; type: string; initialValue: string }> {
  const variables: Array<{ name: string; type: string; initialValue: string }> = [];
  const varRegex = /\(define-data-var\s+([\w-]+)\s+([\w-<>?]+)\s+(.*?)\)/g;
  let match;

  while ((match = varRegex.exec(code)) !== null) {
    variables.push({
      name: match[1],
      type: match[2],
      initialValue: match[3].trim()
    });
  }

  return variables;
}

function inferType(value: string): string {
  if (value.startsWith('u')) return 'uint';
  if (value.startsWith('"')) return 'string-ascii';
  if (value === 'true' || value === 'false') return 'bool';
  if (value.startsWith("'ST") || value.startsWith("'SP")) return 'principal';
  return 'unknown';
}

function calculateContractMetrics(functions: ParsedFunction[], code: string) {
  const totalFunctions = functions.length;
  const publicFunctions = functions.filter(f => f.type === 'public').length;
  const privateFunctions = functions.filter(f => f.type === 'private').length;
  const readOnlyFunctions = functions.filter(f => f.type === 'read-only').length;
  const dependencies = functions.reduce((acc, f) => acc + f.dependencies.length, 0);
  
  const avgComplexity = functions.length > 0 
    ? functions.reduce((acc, f) => {
        const score = f.complexity === 'low' ? 1 : f.complexity === 'medium' ? 2 : 3;
        return acc + score;
      }, 0) / functions.length
    : 0;

  const complexity: 'low' | 'medium' | 'high' = 
    avgComplexity < 1.5 ? 'low' : avgComplexity < 2.5 ? 'medium' : 'high';

  return {
    totalFunctions,
    publicFunctions,
    privateFunctions,
    readOnlyFunctions,
    dependencies,
    complexity,
    linesOfCode: code.split('\n').length,
    codeSize: code.length
  };
}

function isBuiltinFunction(name: string): boolean {
  const builtins = [
    'ok', 'err', 'some', 'none', 'let', 'if', 'and', 'or', 'not', 'is-eq', 'is-some',
    'unwrap!', 'unwrap-err!', 'unwrap-panic', 'try!', 'asserts!', 'expect!',
    'begin', 'list', 'cons', 'append', 'len', 'fold', 'map', 'filter', 'concat',
    'as-contract', 'contract-caller', 'tx-sender', 'block-height', 'burn-block-height',
    'at-block', 'get-block-info?', 'print', 'contract-call?', 'var-get', 'var-set',
    'map-get?', 'map-set', 'map-insert', 'map-delete', 'ft-get-balance', 'ft-transfer?',
    'ft-mint?', 'ft-burn?', 'nft-get-owner?', 'nft-transfer?', 'nft-mint?', 'nft-burn?'
  ];
  
  return builtins.includes(name);
}