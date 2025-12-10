const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const { ethers } = require('ethers');
const { ApolloServer } = require('apollo-server-express');
const { gql } = require('apollo-server-express');

const app = express();
app.use(cors());
app.use(express.json());

// Database setup
const pool = new Pool({
  connectionString: 'postgresql://dbwd:dbwd123@localhost/dbwd'
});

// GraphQL Schema
const typeDefs = gql`
  type Workflow {
    id: String!
    creator: String!
    name: String!
    steps: [String!]!
    metadata: String!
    active: Boolean!
    timestamp: String!
  }

  type Query {
    workflows: [Workflow!]!
    workflow(id: String!): Workflow
    userWorkflows(creator: String!): [Workflow!]!
  }
`;

const resolvers = {
  Query: {
    workflows: async () => {
      const result = await pool.query('SELECT * FROM workflows ORDER BY timestamp DESC');
      return result.rows;
    },
    workflow: async (_, { id }) => {
      const result = await pool.query('SELECT * FROM workflows WHERE id = $1', [id]);
      return result.rows[0];
    },
    userWorkflows: async (_, { creator }) => {
      const result = await pool.query('SELECT * FROM workflows WHERE creator = $1', [creator]);
      return result.rows;
    }
  }
};

// Blockchain indexer
class WorkflowIndexer {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL || 'https://api.avax-test.network/ext/bc/C/rpc');
    this.contractAddress = process.env.CONTRACT_ADDRESS;
  }

  async indexWorkflows() {
    if (!this.contractAddress) return;
    
    const abi = [
      "event WorkflowRegistered(bytes32 indexed id, address indexed creator, string name)"
    ];
    
    const contract = new ethers.Contract(this.contractAddress, abi, this.provider);
    
    contract.on("WorkflowRegistered", async (id, creator, name, event) => {
      await this.saveWorkflow({
        id,
        creator,
        name,
        blockNumber: event.blockNumber,
        transactionHash: event.transactionHash
      });
    });
  }

  async saveWorkflow(workflowData) {
    try {
      await pool.query(
        'INSERT INTO workflows (id, creator, name, block_number, tx_hash, timestamp) VALUES ($1, $2, $3, $4, $5, NOW()) ON CONFLICT (id) DO NOTHING',
        [workflowData.id, workflowData.creator, workflowData.name, workflowData.blockNumber, workflowData.transactionHash]
      );
    } catch (error) {
      console.error('Error saving workflow:', error);
    }
  }
}

// REST API Routes
app.get('/api/workflows', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM workflows ORDER BY timestamp DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/workflows/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM workflows WHERE id = $1', [req.params.id]);
    res.json(result.rows[0] || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/workflows', async (req, res) => {
  try {
    const { id, creator, name, steps, metadata } = req.body;
    const result = await pool.query(
      'INSERT INTO workflows (id, creator, name, steps, metadata, active, timestamp) VALUES ($1, $2, $3, $4, $5, true, NOW()) RETURNING *',
      [id, creator, name, JSON.stringify(steps), metadata]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize database
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS workflows (
      id VARCHAR(66) PRIMARY KEY,
      creator VARCHAR(42) NOT NULL,
      name VARCHAR(255) NOT NULL,
      steps JSONB,
      metadata TEXT,
      active BOOLEAN DEFAULT true,
      block_number INTEGER,
      tx_hash VARCHAR(66),
      timestamp TIMESTAMP DEFAULT NOW()
    )
  `);
}

async function startServer() {
  await initDB();
  
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });
  
  const indexer = new WorkflowIndexer();
  await indexer.indexWorkflows();
  
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`GraphQL endpoint: http://localhost:${PORT}/graphql`);
  });
}

startServer().catch(console.error);
