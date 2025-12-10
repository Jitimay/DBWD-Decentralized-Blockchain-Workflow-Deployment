#!/usr/bin/env python3
"""
Avalanche C-Chain client for DBWD Protocol
"""

from web3 import Web3
from eth_account import Account
import json

class AvalancheClient:
    def __init__(self, network="fuji"):
        self.networks = {
            "mainnet": {
                "rpc": "https://api.avax.network/ext/bc/C/rpc",
                "chain_id": 43114,
                "explorer": "https://subnets.avax.network/c-chain"
            },
            "fuji": {
                "rpc": "https://api.avax-test.network/ext/bc/C/rpc", 
                "chain_id": 43113,
                "explorer": "https://subnets-test.avax.network/c-chain"
            }
        }
        
        self.network = network
        self.config = self.networks[network]
        self.w3 = Web3(Web3.HTTPProvider(self.config["rpc"]))
        
        if not self.w3.is_connected():
            raise Exception(f"Failed to connect to Avalanche {network}")
            
    def get_network_info(self):
        """Get current network information"""
        return {
            "network": self.network,
            "chain_id": self.config["chain_id"],
            "rpc_url": self.config["rpc"],
            "explorer": self.config["explorer"],
            "connected": self.w3.is_connected(),
            "latest_block": self.w3.eth.block_number
        }
    
    def get_avax_balance(self, address):
        """Get AVAX balance for address"""
        balance_wei = self.w3.eth.get_balance(address)
        return self.w3.from_wei(balance_wei, 'ether')
    
    def estimate_gas_price(self):
        """Get current gas price in AVAX"""
        gas_price_wei = self.w3.eth.gas_price
        return self.w3.from_wei(gas_price_wei, 'gwei')
    
    def send_transaction(self, private_key, to_address, value_avax=0, data=None):
        """Send transaction on Avalanche C-Chain"""
        account = Account.from_key(private_key)
        
        transaction = {
            'to': to_address,
            'value': self.w3.to_wei(value_avax, 'ether'),
            'gas': 21000,
            'gasPrice': self.w3.eth.gas_price,
            'nonce': self.w3.eth.get_transaction_count(account.address),
            'chainId': self.config["chain_id"]
        }
        
        if data:
            transaction['data'] = data
            transaction['gas'] = 100000  # Higher gas for contract calls
            
        signed_txn = self.w3.eth.account.sign_transaction(transaction, private_key)
        tx_hash = self.w3.eth.send_raw_transaction(signed_txn.rawTransaction)
        
        return {
            'tx_hash': tx_hash.hex(),
            'explorer_url': f"{self.config['explorer']}/tx/{tx_hash.hex()}"
        }
    
    def deploy_contract(self, private_key, contract_abi, contract_bytecode, constructor_args=None):
        """Deploy contract to Avalanche C-Chain"""
        account = Account.from_key(private_key)
        
        contract = self.w3.eth.contract(abi=contract_abi, bytecode=contract_bytecode)
        
        transaction = contract.constructor(*constructor_args if constructor_args else []).build_transaction({
            'from': account.address,
            'gas': 3000000,
            'gasPrice': self.w3.eth.gas_price,
            'nonce': self.w3.eth.get_transaction_count(account.address),
            'chainId': self.config["chain_id"]
        })
        
        signed_txn = self.w3.eth.account.sign_transaction(transaction, private_key)
        tx_hash = self.w3.eth.send_raw_transaction(signed_txn.rawTransaction)
        
        # Wait for deployment
        tx_receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
        
        return {
            'contract_address': tx_receipt.contractAddress,
            'tx_hash': tx_hash.hex(),
            'gas_used': tx_receipt.gasUsed,
            'explorer_url': f"{self.config['explorer']}/address/{tx_receipt.contractAddress}"
        }

def main():
    # Example usage
    client = AvalancheClient("fuji")
    
    print("Avalanche Network Info:")
    print(json.dumps(client.get_network_info(), indent=2))
    
    # Example address (valid format)
    test_address = "0x742d35Cc6634C0532925a3b8D0C9964E5Bfe4DEF"
    try:
        balance = client.get_avax_balance(test_address)
        print(f"\nAVAX Balance: {balance}")
    except Exception as e:
        print(f"\nBalance check failed: {e}")
    
    gas_price = client.estimate_gas_price()
    print(f"Current Gas Price: {gas_price} Gwei")

if __name__ == "__main__":
    main()
