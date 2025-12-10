const circomlib = require("circomlib");
const snarkjs = require("snarkjs");
const fs = require("fs");

async function generateProof(workflowHash, agentAddress, userSignature, stepCount) {
    const input = {
        workflowHash: workflowHash,
        agentAddress: agentAddress,
        userSignature: userSignature,
        stepCount: stepCount
    };

    console.log("Generating witness...");
    const { proof, publicSignals } = await snarkjs.groth16.fullProve(
        input,
        "workflow.wasm",
        "workflow_final.zkey"
    );

    console.log("Proof generated successfully");
    return { proof, publicSignals };
}

// Example usage
async function main() {
    try {
        const result = await generateProof(
            "0x1234567890123456789012345678901234567890123456789012345678901234",
            "0x742d35Cc6634C0532925a3b8D0C9964E5Bfe4",
            "0x1234567890123456789012345678901234567890123456789012345678901234",
            5
        );
        
        console.log("Proof:", JSON.stringify(result.proof, null, 2));
        console.log("Public Signals:", result.publicSignals);
        
        // Save proof for contract interaction
        fs.writeFileSync("proof.json", JSON.stringify(result, null, 2));
    } catch (error) {
        console.error("Error generating proof:", error);
    }
}

if (require.main === module) {
    main();
}

module.exports = { generateProof };
