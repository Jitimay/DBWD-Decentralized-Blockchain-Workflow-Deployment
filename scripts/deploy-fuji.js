const { ethers } = require("hardhat");

async function main() {
  console.log("🔺 Deploying DBWD Protocol to Avalanche Fuji...");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "AVAX");
  
  if (parseFloat(ethers.formatEther(balance)) < 0.1) {
    throw new Error("Insufficient AVAX balance for deployment");
  }

  // Deploy WorkflowRegistry
  console.log("\n📋 Deploying WorkflowRegistry...");
  const WorkflowRegistry = await ethers.getContractFactory("WorkflowRegistry");
  const registry = await WorkflowRegistry.deploy();
  await registry.waitForDeployment();
  console.log("WorkflowRegistry deployed to:", await registry.getAddress());

  // Deploy WorkflowExecutor
  console.log("\n⚡ Deploying WorkflowExecutor...");
  const WorkflowExecutor = await ethers.getContractFactory("WorkflowExecutor");
  const executor = await WorkflowExecutor.deploy();
  await executor.waitForDeployment();
  console.log("WorkflowExecutor deployed to:", await executor.getAddress());

  // Deploy X402ActionParser
  console.log("\n🔧 Deploying X402ActionParser...");
  const X402ActionParser = await ethers.getContractFactory("X402ActionParser");
  const parser = await X402ActionParser.deploy();
  await parser.waitForDeployment();
  console.log("X402ActionParser deployed to:", await parser.getAddress());

  // Deploy EIP8004Adapter
  console.log("\n🔗 Deploying EIP8004Adapter...");
  const EIP8004Adapter = await ethers.getContractFactory("EIP8004Adapter");
  const adapter = await EIP8004Adapter.deploy();
  await adapter.waitForDeployment();
  console.log("EIP8004Adapter deployed to:", await adapter.getAddress());

  // Deploy ZKVerifier
  console.log("\n🛡️ Deploying ZKVerifier...");
  const ZKVerifier = await ethers.getContractFactory("ZKVerifier");
  const verifier = await ZKVerifier.deploy();
  await verifier.waitForDeployment();
  console.log("ZKVerifier deployed to:", await verifier.getAddress());

  console.log("\n🎉 DBWD Protocol deployed successfully to Avalanche Fuji!");
  console.log("\n📋 Contract Addresses:");
  console.log("WorkflowRegistry:", await registry.getAddress());
  console.log("WorkflowExecutor:", await executor.getAddress());
  console.log("X402ActionParser:", await parser.getAddress());
  console.log("EIP8004Adapter:", await adapter.getAddress());
  console.log("ZKVerifier:", await verifier.getAddress());

  console.log("\n🔗 Verify on Explorer:");
  console.log(`https://subnets-test.avax.network/c-chain/address/${await registry.getAddress()}`);

  return {
    registry: await registry.getAddress(),
    executor: await executor.getAddress(),
    parser: await parser.getAddress(),
    adapter: await adapter.getAddress(),
    verifier: await verifier.getAddress()
  };
}

main()
  .then((addresses) => {
    console.log("\n✅ Deployment completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
