import { ParsedContract, ParsedFunction } from '@/lib/types';
import { FunctionCard } from './FunctionCard';
import { DependencyGraph } from './DependencyGraph';

interface AnalysisDashboardProps {
  analysisResult: ParsedContract[];
}

export function AnalysisDashboard({ analysisResult }: AnalysisDashboardProps) {
  if (analysisResult.length === 0) {
    return null; // Don't render anything if no analysis has been run
  }

  const allFunctions = analysisResult.flatMap((c) => c.functions);

  return (
    <div className="w-full space-y-10 mt-12">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-4">
          Dependency Graph
        </h2>
        <p className="text-slate-400 mb-6">
          Visual representation of how your smart contracts and their functions
          interact.
        </p>
        <DependencyGraph contracts={analysisResult} />
      </div>

      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-6">
          Detected Functions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allFunctions.map((func) => (
            <FunctionCard key={func.id} func={func} />
          ))}
        </div>
      </div>
    </div>
  );
}