const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("WorkflowRegistry", function () {
  let registry, owner, user;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();
    const WorkflowRegistry = await ethers.getContractFactory("WorkflowRegistry");
    registry = await WorkflowRegistry.deploy();
  });

  it("Should register a workflow", async function () {
    const name = "Test Workflow";
    const steps = [ethers.keccak256(ethers.toUtf8Bytes("step1"))];
    const metadata = ethers.toUtf8Bytes("metadata");

    const tx = await registry.connect(user).registerWorkflow(name, steps, metadata);
    const receipt = await tx.wait();
    
    const event = receipt.logs.find(log => log.fragment?.name === "WorkflowRegistered");
    expect(event).to.not.be.undefined;
  });

  it("Should retrieve user workflows", async function () {
    const name = "Test Workflow";
    const steps = [ethers.keccak256(ethers.toUtf8Bytes("step1"))];
    const metadata = ethers.toUtf8Bytes("metadata");

    await registry.connect(user).registerWorkflow(name, steps, metadata);
    const userWorkflows = await registry.getUserWorkflows(user.address);
    
    expect(userWorkflows.length).to.equal(1);
  });
});
