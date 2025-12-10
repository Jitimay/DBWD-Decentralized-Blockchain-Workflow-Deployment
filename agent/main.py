#!/usr/bin/env python3
"""
DBWD AI Agent - x402 & EIP-8004 Implementation with OpenRouter
"""

import json
import hashlib
import os
from web3 import Web3
from eth_account import Account
import requests

class DBWDAgent:
    def __init__(self, rpc_url="http://localhost:8545", private_key=None):
        self.w3 = Web3(Web3.HTTPProvider(rpc_url))
        self.account = Account.from_key(private_key) if private_key else Account.create()
        
        # OpenRouter configuration
        self.api_key = os.getenv('OPENAI_API_KEY', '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')
        self.base_url = os.getenv('OPENAI_BASE_URL', 'https://openrouter.ai/api/v1')
        self.model = os.getenv('OPENAI_MODEL', 'openai/gpt-oss-20b:free')
        
    def parse_natural_language(self, input_text):
        """Convert natural language to x402 actions using OpenRouter"""
        prompt = f"""Convert this to JSON workflow steps:
"{input_text}"

Return only valid JSON:
{{"steps": [{{"actionType": "check_price", "parameters": {{"asset": "AVAX", "threshold": 20}}, "target": "0x0000000000000000000000000000000000000000", "value": 0}}]}}"""
        
        try:
            response = requests.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": self.model,
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.7
                }
            )
            
            if response.status_code == 200:
                result = response.json()
                content = result['choices'][0]['message']['content']
                # Clean and parse JSON from response
                content = content.strip()
                if content.startswith('```json'):
                    content = content[7:-3]
                elif content.startswith('```'):
                    content = content[3:-3]
                return json.loads(content)
            else:
                return self._fallback_parsing(input_text)
                
        except Exception as e:
            print(f"OpenRouter API failed: {e}")
            return self._fallback_parsing(input_text)
    
    def _fallback_parsing(self, input_text):
        """Fallback parsing when API fails"""
        return {"steps": [{"actionType": "manual", "parameters": {"description": input_text}, "target": "0x0000000000000000000000000000000000000000", "value": 0}]}

    def create_x402_action(self, action_type, parameters, target="0x0000000000000000000000000000000000000000", value=0):
        """Create x402 compliant action"""
        return {
            "actionType": action_type,
            "parameters": parameters,
            "target": target,
            "value": value
        }

    def sign_eip8004_task(self, task_hash, deadline):
        """Sign task using EIP-8004 standard"""
        domain = {
            "name": "DBWD",
            "version": "1",
            "chainId": self.w3.eth.chain_id,
            "verifyingContract": "0x0000000000000000000000000000000000000000"
        }
        
        types = {
            "AIExecution": [
                {"name": "aiAgent", "type": "address"},
                {"name": "taskHash", "type": "bytes32"},
                {"name": "nonce", "type": "uint256"},
                {"name": "deadline", "type": "uint256"}
            ]
        }
        
        message = {
            "aiAgent": self.account.address,
            "taskHash": task_hash,
            "nonce": 0,
            "deadline": deadline
        }
        
        encoded = Account.encode_structured_data({"domain": domain, "types": types, "message": message})
        return self.account.sign_message(encoded).signature

    def generate_workflow(self, description):
        """Generate complete workflow from description"""
        parsed = self.parse_natural_language(description)
        
        workflow = {
            "name": f"AI Generated: {description[:50]}",
            "steps": [],
            "metadata": {
                "generator": "DBWD-AI-OpenRouter",
                "version": "1.0",
                "description": description,
                "model": self.model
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

    def submit_workflow(self, workflow, contract_address):
        """Submit workflow to blockchain"""
        step_hashes = []
        for step in workflow["steps"]:
            step_data = json.dumps(step, sort_keys=True)
            step_hash = hashlib.sha256(step_data.encode()).hexdigest()
            step_hashes.append("0x" + step_hash)
        
        metadata = json.dumps(workflow["metadata"]).encode()
        
        print(f"Workflow: {workflow['name']}")
        print(f"Steps: {len(step_hashes)}")
        print(f"Agent: {self.account.address}")
        print(f"Model: {self.model}")
        
        return {
            "name": workflow["name"],
            "steps": step_hashes,
            "metadata": metadata.hex(),
            "agent": self.account.address
        }

def main():
    agent = DBWDAgent()
    
    # Example usage
    description = "Check AVAX price and send notification if below $20"
    workflow = agent.generate_workflow(description)
    
    print("Generated Workflow:")
    print(json.dumps(workflow, indent=2))
    
    # Submit to blockchain (mock)
    submission = agent.submit_workflow(workflow, "0x1234567890123456789012345678901234567890")
    print("\nBlockchain Submission:")
    print(json.dumps(submission, indent=2))

if __name__ == "__main__":
    main()
