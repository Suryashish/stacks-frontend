import { ParsedContract, ParsedFunction } from '@/lib/types';
import { FunctionCard } from './FunctionCard';
import { DependencyGraph } from './DependencyGraph';
import { Analytics } from './Analytics';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  GitBranch, 
  FunctionSquare, 
  BarChart3,
  Grid3X3,
  Activity
} from 'lucide-react';

interface AnalysisDashboardProps {
  analysisResult: ParsedContract[];
}

export function AnalysisDashboard({ analysisResult }: AnalysisDashboardProps) {
  if (analysisResult.length === 0) {
    return null; // Don't render anything if no analysis has been run
  }

  const allFunctions = analysisResult.flatMap((c) => c.functions);

  return (
    <div className="w-full space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-white mb-4">
          Analysis Dashboard
        </h2>
        <p className="text-slate-400 mb-6">
          Comprehensive analysis of your smart contracts including dependencies, 
          functions, and performance metrics.
        </p>
      </div>

      <Tabs defaultValue="graph" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-slate-800/50">
          <TabsTrigger 
            value="graph" 
            className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
          >
            <GitBranch className="h-4 w-4 mr-2" />
            Dependency Graph
          </TabsTrigger>
          <TabsTrigger 
            value="functions" 
            className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
          >
            <FunctionSquare className="h-4 w-4 mr-2" />
            Functions ({allFunctions.length})
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            className="data-[state=active]:bg-purple-600 data-[state=active]:text-white"
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
          <TabsTrigger 
            value="overview" 
            className="data-[state=active]:bg-orange-600 data-[state=active]:text-white"
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="graph" className="space-y-6 mt-8">
          <div className="glass-effect rounded-lg border border-slate-600 p-6">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <GitBranch className="h-5 w-5 mr-2 text-blue-400" />
              Contract Dependency Visualization
            </h3>
            <p className="text-slate-400 mb-6">
              Interactive graph showing how your smart contracts and their functions interact with each other.
            </p>
            <DependencyGraph contracts={analysisResult} />
          </div>
        </TabsContent>

        <TabsContent value="functions" className="space-y-6 mt-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white flex items-center">
                <FunctionSquare className="h-5 w-5 mr-2 text-green-400" />
                Detected Functions
              </h3>
              <div className="text-sm text-slate-400">
                {allFunctions.length} functions across {analysisResult.length} contracts
              </div>
            </div>
            
            {analysisResult.map((contract) => (
              <div key={contract.id} className="space-y-4">
                <div className="glass-effect rounded-lg border border-slate-600 p-4">
                  <h4 className="text-lg font-semibold text-white mb-2 flex items-center justify-between">
                    <span>{contract.title}</span>
                    <span className="text-sm text-slate-400 bg-slate-700/50 px-3 py-1 rounded-full">
                      {contract.functions.length} functions
                    </span>
                  </h4>
                  
                  {contract.functions.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">
                      No functions detected in this contract
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
                      {contract.functions.map((func) => (
                        <FunctionCard key={func.id} func={func} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6 mt-8">
          <Analytics contracts={analysisResult} />
        </TabsContent>

        <TabsContent value="overview" className="space-y-6 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Contract Summary */}
            <div className="glass-effect rounded-lg border border-slate-600 p-6">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                <Activity className="h-5 w-5 mr-2 text-orange-400" />
                Contract Summary
              </h3>
              <div className="space-y-4">
                {analysisResult.map((contract) => {
                  const publicFunctions = contract.functions.filter(f => f.type === 'public').length;
                  const privateFunctions = contract.functions.filter(f => f.type === 'private').length;
                  const readOnlyFunctions = contract.functions.filter(f => f.type === 'read-only').length;
                  
                  return (
                    <div key={contract.id} className="bg-slate-800/30 rounded-lg p-4 border border-slate-700">
                      <h4 className="font-semibold text-white mb-3">{contract.title}</h4>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Public:</span>
                            <span className="text-green-400">{publicFunctions}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Private:</span>
                            <span className="text-orange-400">{privateFunctions}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Read-only:</span>
                            <span className="text-blue-400">{readOnlyFunctions}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Lines:</span>
                            <span className="text-slate-300">{contract.code.split('\n').length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Size:</span>
                            <span className="text-slate-300">{(contract.code.length / 1024).toFixed(1)}KB</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Complexity:</span>
                            <span className={`capitalize ${
                              contract.metrics?.complexity === 'low' ? 'text-green-400' :
                              contract.metrics?.complexity === 'medium' ? 'text-yellow-400' :
                              'text-red-400'
                            }`}>
                              {contract.metrics?.complexity || 'unknown'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Global Statistics */}
            <div className="glass-effect rounded-lg border border-slate-600 p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Global Statistics</h3>
              <div className="space-y-4">
                <StatItem
                  label="Total Contracts"
                  value={analysisResult.length}
                  color="text-blue-400"
                />
                <StatItem
                  label="Total Functions"
                  value={allFunctions.length}
                  color="text-green-400"
                />
                <StatItem
                  label="Total Dependencies"
                  value={allFunctions.reduce((acc, f) => acc + f.dependencies.length, 0)}
                  color="text-purple-400"
                />
                <StatItem
                  label="Cross-contract Calls"
                  value={allFunctions.reduce((acc, f) => acc + (f.contractCalls?.length || 0), 0)}
                  color="text-orange-400"
                />
                <StatItem
                  label="Average Complexity"
                  value={calculateAverageComplexity(allFunctions).toFixed(1)}
                  color="text-yellow-400"
                />
                <StatItem
                  label="Total Lines of Code"
                  value={analysisResult.reduce((acc, c) => acc + c.code.split('\n').length, 0)}
                  color="text-pink-400"
                />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatItem({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-slate-700 last:border-b-0">
      <span className="text-slate-400">{label}</span>
      <span className={`font-semibold ${color}`}>{value}</span>
    </div>
  );
}

function calculateAverageComplexity(functions: ParsedFunction[]): number {
  if (functions.length === 0) return 0;
  
  const complexitySum = functions.reduce((acc, f) => {
    const score = f.complexity === 'low' ? 1 : f.complexity === 'medium' ? 2 : 3;
    return acc + score;
  }, 0);
  
  return complexitySum / functions.length;
}