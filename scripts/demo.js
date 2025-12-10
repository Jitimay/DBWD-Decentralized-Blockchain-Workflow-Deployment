const { ethers } = require("hardhat");

async function main() {
  console.log("Running DBWD Protocol Demo...");

  const [deployer, user] = await ethers.getSigners();
  
  // Deploy contracts
  const ZKVerifier = await ethers.getContractFactory("ZKVerifier");
  const zkVerifier = await ZKVerifier.deploy();
  
  const WorkflowRegistry = await ethers.getContractFactory("WorkflowRegistry");
  const registry = await WorkflowRegistry.deploy();
  
  const WorkflowExecutor = await ethers.getContractFactory("WorkflowExecutor");
  const executor = await WorkflowExecutor.deploy(
    await registry.getAddress(),
    await zkVerifier.getAddress()
  );

  console.log("Contracts deployed successfully");

  // Demo workflow creation
  const workflowName = "AI Weather Notification";
  const steps = [
    ethers.keccak256(ethers.toUtf8Bytes("check_weather")),
    ethers.keccak256(ethers.toUtf8Bytes("send_email")),
    ethers.keccak256(ethers.toUtf8Bytes("log_result"))
  ];
  const metadata = ethers.toUtf8Bytes(JSON.stringify({
    description: "Check weather and send notification",
    aiGenerated: true,
    version: "1.0"
  }));

  // Register workflow
  const tx = await registry.connect(user).registerWorkflow(workflowName, steps, metadata);
  const receipt = await tx.wait();
  
  const event = receipt.logs.find(log => {
    try {
      return registry.interface.parseLog(log).name === "WorkflowRegistered";
    } catch {
      return false;
    }
  });
  
  const workflowId = registry.interface.parseLog(event).args.id;
  console.log("Workflow registered with ID:", workflowId);

  // Execute workflow with ZK proof
  const mockProof = {
    pA: [1, 2],
    pB: [[1, 2], [3, 4]], 
    pC: [5, 6],
    publicSignals: [1]
  };

  const execTx = await executor.connect(user).executeWorkflow(
    workflowId,
    mockProof.pA,
    mockProof.pB,
    mockProof.pC,
    mockProof.publicSignals
  );
  
  const execReceipt = await execTx.wait();
  console.log("Workflow execution started");

  // Get user workflows
  const userWorkflows = await registry.getUserWorkflows(user.address);
  console.log("User has", userWorkflows.length, "workflows");

  console.log("Demo completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
