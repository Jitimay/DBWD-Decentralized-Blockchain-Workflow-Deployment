// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract WorkflowRegistry is Ownable, ReentrancyGuard {
    struct Workflow {
        bytes32 id;
        address creator;
        string name;
        bytes32[] steps;
        bytes metadata;
        bool active;
        uint256 timestamp;
    }

    mapping(bytes32 => Workflow) public workflows;
    mapping(address => bytes32[]) public userWorkflows;
    bytes32[] public allWorkflows;

    event WorkflowRegistered(bytes32 indexed id, address indexed creator, string name);
    event WorkflowExecuted(bytes32 indexed id, address indexed executor);

    constructor() Ownable(msg.sender) {}

    function registerWorkflow(
        string memory name,
        bytes32[] memory steps,
        bytes memory metadata
    ) external returns (bytes32) {
        bytes32 id = keccak256(abi.encodePacked(msg.sender, name, block.timestamp));
        
        workflows[id] = Workflow({
            id: id,
            creator: msg.sender,
            name: name,
            steps: steps,
            metadata: metadata,
            active: true,
            timestamp: block.timestamp
        });

        userWorkflows[msg.sender].push(id);
        allWorkflows.push(id);

        emit WorkflowRegistered(id, msg.sender, name);
        return id;
    }

    function getWorkflow(bytes32 id) external view returns (Workflow memory) {
        return workflows[id];
    }

    function getUserWorkflows(address user) external view returns (bytes32[] memory) {
        return userWorkflows[user];
    }
}
