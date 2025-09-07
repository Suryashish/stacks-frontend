'use client'; // <-- Mark as a Client Component

import ReactFlow, { Background, Controls, MiniMap, Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import { ParsedContract } from '@/lib/types';
import { useMemo } from 'react';

// ... (The rest of the component code is identical to the previous answer)
// No changes needed for the internal logic.
export function DependencyGraph({ contracts }: { contracts: ParsedContract[] }) {
  const { nodes, edges } = useMemo(() => {
    const initialNodes: Node[] = [];
    const initialEdges: Edge[] = [];
    let yPos = 0;

    contracts.forEach((contract) => {
      // Add a node for the contract itself
      initialNodes.push({
        id: contract.id,
        position: { x: 0, y: yPos },
        data: { label: `Contract: ${contract.title}` },
        style: {
          background: '#0f172a', color: '#94a3b8', border: '1px solid #334155',
          width: 250, fontSize: '16px',
        },
      });

      let childYPos = yPos + 100;
      contract.functions.forEach((func) => {
        initialNodes.push({
          id: func.id,
          position: { x: 350, y: childYPos },
          data: { label: `fn: ${func.name}` },
          style: {
            background: '#1e293b', color: '#e2e8f0', border: '1px solid #475569',
          },
        });
        
        initialEdges.push({ id: `e-${contract.id}-${func.id}`, source: contract.id, target: func.id, animated: true });

        func.dependencies.forEach(dep => {
            initialEdges.push({
                id: `e-${func.id}-${dep}`, source: func.id, target: dep,
                label: 'contract-call', animated: true, style: { stroke: '#f59e0b' }
            });
        });
        
        childYPos += 80;
      });
      yPos = childYPos + 50;
    });

    return { nodes: initialNodes, edges: initialEdges };
  }, [contracts]);

  return (
    <div className="w-full h-[600px] rounded-lg overflow-hidden border-2 border-slate-700 bg-slate-950">
      <ReactFlow nodes={nodes} edges={edges} fitView>
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}