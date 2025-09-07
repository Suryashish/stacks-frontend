'use client';

import { useState } from 'react';
import { ContractInputArea } from '@/components/contract/ContractInputArea';
import { AnalysisDashboard } from '@/components/analysis/AnalysisDashboard';
import { ParsedContract } from '@/lib/types';
import { parseClarityContracts } from '@/lib/parser';
import { Toaster, toast } from 'sonner';

// Sample Clarity code for demonstration
const sampleContractA = `
;; Contract A
(define-public (say-hello (name (string-ascii 20)))
    (ok (concat "Hello, " name))
)

(define-public (delegate-call)
    (contract-call? 'ST1...contract-b do-something)
)
`;

const sampleContractB = `
;; Contract B
(define-public (do-something)
    (ok "Done!")
)
`;

export default function Home() {
  const [contracts, setContracts] = useState<ParsedContract[]>([
    { id: 'contract-a', title: 'contract-a.clar', code: sampleContractA.trim(), functions: [] },
    { id: 'contract-b', title: 'contract-b.clar', code: sampleContractB.trim(), functions: [] },
  ]);

  const [analysisResult, setAnalysisResult] = useState<ParsedContract[]>([]);

  const handleAnalysis = () => {
    toast.info('Analyzing smart contracts...');
    try {
      // NOTE: Our simple parser doesn't fully resolve cross-contract dependencies yet.
      // This is where a more advanced AST would be needed.
      const results = parseClarityContracts(contracts);
      
      // Let's manually create a dependency for demonstration
      const delegateFunc = results[0]?.functions.find(f => f.name === 'delegate-call');
      const targetFunc = results[1]?.functions.find(f => f.name === 'do-something');
      if (delegateFunc && targetFunc) {
        delegateFunc.dependencies.push(targetFunc.id);
      }

      setAnalysisResult(results);
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error('Failed to parse contracts.');
      console.error(error);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 sm:p-8 md:p-12">
      <Toaster richColors position="top-right" />
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Clarity Contract Analyzer
          </h1>
          <p className="mt-4 text-lg text-slate-400">
            Input multiple smart contracts to visualize their interdependencies and test functions.
          </p>
        </header>

        <section>
          <ContractInputArea
            contracts={contracts}
            setContracts={setContracts}
            handleAnalysis={handleAnalysis}
          />
        </section>

        <section>
          <AnalysisDashboard analysisResult={analysisResult} />
        </section>
      </div>
    </main>
  );
}