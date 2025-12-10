const { ethers } = require("hardhat");

async function deployToAvalanche() {
  console.log("🔺 Deploying DBWD Protocol to Avalanche C-Chain...");
  
  const network = await ethers.provider.getNetwork();
  console.log(`Network: ${network.name} (Chain ID: ${network.chainId})`);
  
  if (network.chainId !== 43114n && network.chainId !== 43113n) {
    throw new Error("Not connected to Avalanche network");
  }

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "AVAX");

  // Deploy contracts
  const contracts = {};
  
  // ZKVerifier
  const ZKVerifier = await ethers.getContractFactory("ZKVerifier");
  contracts.zkVerifier = await ZKVerifier.deploy();
  await contracts.zkVerifier.waitForDeployment();
  
  // WorkflowRegistry  
  const WorkflowRegistry = await ethers.getContractFactory("WorkflowRegistry");
  contracts.registry = await WorkflowRegistry.deploy();
  await contracts.registry.waitForDeployment();
  
  // WorkflowExecutor
  const WorkflowExecutor = await ethers.getContractFactory("WorkflowExecutor");
  contracts.executor = await WorkflowExecutor.deploy(
    await contracts.registry.getAddress(),
    await contracts.zkVerifier.getAddress()
  );
  await contracts.executor.waitForDeployment();
  
  // X402ActionParser
  const X402ActionParser = await ethers.getContractFactory("X402ActionParser");
  contracts.parser = await X402ActionParser.deploy();
  await contracts.parser.waitForDeployment();
  
  // EIP8004Adapter
  const EIP8004Adapter = await ethers.getContractFactory("EIP8004Adapter");
  contracts.adapter = await EIP8004Adapter.deploy();
  await contracts.adapter.waitForDeployment();

  const deployment = {
    network: network.chainId === 43114n ? "avalanche-mainnet" : "avalanche-fuji",
    chainId: Number(network.chainId),
    deployer: deployer.address,
    contracts: {
      ZKVerifier: await contracts.zkVerifier.getAddress(),
      WorkflowRegistry: await contracts.registry.getAddress(), 
      WorkflowExecutor: await contracts.executor.getAddress(),
      X402ActionParser: await contracts.parser.getAddress(),
      EIP8004Adapter: await contracts.adapter.getAddress()
    },
    explorers: {
      mainnet: "https://subnets.avax.network/c-chain",
      fuji: "https://subnets-test.avax.network/c-chain"
    }
  };

  console.log("\n🎉 Deployment Complete!");
  console.log(JSON.stringify(deployment, null, 2));
  
  return deployment;
}

if (require.main === module) {
  deployToAvalanche()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = { deployToAvalanche };
