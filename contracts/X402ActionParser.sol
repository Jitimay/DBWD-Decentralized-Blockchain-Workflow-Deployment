// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract X402ActionParser {
    struct Action {
        string actionType;
        bytes parameters;
        address target;
        uint256 value;
    }

    event ActionParsed(bytes32 indexed actionId, string actionType);

    function parseAction(bytes memory actionData) external pure returns (Action memory) {
        return abi.decode(actionData, (Action));
    }

    function encodeAction(
        string memory actionType,
        bytes memory parameters,
        address target,
        uint256 value
    ) external pure returns (bytes memory) {
        Action memory action = Action({
            actionType: actionType,
            parameters: parameters,
            target: target,
            value: value
        });
        return abi.encode(action);
    }

    function validateAction(bytes memory actionData) external view returns (bool) {
        try this.parseAction(actionData) returns (Action memory) {
            return true;
        } catch {
            return false;
        }
    }
}
