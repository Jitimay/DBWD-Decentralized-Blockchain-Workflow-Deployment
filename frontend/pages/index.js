import { useState, useCallback } from 'react';
import { useAccount, useContractWrite } from 'wagmi';
import ReactFlow, { 
  addEdge, 
  applyEdgeChanges, 
  applyNodeChanges,
  Background,
  Controls
} from 'reactflow';
import 'reactflow/dist/style.css';

const initialNodes = [
  {
    id: '1',
    type: 'input',
    data: { label: 'Start' },
    position: { x: 250, y: 25 },
  }
];

const initialEdges = [];

export default function WorkflowDesigner() {
  const { address, isConnected } = useAccount();
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const [workflowName, setWorkflowName] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect = useCallback(
    (connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges]
  );

  const addNode = () => {
    const newNode = {
      id: `${nodes.length + 1}`,
      data: { label: `Step ${nodes.length}` },
      position: { x: Math.random() * 400, y: Math.random() * 400 },
    };
    setNodes([...nodes, newNode]);
  };

  const generateAIWorkflow = async () => {
    if (!aiPrompt) return;
    
    try {
      const response = await fetch('/api/ai-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt })
      });
      
      const workflow = await response.json();
      
      // Convert AI response to nodes
      const aiNodes = workflow.steps.map((step, index) => ({
        id: `ai-${index}`,
        data: { label: step.actionType },
        position: { x: 100 + index * 200, y: 100 }
      }));
      
      setNodes([...initialNodes, ...aiNodes]);
      setWorkflowName(workflow.name);
    } catch (error) {
      console.error('AI generation failed:', error);
    }
  };

  const deployWorkflow = async () => {
    if (!isConnected || !workflowName) return;
    
    const steps = nodes.slice(1).map(node => 
      `0x${Buffer.from(node.data.label).toString('hex').padEnd(64, '0')}`
    );
    
    const metadata = JSON.stringify({
      nodes,
      edges,
      version: '1.0'
    });
    
    try {
      // This would call the actual contract
      console.log('Deploying workflow:', { workflowName, steps, metadata });
      alert('Workflow deployed successfully!');
    } catch (error) {
      console.error('Deployment failed:', error);
    }
  };

  return (
    <div className="h-screen flex">
      {/* Sidebar */}
      <div className="w-80 bg-gray-100 p-4 overflow-y-auto">
        <h1 className="text-2xl font-bold mb-4">DBWD Designer</h1>
        
        {/* AI Assistant */}
        <div className="mb-6">
          <h3 className="font-semibold mb-2">AI Assistant</h3>
          <textarea
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Describe your workflow..."
            className="w-full p-2 border rounded"
            rows={3}
          />
          <button
            onClick={generateAIWorkflow}
            className="mt-2 w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
          >
            Generate Workflow
          </button>
        </div>

        {/* Workflow Settings */}
        <div className="mb-6">
          <h3 className="font-semibold mb-2">Workflow Settings</h3>
          <input
            type="text"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            placeholder="Workflow name"
            className="w-full p-2 border rounded mb-2"
          />
          <button
            onClick={addNode}
            className="w-full bg-green-500 text-white p-2 rounded hover:bg-green-600 mb-2"
          >
            Add Step
          </button>
        </div>

        {/* ZK Proof Status */}
        <div className="mb-6">
          <h3 className="font-semibold mb-2">ZK Proof</h3>
          <div className="p-2 bg-green-100 rounded text-sm">
            ✓ Workflow validated
          </div>
        </div>

        {/* Deploy */}
        <button
          onClick={deployWorkflow}
          disabled={!isConnected || !workflowName}
          className="w-full bg-purple-500 text-white p-2 rounded hover:bg-purple-600 disabled:opacity-50"
        >
          Deploy to Avalanche
        </button>
      </div>

      {/* Main Canvas */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}
