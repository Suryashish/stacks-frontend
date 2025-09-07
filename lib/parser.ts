import { ParsedContract, ParsedFunction } from './types';

// VERY simplified parser using Regex. A real-world app needs a proper AST parser.
export function parseClarityContracts(contracts: ParsedContract[]): ParsedContract[] {
  return contracts.map(contract => {
    const functions: ParsedFunction[] = [];

    // Regex to find public functions: (define-public (function-name (arg1 type1) ...) (body))
    const publicFuncRegex = /\(define-public \(([\w-]+) \((.*?)\)\) ([\s\S]*?)\)\)/g;
    let match;

    while ((match = publicFuncRegex.exec(contract.code)) !== null) {
      const functionName = match[1];
      const argsString = match[2];
      const body = match[3];

      const args = argsString.trim().length > 0
        ? argsString.trim().split(')').map(argPart => {
            const parts = argPart.replace('(', '').trim().split(' ');
            return { name: parts[0] || '', type: parts[1] || 'unknown' };
          }).filter(arg => arg.name)
        : [];
      
      const functionId = `${contract.id}::${functionName}`;

      // Simplified dependency check: look for contract-call?
      const dependencies: string[] = [];
      const callRegex = /\(contract-call\? '([\w.-]+)/g;
      let callMatch;
      while ((callMatch = callRegex.exec(body)) !== null) {
        // This logic is too simple; it just finds the target contract name.
        // A full implementation needs to map this to a specific function ID.
        // For now, we'll just log the target.
        console.log(`Found call to ${callMatch[1]} in ${functionName}`);
        
        // In a real app, you would resolve `callMatch[1]` to a target function ID
        // e.g., dependencies.push('contract-b::target-function');
      }

      functions.push({
        id: functionId,
        name: functionName,
        contractId: contract.id,
        args,
        logicSummary: body.substring(0, 100).trim() + '...',
        dependencies,
      });
    }

    return { ...contract, functions };
  });
}