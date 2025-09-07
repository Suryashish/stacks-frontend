'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription 
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Play, 
  Code2, 
  CheckCircle, 
  XCircle, 
  Clock,
  Zap,
  AlertTriangle,
  Copy
} from 'lucide-react';
import { ParsedFunction } from '@/lib/types';
import { toast } from 'sonner';

interface FunctionTesterProps {
  func: ParsedFunction;
}

interface TestCase {
  id: string;
  name: string;
  inputs: Record<string, any>;
  expectedOutput?: any;
  description?: string;
}

interface TestResult {
  testCaseId: string;
  success: boolean;
  output: any;
  error?: string;
  executionTime: number;
}

export function FunctionTester({ func }: FunctionTesterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [currentInputs, setCurrentInputs] = useState<Record<string, any>>({});
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState('test');

  // Initialize inputs
  const initializeInputs = () => {
    const inputs: Record<string, any> = {};
    func.args.forEach(arg => {
      inputs[arg.name] = getDefaultValue(arg.type);
    });
    setCurrentInputs(inputs);
  };

  const getDefaultValue = (type: string): any => {
    switch (type) {
      case 'uint': return '0';
      case 'int': return '0';
      case 'bool': return 'true';
      case 'principal': return 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM';
      case 'string-ascii': return '"hello"';
      case 'string-utf8': return 'u"hello"';
      default: return '';
    }
  };

  const createTestCase = () => {
    if (Object.keys(currentInputs).length === 0) {
      initializeInputs();
      return;
    }

    const newTestCase: TestCase = {
      id: `test-${Date.now()}`,
      name: `Test Case ${testCases.length + 1}`,
      inputs: { ...currentInputs },
      description: `Testing ${func.name} with custom inputs`
    };

    setTestCases([...testCases, newTestCase]);
    toast.success('Test case added!');
  };

  const runSingleTest = async (testCase: TestCase) => {
    setIsRunning(true);
    const startTime = performance.now();

    try {
      // Simulate function execution
      // In a real app, this would call the actual Clarity function
      await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
      
      const mockResult = generateMockResult(func, testCase.inputs);
      const endTime = performance.now();

      const result: TestResult = {
        testCaseId: testCase.id,
        success: true,
        output: mockResult,
        executionTime: endTime - startTime
      };

      setTestResults(prev => [...prev.filter(r => r.testCaseId !== testCase.id), result]);
      toast.success(`Test "${testCase.name}" passed!`);
    } catch (error) {
      const endTime = performance.now();
      const result: TestResult = {
        testCaseId: testCase.id,
        success: false,
        output: null,
        error: error instanceof Error ? error.message : 'Unknown error',
        executionTime: endTime - startTime
      };

      setTestResults(prev => [...prev.filter(r => r.testCaseId !== testCase.id), result]);
      toast.error(`Test "${testCase.name}" failed!`);
    } finally {
      setIsRunning(false);
    }
  };

  const runAllTests = async () => {
    if (testCases.length === 0) {
      toast.error('No test cases to run');
      return;
    }

    setIsRunning(true);
    setTestResults([]);

    for (const testCase of testCases) {
      await runSingleTest(testCase);
    }

    setIsRunning(false);
    toast.success('All tests completed!');
  };

  const generateMockResult = (func: ParsedFunction, inputs: Record<string, any>) => {
    // Generate realistic mock results based on function type and inputs
    switch (func.returnType) {
      case 'response':
        return Math.random() > 0.8 ? 
          { ok: true, value: 'success' } : 
          { err: 'u1', message: 'Mock error' };
      case 'uint':
        return Math.floor(Math.random() * 1000);
      case 'bool':
        return Math.random() > 0.5;
      case 'principal':
        return 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM';
      default:
        return 'mock-result';
    }
  };

  const copyTestCode = () => {
    const testCode = generateTestCode(func, testCases);
    navigator.clipboard.writeText(testCode);
    toast.success('Test code copied to clipboard!');
  };

  const generateTestCode = (func: ParsedFunction, testCases: TestCase[]) => {
    return `
;; Generated test code for ${func.name}
(define-test ${func.name}-test
  ${testCases.map(testCase => `
  ;; ${testCase.description || testCase.name}
  (let ((result (${func.name}${Object.entries(testCase.inputs).map(([key, value]) => ` ${value}`).join('')})))
    (asserts! (is-ok result) "Function should succeed")
    ;; Add additional assertions here
  )`).join('\n')}
)
`.trim();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-blue-400/50 text-blue-400 hover:bg-blue-400/10"
        >
          <Play className="h-4 w-4 mr-2" />
          Test Function
        </Button>
      </DialogTrigger>
      
      <DialogContent className="glass-effect border-slate-600 max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center">
            <Zap className="h-5 w-5 mr-2 text-blue-400" />
            Test {func.name}
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Create and run test cases for the {func.name} function
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid w-full grid-cols-3 bg-slate-800/50">
            <TabsTrigger value="test" className="data-[state=active]:bg-blue-600">
              <Play className="h-4 w-4 mr-2" />
              Test
            </TabsTrigger>
            <TabsTrigger value="results" className="data-[state=active]:bg-green-600">
              <CheckCircle className="h-4 w-4 mr-2" />
              Results ({testResults.length})
            </TabsTrigger>
            <TabsTrigger value="code" className="data-[state=active]:bg-purple-600">
              <Code2 className="h-4 w-4 mr-2" />
              Code
            </TabsTrigger>
          </TabsList>

          <TabsContent value="test" className="space-y-4 mt-4 max-h-[60vh] overflow-auto">
            {/* Function Info */}
            <Card className="glass-effect border-slate-600 p-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-400">Type:</span>
                  <span className="ml-2 text-white capitalize">{func.type}</span>
                </div>
                <div>
                  <span className="text-slate-400">Return Type:</span>
                  <span className="ml-2 text-white">{func.returnType || 'unknown'}</span>
                </div>
                <div>
                  <span className="text-slate-400">Complexity:</span>
                  <span className={`ml-2 capitalize ${
                    func.complexity === 'low' ? 'text-green-400' :
                    func.complexity === 'medium' ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {func.complexity}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Dependencies:</span>
                  <span className="ml-2 text-white">{func.dependencies.length}</span>
                </div>
              </div>
            </Card>

            {/* Input Form */}
            <Card className="glass-effect border-slate-600 p-4">
              <h3 className="text-lg font-semibold text-white mb-4">Function Parameters</h3>
              
              {func.args.length === 0 ? (
                <p className="text-slate-400 text-center py-4">
                  This function takes no parameters
                </p>
              ) : (
                <div className="space-y-3">
                  {func.args.map((arg) => (
                    <div key={arg.name} className="space-y-2">
                      <label className="text-sm font-medium text-slate-300">
                        {arg.name} ({arg.type})
                      </label>
                      <Input
                        value={currentInputs[arg.name] || ''}
                        onChange={(e) => setCurrentInputs(prev => ({
                          ...prev,
                          [arg.name]: e.target.value
                        }))}
                        placeholder={`Enter ${arg.type} value`}
                        className="bg-slate-800/50 border-slate-600 text-white"
                      />
                    </div>
                  ))}
                </div>
              )}
              
              <div className="flex space-x-3 mt-4">
                <Button
                  onClick={createTestCase}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Add Test Case
                </Button>
                
                {func.args.length > 0 && (
                  <Button
                    variant="outline"
                    onClick={initializeInputs}
                    className="border-slate-600 text-slate-300"
                  >
                    Reset to Defaults
                  </Button>
                )}
              </div>
            </Card>

            {/* Test Cases */}
            {testCases.length > 0 && (
              <Card className="glass-effect border-slate-600 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">
                    Test Cases ({testCases.length})
                  </h3>
                  <Button
                    onClick={runAllTests}
                    disabled={isRunning}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {isRunning ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 animate-spin" />
                        Running...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Run All Tests
                      </>
                    )}
                  </Button>
                </div>

                <div className="space-y-3 max-h-40 overflow-auto">
                  {testCases.map((testCase) => {
                    const result = testResults.find(r => r.testCaseId === testCase.id);
                    
                    return (
                      <div
                        key={testCase.id}
                        className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-slate-600"
                      >
                        <div>
                          <div className="font-medium text-white">{testCase.name}</div>
                          <div className="text-sm text-slate-400">
                            {Object.entries(testCase.inputs).map(([key, value]) => 
                              `${key}: ${value}`
                            ).join(', ')}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {result && (
                            <div className="flex items-center space-x-1">
                              {result.success ? (
                                <CheckCircle className="h-4 w-4 text-green-400" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-400" />
                              )}
                              <span className="text-xs text-slate-400">
                                {result.executionTime.toFixed(0)}ms
                              </span>
                            </div>
                          )}
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => runSingleTest(testCase)}
                            disabled={isRunning}
                            className="text-blue-400 hover:text-blue-300"
                          >
                            <Play className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="results" className="space-y-4 mt-4 max-h-[60vh] overflow-auto">
            {testResults.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 mx-auto text-slate-600 mb-3" />
                <p className="text-slate-400">No test results yet</p>
                <p className="text-slate-500 text-sm mt-1">Run some tests to see results here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {testResults.map((result) => {
                  const testCase = testCases.find(tc => tc.id === result.testCaseId);
                  
                  return (
                    <Card key={result.testCaseId} className="glass-effect border-slate-600 p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="font-medium text-white flex items-center">
                            {result.success ? (
                              <CheckCircle className="h-4 w-4 text-green-400 mr-2" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-400 mr-2" />
                            )}
                            {testCase?.name || 'Unknown Test'}
                          </div>
                          <div className="text-sm text-slate-400">
                            Execution time: {result.executionTime.toFixed(2)}ms
                          </div>
                        </div>
                      </div>

                      {result.success ? (
                        <div className="bg-green-400/10 border border-green-400/20 rounded p-3">
                          <div className="text-sm text-green-400 font-medium mb-1">Output:</div>
                          <pre className="text-xs text-green-300 font-mono">
                            {JSON.stringify(result.output, null, 2)}
                          </pre>
                        </div>
                      ) : (
                        <div className="bg-red-400/10 border border-red-400/20 rounded p-3">
                          <div className="text-sm text-red-400 font-medium mb-1">Error:</div>
                          <pre className="text-xs text-red-300 font-mono">
                            {result.error}
                          </pre>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="code" className="space-y-4 mt-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-white">Generated Test Code</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={copyTestCode}
                className="border-slate-600 text-slate-300"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy Code
              </Button>
            </div>
            
            <Card className="glass-effect border-slate-600 p-4 max-h-96 overflow-auto">
              <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap">
                {generateTestCode(func, testCases)}
              </pre>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
