#!/usr/bin/env python3
"""
Simplified DBWD AI Agent for testing
"""

import json
import hashlib
from web3 import Web3
from eth_account import Account

class TestDBWDAgent:
    def __init__(self, rpc_url="http://localhost:8545"):
        self.w3 = Web3(Web3.HTTPProvider(rpc_url))
        self.account = Account.create()
        
    def parse_natural_language(self, input_text):
        """Convert natural language to x402 actions (simplified)"""
        return {
            "steps": [
                {
                    "actionType": "parse_input",
                    "parameters": {"description": input_text},
                    "target": "0x0000000000000000000000000000000000000000",
                    "value": 0
                },
                {
                    "actionType": "execute_task", 
                    "parameters": {"task": "process"},
                    "target": "0x0000000000000000000000000000000000000000",
                    "value": 0
                }
            ]
        }

    def create_x402_action(self, action_type, parameters, target="0x0000000000000000000000000000000000000000", value=0):
        """Create x402 compliant action"""
        return {
            "actionType": action_type,
            "parameters": parameters,
            "target": target,
            "value": value
        }

    def generate_workflow(self, description):
        """Generate complete workflow from description"""
        parsed = self.parse_natural_language(description)
        
        workflow = {
            "name": f"AI Generated: {description[:50]}",
            "steps": [],
            "metadata": {
                "generator": "DBWD-AI-Test",
                "version": "1.0",
                "description": description
            }
        }
        
        for step in parsed.get("steps", []):
            action = self.create_x402_action(
                step["actionType"],
                step["parameters"],
                step.get("target", "0x0000000000000000000000000000000000000000"),
                step.get("value", 0)
            )
            workflow["steps"].append(action)
        
        return workflow

    def submit_workflow(self, workflow):
        """Submit workflow (mock)"""
        step_hashes = []
        for step in workflow["steps"]:
            step_data = json.dumps(step, sort_keys=True)
            step_hash = hashlib.sha256(step_data.encode()).hexdigest()
            step_hashes.append("0x" + step_hash)
        
        metadata = json.dumps(workflow["metadata"]).encode()
        
        return {
            "name": workflow["name"],
            "steps": step_hashes,
            "metadata": metadata.hex(),
            "agent": self.account.address
        }

def main():
    print("🤖 Testing DBWD AI Agent...")
    agent = TestDBWDAgent()
    
    # Test workflow generation
    description = "Check AVAX price and send notification if below $20"
    workflow = agent.generate_workflow(description)
    
    print("✅ Generated Workflow:")
    print(json.dumps(workflow, indent=2))
    
    # Test workflow submission
    submission = agent.submit_workflow(workflow)
    print("\n✅ Blockchain Submission:")
    print(json.dumps(submission, indent=2))
    
    print(f"\n🔑 Agent Address: {agent.account.address}")
    print("✅ Agent test completed successfully!")

if __name__ == "__main__":
    main()
