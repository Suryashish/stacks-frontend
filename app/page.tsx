'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { ContractInputArea } from '@/components/contract/ContractInputArea';
import { AnalysisDashboard } from '@/components/analysis/AnalysisDashboard';
import { ParsedContract } from '@/lib/types';
import { parseClarityContracts } from '@/lib/parser';
import { useContractStore } from '@/lib/store';
import { Toaster, toast } from 'sonner';

// Sample Clarity code for demonstration
const sampleContractA = `
;; Contract A - Token Contract
(define-fungible-token example-token)

(define-public (mint (amount uint) (recipient principal))
    (ft-mint? example-token amount recipient)
)

(define-public (transfer (amount uint) (sender principal) (recipient principal))
    (ft-transfer? example-token amount sender recipient)
)

(define-public (get-balance (owner principal))
    (ok (ft-get-balance example-token owner))
)

(define-public (delegate-call)
    (contract-call? 'ST1...contract-b validate-transfer tx-sender u100)
)
`;

const sampleContractB = `
;; Contract B - Validation Contract
(define-read-only (get-user-status (user principal))
    (ok "active")
)

(define-public (validate-transfer (sender principal) (amount uint))
    (let ((status (unwrap! (get-user-status sender) (err u1))))
        (if (is-eq status "active")
            (ok true)
            (err u2)
        )
    )
)

(define-public (batch-validate (transfers (list 10 {sender: principal, amount: uint})))
    (ok (map validate-single-transfer transfers))
)

(define-private (validate-single-transfer (transfer {sender: principal, amount: uint}))
    (validate-transfer (get sender transfer) (get amount transfer))
)
`;

export default function Home() {
  const [contracts, setContracts] = useState<ParsedContract[]>([]);
  const [analysisResult, setAnalysisResult] = useState<ParsedContract[]>([]);
  const [showSidebar, setShowSidebar] = useState(true);
  
  const { 
    setIsAnalyzing, 
    isAnalyzing,
    setAnalysisResult: setStoreAnalysisResult 
  } = useContractStore();

  // Initialize with sample contracts
  useEffect(() => {
    const initialContracts: ParsedContract[] = [
      { 
        id: 'contract-a', 
        title: 'token-contract.clar', 
        code: sampleContractA.trim(), 
        functions: [] 
      },
      { 
        id: 'contract-b', 
        title: 'validation-contract.clar', 
        code: sampleContractB.trim(), 
        functions: [] 
      },
    ];
    setContracts(initialContracts);
  }, []);

  const handleAnalysis = async () => {
    if (contracts.length === 0) {
      toast.error('No contracts to analyze');
      return;
    }

    setIsAnalyzing(true);
    toast.info('Analyzing smart contracts...', {
      description: 'Parsing functions and dependencies'
    });

    try {
      // Simulate analysis delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const results = parseClarityContracts(contracts);
      
      // Enhanced dependency analysis
      results.forEach((contract, index) => {
        contract.functions.forEach(func => {
          // Check for contract-call? patterns
          const contractCallRegex = /\(contract-call\?\s+'[^']*(\w+)\s+(\w+)/g;
          let match;
          
          while ((match = contractCallRegex.exec(func.code)) !== null) {
            const targetContractName = match[1];
            const targetFunctionName = match[2];
            
            // Find target function in other contracts
            results.forEach(targetContract => {
              if (targetContract.id !== contract.id) {
                const targetFunction = targetContract.functions.find(
                  f => f.name === targetFunctionName
                );
                if (targetFunction) {
                  func.dependencies.push(targetFunction.id);
                }
              }
            });
          }
        });
      });

      setAnalysisResult(results);
      setStoreAnalysisResult(results);
      
      const totalFunctions = results.reduce((acc, contract) => acc + contract.functions.length, 0);
      const totalDependencies = results.reduce((acc, contract) => 
        acc + contract.functions.reduce((funcAcc, func) => funcAcc + func.dependencies.length, 0), 0
      );

      toast.success('Analysis complete!', {
        description: `Found ${totalFunctions} functions with ${totalDependencies} dependencies`
      });
    } catch (error) {
      toast.error('Failed to analyze contracts', {
        description: 'Please check your contract syntax and try again'
      });
      console.error('Analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewContract = () => {
    const newId = `contract-${Date.now()}`;
    const newContract: ParsedContract = {
      id: newId,
      title: `new-contract-${contracts.length + 1}.clar`,
      code: `;; New Clarity Smart Contract\n;; Created: ${new Date().toLocaleDateString()}\n\n(define-public (hello)\n    (ok "Hello, World!")\n)\n\n(define-read-only (get-info)\n    {\n        name: "New Contract",\n        version: "1.0.0"\n    }\n)`,
      functions: []
    };

    setContracts(prev => [...prev, newContract]);
    toast.success('New contract created!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <Toaster 
        richColors 
        position="top-right" 
        toastOptions={{
          className: 'glass-effect border-slate-600'
        }}
      />
      
      {/* Header */}
      <Header 
        onNewContract={handleNewContract}
        onAnalyze={handleAnalysis}
        isAnalyzing={isAnalyzing}
      />

      <div className="flex h-[calc(100vh-64px)]">
        {/* Sidebar */}
        {showSidebar && (
          <Sidebar onNewContract={handleNewContract} />
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto p-6 space-y-8">
            {/* Hero Section */}
            <div className="text-center py-8">
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
                <span className="text-shimmer animate-gradient bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500">
                  Clarity Contract Analyzer
                </span>
              </h1>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
                Analyze, visualize, and test your Clarity smart contracts with our advanced 
                dependency tracking and function analysis platform.
              </p>
              
              {/* Quick Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 max-w-2xl mx-auto">
                <div className="glass-effect rounded-lg p-4 border border-white/10">
                  <div className="text-2xl font-bold text-blue-400">{contracts.length}</div>
                  <div className="text-sm text-slate-400">Contracts</div>
                </div>
                <div className="glass-effect rounded-lg p-4 border border-white/10">
                  <div className="text-2xl font-bold text-purple-400">
                    {analysisResult.reduce((acc, contract) => acc + contract.functions.length, 0)}
                  </div>
                  <div className="text-sm text-slate-400">Functions</div>
                </div>
                <div className="glass-effect rounded-lg p-4 border border-white/10">
                  <div className="text-2xl font-bold text-pink-400">
                    {analysisResult.reduce((acc, contract) => 
                      acc + contract.functions.reduce((funcAcc, func) => funcAcc + func.dependencies.length, 0), 0
                    )}
                  </div>
                  <div className="text-sm text-slate-400">Dependencies</div>
                </div>
              </div>
            </div>

            {/* Contract Input Section */}
            <section className="space-y-6">
              <ContractInputArea
                contracts={contracts}
                setContracts={setContracts}
                handleAnalysis={handleAnalysis}
              />
            </section>

            {/* Analysis Results */}
            {analysisResult.length > 0 && (
              <section className="space-y-6">
                <div className="text-center">
                  <div className="inline-flex items-center px-4 py-2 bg-green-400/10 border border-green-400/20 rounded-full">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse" />
                    <span className="text-green-400 text-sm font-medium">Analysis Complete</span>
                  </div>
                </div>
                <AnalysisDashboard analysisResult={analysisResult} />
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}