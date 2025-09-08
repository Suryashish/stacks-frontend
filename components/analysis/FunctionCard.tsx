import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ParsedFunction } from '@/lib/types';
import { FunctionTester } from '@/components/testing/FunctionTester';
import { 
  PlayCircle, 
  Cpu, 
  Code2, 
  Eye, 
  GitBranch,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface FunctionCardProps {
  func: ParsedFunction;
}

export function FunctionCard({ func }: FunctionCardProps) {
  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'low': return 'text-green-400 bg-green-400/10';
      case 'medium': return 'text-yellow-400 bg-yellow-400/10';
      case 'high': return 'text-red-400 bg-red-400/10';
      default: return 'text-slate-400 bg-slate-400/10';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'public': return <PlayCircle className="h-4 w-4 text-green-400" />;
      case 'private': return <Eye className="h-4 w-4 text-orange-400" />;
      case 'read-only': return <Code2 className="h-4 w-4 text-blue-400" />;
      default: return <Cpu className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <Card className="glass-effect border-slate-600 text-slate-200 hover:border-slate-500 transition-all duration-200 group">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            {getTypeIcon(func.type)}
            <span className="font-semibold">{func.name}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplexityColor(func.complexity)}`}>
              {func.complexity}
            </span>
            <span className="text-xs text-slate-400 capitalize bg-slate-700/50 px-2 py-1 rounded">
              {func.type}
            </span>
          </div>
        </CardTitle>
        
        {func.args.length > 0 && (
          <CardDescription className="font-mono text-xs text-slate-400 pt-1">
            <span className="text-slate-500">Args:</span> ({func.args.map((arg) => `${arg.name}: ${arg.type}`).join(', ')})
          </CardDescription>
        )}
        
        {func.returnType && (
          <CardDescription className="font-mono text-xs text-slate-400">
            <span className="text-slate-500">Returns:</span> {func.returnType}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Logic Summary */}
        <div>
          <h4 className="text-sm font-medium text-slate-300 mb-2">Logic Summary</h4>
          <p className="text-sm text-slate-300 font-mono bg-slate-800/50 p-3 rounded-md border border-slate-600">
            {func.logicSummary}
          </p>
        </div>

        {/* Dependencies */}
        {func.dependencies.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-slate-300 mb-2 flex items-center">
              <GitBranch className="h-4 w-4 mr-1" />
              Dependencies ({func.dependencies.length})
            </h4>
            <div className="space-y-1">
              {func.dependencies.slice(0, 3).map((dep, index) => (
                <div key={index} className="text-xs text-slate-400 bg-slate-800/30 px-2 py-1 rounded border border-slate-700">
                  {dep.split('::').pop() || dep}
                </div>
              ))}
              {func.dependencies.length > 3 && (
                <div className="text-xs text-slate-500 italic">
                  +{func.dependencies.length - 3} more...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Contract Calls */}
        {func.contractCalls && func.contractCalls.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-slate-300 mb-2 flex items-center">
              <Code2 className="h-4 w-4 mr-1" />
              External Calls ({func.contractCalls.length})
            </h4>
            <div className="space-y-1">
              {func.contractCalls.slice(0, 2).map((call, index) => (
                <div key={index} className="text-xs text-blue-400 bg-blue-400/10 px-2 py-1 rounded border border-blue-400/20">
                  {call.contract}::{call.function}
                </div>
              ))}
              {func.contractCalls.length > 2 && (
                <div className="text-xs text-slate-500 italic">
                  +{func.contractCalls.length - 2} more...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Metrics */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700">
          <div className="text-center">
            <div className="text-xs text-slate-400">Complexity</div>
            <div className={`text-sm font-semibold ${
              func.complexity === 'low' ? 'text-green-400' :
              func.complexity === 'medium' ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {func.complexity.toUpperCase()}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-slate-400">Code Lines</div>
            <div className="text-sm font-semibold text-slate-300">
              {func.code.split('\n').length}
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-0 space-y-2">
        <div className="w-full space-y-2">
          <FunctionTester func={func} />
          
          <Dialog>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <Code2 className="mr-2 h-4 w-4" />
                View Code
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] bg-slate-900 border-slate-600 text-slate-200">
              <DialogHeader>
                <DialogTitle className="text-white flex items-center gap-2">
                  <Code2 className="h-5 w-5" />
                  {func.name} - Function Code
                </DialogTitle>
              </DialogHeader>
              <div className="mt-4">
                <div className="bg-slate-800 border border-slate-600 rounded-lg p-4 max-h-[60vh] overflow-auto">
                  <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap">
                    <code>{func.code}</code>
                  </pre>
                </div>
                <div className="mt-4 text-xs text-slate-400 space-y-1">
                  <div><span className="font-medium">Type:</span> {func.type}</div>
                  <div><span className="font-medium">Return Type:</span> {func.returnType || 'None'}</div>
                  <div><span className="font-medium">Complexity:</span> {func.complexity}</div>
                  <div><span className="font-medium">Lines of Code:</span> {func.code.split('\n').length}</div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardFooter>
    </Card>
  );
}