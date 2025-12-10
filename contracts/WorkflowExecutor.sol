// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./WorkflowRegistry.sol";
import "./ZKVerifier.sol";

contract WorkflowExecutor {
    WorkflowRegistry public registry;
    ZKVerifier public zkVerifier;

    struct ExecutionContext {
        bytes32 workflowId;
        uint256 currentStep;
        bytes[] stepResults;
        bool completed;
        address executor;
    }

    mapping(bytes32 => ExecutionContext) public executions;

    event ExecutionStarted(bytes32 indexed executionId, bytes32 indexed workflowId);
    event StepExecuted(bytes32 indexed executionId, uint256 stepIndex, bytes result);
    event ExecutionCompleted(bytes32 indexed executionId);

    constructor(address _registry, address _zkVerifier) {
        registry = WorkflowRegistry(_registry);
        zkVerifier = ZKVerifier(_zkVerifier);
    }

    function executeWorkflow(
        bytes32 workflowId,
        uint[2] memory _pA,
        uint[2][2] memory _pB,
        uint[2] memory _pC,
        uint[1] memory _publicSignals
    ) external returns (bytes32) {
        require(zkVerifier.verifyProof(_pA, _pB, _pC, _publicSignals), "Invalid proof");
        
        WorkflowRegistry.Workflow memory workflow = registry.getWorkflow(workflowId);
        require(workflow.active, "Workflow not active");

        bytes32 executionId = keccak256(abi.encodePacked(workflowId, msg.sender, block.timestamp));
        
        executions[executionId] = ExecutionContext({
            workflowId: workflowId,
            currentStep: 0,
            stepResults: new bytes[](workflow.steps.length),
            completed: false,
            executor: msg.sender
        });

        emit ExecutionStarted(executionId, workflowId);
        return executionId;
    }

    function executeStep(bytes32 executionId, bytes memory stepData) external {
        ExecutionContext storage exec = executions[executionId];
        require(exec.executor == msg.sender, "Unauthorized");
        require(!exec.completed, "Already completed");

        exec.stepResults[exec.currentStep] = stepData;
        emit StepExecuted(executionId, exec.currentStep, stepData);

        exec.currentStep++;
        WorkflowRegistry.Workflow memory workflow = registry.getWorkflow(exec.workflowId);
        
        if (exec.currentStep >= workflow.steps.length) {
            exec.completed = true;
            emit ExecutionCompleted(executionId);
        }
    }
}
