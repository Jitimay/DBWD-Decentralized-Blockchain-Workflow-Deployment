const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying DBWD Protocol contracts...");

  // Deploy ZKVerifier first
  const ZKVerifier = await ethers.getContractFactory("ZKVerifier");
  const zkVerifier = await ZKVerifier.deploy();
  await zkVerifier.waitForDeployment();
  console.log("ZKVerifier deployed to:", await zkVerifier.getAddress());

  // Deploy WorkflowRegistry
  const WorkflowRegistry = await ethers.getContractFactory("WorkflowRegistry");
  const registry = await WorkflowRegistry.deploy();
  await registry.waitForDeployment();
  console.log("WorkflowRegistry deployed to:", await registry.getAddress());

  // Deploy WorkflowExecutor
  const WorkflowExecutor = await ethers.getContractFactory("WorkflowExecutor");
  const executor = await WorkflowExecutor.deploy(
    await registry.getAddress(),
    await zkVerifier.getAddress()
  );
  await executor.waitForDeployment();
  console.log("WorkflowExecutor deployed to:", await executor.getAddress());

  // Deploy X402ActionParser
  const X402ActionParser = await ethers.getContractFactory("X402ActionParser");
  const parser = await X402ActionParser.deploy();
  await parser.waitForDeployment();
  console.log("X402ActionParser deployed to:", await parser.getAddress());

  // Deploy EIP8004Adapter
  const EIP8004Adapter = await ethers.getContractFactory("EIP8004Adapter");
  const adapter = await EIP8004Adapter.deploy();
  await adapter.waitForDeployment();
  console.log("EIP8004Adapter deployed to:", await adapter.getAddress());

  // Save deployment addresses
  const deployments = {
    ZKVerifier: await zkVerifier.getAddress(),
    WorkflowRegistry: await registry.getAddress(),
    WorkflowExecutor: await executor.getAddress(),
    X402ActionParser: await parser.getAddress(),
    EIP8004Adapter: await adapter.getAddress(),
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId
  };

  console.log("\nDeployment Summary:");
  console.log(JSON.stringify(deployments, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
