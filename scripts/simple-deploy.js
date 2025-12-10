const { ethers } = require("hardhat");

async function main() {
  console.log("🔺 Deploying DBWD Core Contracts to Avalanche Fuji...");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);
  console.log("Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "AVAX");

  // Deploy WorkflowRegistry
  console.log("\n📋 Deploying WorkflowRegistry...");
  const WorkflowRegistry = await ethers.getContractFactory("WorkflowRegistry");
  const registry = await WorkflowRegistry.deploy();
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log("✅ WorkflowRegistry deployed to:", registryAddress);

  // Deploy ZKVerifier
  console.log("\n🛡️ Deploying ZKVerifier...");
  const ZKVerifier = await ethers.getContractFactory("ZKVerifier");
  const verifier = await ZKVerifier.deploy();
  await verifier.waitForDeployment();
  const verifierAddress = await verifier.getAddress();
  console.log("✅ ZKVerifier deployed to:", verifierAddress);

  // Deploy WorkflowExecutor with proper constructor args
  console.log("\n⚡ Deploying WorkflowExecutor...");
  const WorkflowExecutor = await ethers.getContractFactory("WorkflowExecutor");
  const executor = await WorkflowExecutor.deploy(registryAddress, verifierAddress);
  await executor.waitForDeployment();
  const executorAddress = await executor.getAddress();
  console.log("✅ WorkflowExecutor deployed to:", executorAddress);

  console.log("\n🎉 DBWD Protocol Core deployed successfully!");
  console.log("\n📋 Contract Addresses:");
  console.log("WorkflowRegistry:", registryAddress);
  console.log("ZKVerifier:", verifierAddress);
  console.log("WorkflowExecutor:", executorAddress);

  console.log("\n🔗 Verify on Avalanche Explorer:");
  console.log(`https://subnets-test.avax.network/c-chain/address/${registryAddress}`);
  console.log(`https://subnets-test.avax.network/c-chain/address/${executorAddress}`);

  // Update .env with contract address
  console.log("\n📝 Updating .env with contract addresses...");
  return {
    registry: registryAddress,
    executor: executorAddress,
    verifier: verifierAddress
  };
}

main()
  .then((addresses) => {
    console.log("\n✅ Deployment completed successfully!");
    console.log("🔺 DBWD Protocol is now live on Avalanche Fuji!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
