pragma circom 2.0.0;

template WorkflowVerifier() {
    signal input workflowHash;
    signal input agentAddress;
    signal input userSignature;
    signal input stepCount;
    
    signal output valid;
    
    // Verify workflow hash is non-zero
    component hashCheck = IsZero();
    hashCheck.in <== workflowHash;
    
    // Verify agent address is non-zero  
    component agentCheck = IsZero();
    agentCheck.in <== agentAddress;
    
    // Verify step count is reasonable (1-100)
    component stepRange = LessEqThan(7);
    stepRange.in[0] <== stepCount;
    stepRange.in[1] <== 100;
    
    component stepMin = GreaterEqThan(7);
    stepMin.in[0] <== stepCount;
    stepMin.in[1] <== 1;
    
    // All checks must pass
    valid <== (1 - hashCheck.out) * (1 - agentCheck.out) * stepRange.out * stepMin.out;
}

template IsZero() {
    signal input in;
    signal output out;
    
    signal inv;
    inv <-- in != 0 ? 1/in : 0;
    out <== -in*inv + 1;
    in*out === 0;
}

template LessEqThan(n) {
    assert(n <= 252);
    signal input in[2];
    signal output out;
    
    component lt = LessThan(n+1);
    lt.in[0] <== in[0];
    lt.in[1] <== in[1]+1;
    lt.out ==> out;
}

template GreaterEqThan(n) {
    assert(n <= 252);
    signal input in[2];
    signal output out;
    
    component lt = LessThan(n);
    lt.in[0] <== in[1];
    lt.in[1] <== in[0]+1;
    lt.out ==> out;
}

template LessThan(n) {
    assert(n <= 252);
    signal input in[2];
    signal output out;
    
    component n2b = Num2Bits(n+1);
    n2b.in <== in[0]+ (1<<n) - in[1];
    out <== 1-n2b.out[n];
}

template Num2Bits(n) {
    signal input in;
    signal output out[n];
    var lc1=0;
    
    for (var i = 0; i<n; i++) {
        out[i] <-- (in >> i) & 1;
        out[i] * (out[i] -1 ) === 0;
        lc1 += out[i] * 2**i;
    }
    lc1 === in;
}

component main = WorkflowVerifier();
