// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

contract EIP8004Adapter {
    using ECDSA for bytes32;

    struct AIExecution {
        address aiAgent;
        bytes32 taskHash;
        bytes signature;
        uint256 nonce;
        uint256 deadline;
    }

    mapping(address => uint256) public nonces;
    mapping(bytes32 => bool) public executedTasks;

    event AITaskExecuted(address indexed agent, bytes32 indexed taskHash);

    function executeAITask(
        bytes32 taskHash,
        bytes memory signature,
        uint256 deadline
    ) external {
        require(block.timestamp <= deadline, "Deadline expired");
        require(!executedTasks[taskHash], "Task already executed");

        bytes32 structHash = keccak256(abi.encode(
            keccak256("AIExecution(address aiAgent,bytes32 taskHash,uint256 nonce,uint256 deadline)"),
            msg.sender,
            taskHash,
            nonces[msg.sender],
            deadline
        ));

        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", getDomainSeparator(), structHash));
        address signer = digest.recover(signature);
        require(signer == msg.sender, "Invalid signature");

        nonces[msg.sender]++;
        executedTasks[taskHash] = true;

        emit AITaskExecuted(msg.sender, taskHash);
    }

    function getDomainSeparator() public view returns (bytes32) {
        return keccak256(abi.encode(
            keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
            keccak256("DBWD"),
            keccak256("1"),
            block.chainid,
            address(this)
        ));
    }
}
