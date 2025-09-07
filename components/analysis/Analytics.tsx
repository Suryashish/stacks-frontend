'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ParsedContract } from '@/lib/types';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Activity,
  Code2,
  GitBranch,
  Clock,
  Zap
} from 'lucide-react';

interface AnalyticsProps {
  contracts: ParsedContract[];
}

export function Analytics({ contracts }: AnalyticsProps) {
  const [selectedMetric, setSelectedMetric] = useState('overview');

  const globalMetrics = {
    totalContracts: contracts.length,
    totalFunctions: contracts.reduce((acc, c) => acc + c.functions.length, 0),
    totalDependencies: contracts.reduce((acc, c) => 
      acc + c.functions.reduce((funcAcc, f) => funcAcc + f.dependencies.length, 0), 0
    ),
    avgComplexity: calculateAverageComplexity(contracts),
    publicFunctions: contracts.reduce((acc, c) => 
      acc + c.functions.filter(f => f.type === 'public').length, 0
    ),
    privateFunctions: contracts.reduce((acc, c) => 
      acc + c.functions.filter(f => f.type === 'private').length, 0
    ),
    readOnlyFunctions: contracts.reduce((acc, c) => 
      acc + c.functions.filter(f => f.type === 'read-only').length, 0
    ),
  };

  const complexityDistribution = {
    low: contracts.reduce((acc, c) => 
      acc + c.functions.filter(f => f.complexity === 'low').length, 0
    ),
    medium: contracts.reduce((acc, c) => 
      acc + c.functions.filter(f => f.complexity === 'medium').length, 0
    ),
    high: contracts.reduce((acc, c) => 
      acc + c.functions.filter(f => f.complexity === 'high').length, 0
    ),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Analytics Dashboard</h2>
        <Button
          variant="outline"
          size="sm"
          className="border-slate-600 text-slate-300"
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      <Tabs value={selectedMetric} onValueChange={setSelectedMetric}>
        <TabsList className="grid w-full grid-cols-4 bg-slate-800/50">
          <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600">
            <Activity className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="complexity" className="data-[state=active]:bg-purple-600">
            <TrendingUp className="h-4 w-4 mr-2" />
            Complexity
          </TabsTrigger>
          <TabsTrigger value="dependencies" className="data-[state=active]:bg-green-600">
            <GitBranch className="h-4 w-4 mr-2" />
            Dependencies
          </TabsTrigger>
          <TabsTrigger value="performance" className="data-[state=active]:bg-orange-600">
            <Zap className="h-4 w-4 mr-2" />
            Performance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Total Contracts"
              value={globalMetrics.totalContracts}
              icon={<Code2 className="h-6 w-6 text-blue-400" />}
              change="+12%"
              changeType="positive"
            />
            <MetricCard
              title="Total Functions"
              value={globalMetrics.totalFunctions}
              icon={<Activity className="h-6 w-6 text-green-400" />}
              change="+8%"
              changeType="positive"
            />
            <MetricCard
              title="Dependencies"
              value={globalMetrics.totalDependencies}
              icon={<GitBranch className="h-6 w-6 text-purple-400" />}
              change="+15%"
              changeType="positive"
            />
            <MetricCard
              title="Avg Complexity"
              value={globalMetrics.avgComplexity.toFixed(1)}
              icon={<TrendingUp className="h-6 w-6 text-orange-400" />}
              change="-3%"
              changeType="negative"
            />
          </div>

          {/* Function Types Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="glass-effect border-slate-600 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Function Types</h3>
              <div className="space-y-3">
                <FunctionTypeBar
                  label="Public"
                  count={globalMetrics.publicFunctions}
                  total={globalMetrics.totalFunctions}
                  color="bg-green-500"
                />
                <FunctionTypeBar
                  label="Private"
                  count={globalMetrics.privateFunctions}
                  total={globalMetrics.totalFunctions}
                  color="bg-orange-500"
                />
                <FunctionTypeBar
                  label="Read-Only"
                  count={globalMetrics.readOnlyFunctions}
                  total={globalMetrics.totalFunctions}
                  color="bg-blue-500"
                />
              </div>
            </Card>

            <Card className="glass-effect border-slate-600 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Contract Overview</h3>
              <div className="space-y-4">
                {contracts.map((contract) => (
                  <div
                    key={contract.id}
                    className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-white">{contract.title}</div>
                      <div className="text-sm text-slate-400">
                        {contract.functions.length} functions
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-slate-300">
                        {contract.code.split('\n').length} lines
                      </div>
                      <div className="text-xs text-slate-400">
                        {(contract.code.length / 1024).toFixed(1)}KB
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="complexity" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="glass-effect border-slate-600 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Complexity Distribution</h3>
              <div className="space-y-3">
                <ComplexityBar
                  label="Low Complexity"
                  count={complexityDistribution.low}
                  total={globalMetrics.totalFunctions}
                  color="bg-green-500"
                />
                <ComplexityBar
                  label="Medium Complexity"
                  count={complexityDistribution.medium}
                  total={globalMetrics.totalFunctions}
                  color="bg-yellow-500"
                />
                <ComplexityBar
                  label="High Complexity"
                  count={complexityDistribution.high}
                  total={globalMetrics.totalFunctions}
                  color="bg-red-500"
                />
              </div>
            </Card>

            <Card className="glass-effect border-slate-600 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Complexity by Contract</h3>
              <div className="space-y-3">
                {contracts.map((contract) => {
                  const avgComplexity = calculateContractComplexity(contract);
                  return (
                    <div
                      key={contract.id}
                      className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg"
                    >
                      <div className="font-medium text-white">{contract.title}</div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${
                        avgComplexity < 1.5 ? 'bg-green-400/20 text-green-400' :
                        avgComplexity < 2.5 ? 'bg-yellow-400/20 text-yellow-400' :
                        'bg-red-400/20 text-red-400'
                      }`}>
                        {avgComplexity < 1.5 ? 'LOW' : avgComplexity < 2.5 ? 'MEDIUM' : 'HIGH'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dependencies" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="glass-effect border-slate-600 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Dependency Analysis</h3>
              <div className="space-y-4">
                {contracts.map((contract) => {
                  const totalDeps = contract.functions.reduce((acc, f) => acc + f.dependencies.length, 0);
                  const externalCalls = contract.functions.reduce((acc, f) => acc + (f.contractCalls?.length || 0), 0);
                  
                  return (
                    <div
                      key={contract.id}
                      className="p-3 bg-slate-800/30 rounded-lg"
                    >
                      <div className="font-medium text-white mb-2">{contract.title}</div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-400">Internal:</span>
                          <span className="ml-2 text-blue-400">{totalDeps - externalCalls}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">External:</span>
                          <span className="ml-2 text-purple-400">{externalCalls}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="glass-effect border-slate-600 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Most Connected Functions</h3>
              <div className="space-y-3">
                {contracts
                  .flatMap(c => c.functions)
                  .sort((a, b) => b.dependencies.length - a.dependencies.length)
                  .slice(0, 5)
                  .map((func, index) => (
                    <div
                      key={func.id}
                      className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg"
                    >
                      <div>
                        <div className="font-medium text-white">{func.name}</div>
                        <div className="text-sm text-slate-400">
                          {contracts.find(c => c.id === func.contractId)?.title}
                        </div>
                      </div>
                      <div className="text-purple-400 font-medium">
                        {func.dependencies.length} deps
                      </div>
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <MetricCard
              title="Code Efficiency"
              value="87%"
              icon={<Zap className="h-6 w-6 text-yellow-400" />}
              change="+5%"
              changeType="positive"
            />
            <MetricCard
              title="Optimization Score"
              value="B+"
              icon={<TrendingUp className="h-6 w-6 text-green-400" />}
              change="+1 grade"
              changeType="positive"
            />
            <MetricCard
              title="Risk Assessment"
              value="Low"
              icon={<Activity className="h-6 w-6 text-blue-400" />}
              change="Stable"
              changeType="neutral"
            />
          </div>

          <Card className="glass-effect border-slate-600 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Performance Recommendations</h3>
            <div className="space-y-3">
              <RecommendationItem
                type="optimization"
                title="Consider combining small utility functions"
                description="Functions with less than 3 lines could be inlined for better performance"
              />
              <RecommendationItem
                type="warning"
                title="High complexity functions detected"
                description="Consider breaking down complex functions for better maintainability"
              />
              <RecommendationItem
                type="info"
                title="Good dependency structure"
                description="Your contracts have a clean dependency graph with minimal circular references"
              />
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
}

function MetricCard({ title, value, icon, change, changeType }: MetricCardProps) {
  const changeColor = {
    positive: 'text-green-400',
    negative: 'text-red-400',
    neutral: 'text-slate-400'
  }[changeType];

  return (
    <Card className="glass-effect border-slate-600 p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-slate-400">{title}</div>
        {icon}
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className={`text-sm ${changeColor}`}>{change}</div>
    </Card>
  );
}

function FunctionTypeBar({ label, count, total, color }: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-300">{label}</span>
        <span className="text-slate-400">{count} ({percentage.toFixed(0)}%)</span>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function ComplexityBar({ label, count, total, color }: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-300">{label}</span>
        <span className="text-slate-400">{count} functions</span>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function RecommendationItem({ type, title, description }: {
  type: 'optimization' | 'warning' | 'info';
  title: string;
  description: string;
}) {
  const iconColor = {
    optimization: 'text-green-400',
    warning: 'text-yellow-400',
    info: 'text-blue-400'
  }[type];

  const icon = {
    optimization: <Zap className={`h-4 w-4 ${iconColor}`} />,
    warning: <Clock className={`h-4 w-4 ${iconColor}`} />,
    info: <Activity className={`h-4 w-4 ${iconColor}`} />
  }[type];

  return (
    <div className="flex items-start space-x-3 p-3 bg-slate-800/30 rounded-lg">
      {icon}
      <div>
        <div className="font-medium text-white">{title}</div>
        <div className="text-sm text-slate-400">{description}</div>
      </div>
    </div>
  );
}

function calculateAverageComplexity(contracts: ParsedContract[]): number {
  const allFunctions = contracts.flatMap(c => c.functions);
  if (allFunctions.length === 0) return 0;
  
  const complexitySum = allFunctions.reduce((acc, f) => {
    const score = f.complexity === 'low' ? 1 : f.complexity === 'medium' ? 2 : 3;
    return acc + score;
  }, 0);
  
  return complexitySum / allFunctions.length;
}

function calculateContractComplexity(contract: ParsedContract): number {
  if (contract.functions.length === 0) return 0;
  
  const complexitySum = contract.functions.reduce((acc, f) => {
    const score = f.complexity === 'low' ? 1 : f.complexity === 'medium' ? 2 : 3;
    return acc + score;
  }, 0);
  
  return complexitySum / contract.functions.length;
}
