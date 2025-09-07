import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ParsedFunction } from '@/lib/types';
import { PlayCircle, Cpu } from 'lucide-react';

interface FunctionCardProps {
  func: ParsedFunction;
}

export function FunctionCard({ func }: FunctionCardProps) {
  return (
    <Card className="bg-slate-900 border-slate-700 text-slate-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-400">
          <Cpu size={20} />
          {func.name}
        </CardTitle>
        <CardDescription className="font-mono text-xs text-slate-400 pt-1">
          {`Args: (${func.args.map((arg) => `${arg.name}: ${arg.type}`).join(', ')})`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-300 font-mono bg-slate-800 p-3 rounded-md">
          {func.logicSummary}
        </p>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" className="w-full">
          <PlayCircle className="mr-2 h-4 w-4" /> Run Function
        </Button>
      </CardFooter>
    </Card>
  );
}