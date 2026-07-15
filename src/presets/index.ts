import { PresetPipeline } from '../types/pipeline';

export const PRESET_AI_CHAINING: PresetPipeline = {
  id: 'preset-ai-chaining',
  name: 'Multi-Agent AI Tool Chaining',
  description: 'Chained autonomous agents: Web Scraper -> LLM Summarizer & Tag Extractor -> Slack & DB Exporter.',
  badge: 'AI Agents',
  category: 'AI Pipeline',
  nodes: [
    {
      id: 'node-scraper',
      type: 'pipelineStep',
      position: { x: 50, y: 150 },
      data: {
        title: 'Web Scraper Agent',
        category: 'ai-agent',
        description: 'Fetches article content and metadata from target URLs.',
        version: '1.2.0',
        inputSchema: {
          type: 'object',
          required: ['targetUrl'],
          properties: {
            targetUrl: { type: 'string', format: 'uri', description: 'Target website URL to crawl' },
            crawlDepth: { type: 'integer', default: 1, description: 'Recursive link depth' },
            userAgent: { type: 'string', description: 'Custom scraping User-Agent' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['url', 'rawText', 'title', 'timestamp'],
          properties: {
            url: { type: 'string', format: 'uri', description: 'Scraped article URL' },
            title: { type: 'string', description: 'Extracted page title' },
            rawText: { type: 'string', description: 'Cleaned text extracted from DOM' },
            wordCount: { type: 'integer', description: 'Total words parsed' },
            timestamp: { type: 'string', format: 'date-time', description: 'Scrape timestamp' },
          },
        },
      },
    },
    {
      id: 'node-summarizer',
      type: 'pipelineStep',
      position: { x: 450, y: 120 },
      data: {
        title: 'LLM Summarizer & Classifier',
        category: 'ai-agent',
        description: 'Analyzes article text, produces executive summary, sentiment, and topic tags.',
        version: '2.0.1',
        inputSchema: {
          type: 'object',
          required: ['rawText', 'title'],
          properties: {
            title: { type: 'string', description: 'Article title' },
            rawText: { type: 'string', description: 'Text body to summarize' },
            maxTokens: { type: 'integer', default: 250, description: 'Length limit' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['summary', 'tags', 'sentiment', 'confidenceScore'],
          properties: {
            summary: { type: 'string', description: 'Concise executive summary' },
            tags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Extracted semantic topics',
            },
            sentiment: {
              type: 'string',
              enum: ['positive', 'neutral', 'negative'],
              description: 'Content sentiment tone',
            },
            confidenceScore: { type: 'number', minimum: 0, maximum: 1, description: 'Model confidence' },
          },
        },
      },
    },
    {
      id: 'node-slack-db',
      type: 'pipelineStep',
      position: { x: 880, y: 150 },
      data: {
        title: 'Slack & Vector DB Sink',
        category: 'notification',
        description: 'Broadcasts summary to #feed channel and indexes vectors in Pinecone.',
        version: '1.0.0',
        inputSchema: {
          type: 'object',
          required: ['summary', 'tags', 'sentiment'],
          properties: {
            summary: { type: 'string', description: 'Summary to post in message block' },
            tags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Topic badges'
            },
            sentiment: { type: 'string', description: 'Sentiment flag for color banner' },
            channelId: { type: 'string', default: '#ai-briefings', description: 'Slack target channel' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['messageId', 'vectorIndexed', 'status'],
          properties: {
            messageId: { type: 'string', description: 'Slack message timestamp identifier' },
            vectorIndexed: { type: 'boolean', description: 'Whether embeddings stored' },
            status: { type: 'string', default: 'success' },
          },
        },
      },
    },
  ],
  edges: [
    {
      id: 'edge-scraper-to-summarizer',
      source: 'node-scraper',
      target: 'node-summarizer',
      type: 'contractEdge',
    },
    {
      id: 'edge-summarizer-to-slack',
      source: 'node-summarizer',
      target: 'node-slack-db',
      type: 'contractEdge',
    },
  ],
};

export const PRESET_ECOMMERCE: PresetPipeline = {
  id: 'preset-ecommerce',
  name: 'E-Commerce Order Fulfillment',
  description: 'Production payment & order processing: Webhook -> Fraud Scorer -> Stripe Gateway -> PDF Invoice & ERP.',
  badge: 'Microservices',
  category: 'E-Commerce',
  nodes: [
    {
      id: 'node-webhook',
      type: 'pipelineStep',
      position: { x: 40, y: 160 },
      data: {
        title: 'Checkout Webhook Ingest',
        category: 'webhook',
        description: 'Receives signed HTTP POST webhook from storefront cart checkout.',
        version: '3.1.0',
        inputSchema: {
          type: 'object',
          required: ['rawBody', 'signatureHeader'],
          properties: {
            rawBody: { type: 'string', description: 'HMAC raw payload' },
            signatureHeader: { type: 'string', description: 'Storefront secret signature' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['orderId', 'customerId', 'amount', 'currency', 'items', 'ipAddress'],
          properties: {
            orderId: { type: 'string', description: 'Unique order identifier' },
            customerId: { type: 'string', description: 'Customer UUID' },
            amount: { type: 'number', description: 'Total charge amount in decimal' },
            currency: { type: 'string', enum: ['USD', 'EUR', 'GBP'], description: 'ISO Currency' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                required: ['sku', 'quantity', 'price'],
                properties: {
                  sku: { type: 'string' },
                  quantity: { type: 'integer' },
                  price: { type: 'number' },
                },
              },
            },
            ipAddress: { type: 'string', description: 'Customer checkout IP address' },
          },
        },
      },
    },
    {
      id: 'node-fraud',
      type: 'pipelineStep',
      position: { x: 420, y: 160 },
      data: {
        title: 'Fraud Detection Engine',
        category: 'validator',
        description: 'Calculates risk score, verifies IP geolocation, and checks velocity limits.',
        version: '1.4.0',
        inputSchema: {
          type: 'object',
          required: ['orderId', 'amount', 'ipAddress'],
          properties: {
            orderId: { type: 'string', description: 'Order ID' },
            amount: { type: 'number', description: 'Transaction amount' },
            ipAddress: { type: 'string', description: 'Buyer IP' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['orderId', 'amount', 'currency', 'riskScore', 'isApproved'],
          properties: {
            orderId: { type: 'string' },
            amount: { type: 'number' },
            currency: { type: 'string' },
            riskScore: { type: 'integer', minimum: 0, maximum: 100, description: 'Risk score 0-100' },
            isApproved: { type: 'boolean', description: 'Whether transaction passes fraud checks' },
          },
        },
      },
    },
    {
      id: 'node-stripe',
      type: 'pipelineStep',
      position: { x: 800, y: 160 },
      data: {
        title: 'Stripe Payment Gateway',
        category: 'api-endpoint',
        description: 'Authorizes and captures funds via Stripe PaymentIntents API.',
        version: '2024-06-20',
        inputSchema: {
          type: 'object',
          required: ['orderId', 'amount', 'currency', 'isApproved'],
          properties: {
            orderId: { type: 'string' },
            amount: { type: 'number' },
            currency: { type: 'string' },
            isApproved: { type: 'boolean' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['transactionId', 'orderId', 'amountPaid', 'receiptEmail', 'status'],
          properties: {
            transactionId: { type: 'string', description: 'Stripe charge ID (ch_...)' },
            orderId: { type: 'string' },
            amountPaid: { type: 'number' },
            receiptEmail: { type: 'string', format: 'email' },
            status: { type: 'string', enum: ['succeeded', 'requires_action', 'failed'] },
          },
        },
      },
    },
    {
      id: 'node-invoice',
      type: 'pipelineStep',
      position: { x: 1180, y: 160 },
      data: {
        title: 'Invoice PDF & Dispatch',
        category: 'transformer',
        description: 'Generates branded tax invoice PDF and emails receipt to buyer.',
        version: '1.0.0',
        inputSchema: {
          type: 'object',
          required: ['transactionId', 'orderId', 'amountPaid', 'receiptEmail'],
          properties: {
            transactionId: { type: 'string' },
            orderId: { type: 'string' },
            amountPaid: { type: 'number' },
            receiptEmail: { type: 'string', format: 'email' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['invoicePdfUrl', 'dispatchedAt'],
          properties: {
            invoicePdfUrl: { type: 'string', format: 'uri' },
            dispatchedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  ],
  edges: [
    {
      id: 'edge-wh-to-fraud',
      source: 'node-webhook',
      target: 'node-fraud',
      type: 'contractEdge',
    },
    {
      id: 'edge-fraud-to-stripe',
      source: 'node-fraud',
      target: 'node-stripe',
      type: 'contractEdge',
    },
    {
      id: 'edge-stripe-to-invoice',
      source: 'node-stripe',
      target: 'node-invoice',
      type: 'contractEdge',
    },
  ],
};

export const PRESET_BROKEN_CONTRACT: PresetPipeline = {
  id: 'preset-broken-contract',
  name: 'Broken Contract Diagnostic Demo',
  description: 'Contains deliberate contract violations (type mismatch & missing required field) demonstrating live diagnostics and one-click auto-fix.',
  badge: 'Interactive Demo',
  category: 'Diagnostics',
  nodes: [
    {
      id: 'node-legacy-auth',
      type: 'pipelineStep',
      position: { x: 60, y: 150 },
      data: {
        title: 'Legacy Auth Provider',
        category: 'api-endpoint',
        description: 'Legacy authentication service returning string IDs and unformatted timestamps.',
        version: '1.0.0-legacy',
        inputSchema: {
          type: 'object',
          required: ['apiKey'],
          properties: {
            apiKey: { type: 'string' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['userId', 'role', 'creditsRemaining'],
          properties: {
            userId: { type: 'string', description: 'Alphanumeric User ID' },
            role: { type: 'string', enum: ['admin', 'member', 'guest'] },
            // Notice: String type instead of number!
            creditsRemaining: { type: 'string', description: 'Intentional string: "450"' },
            // Notice: Missing "tenantId" required by next node!
          },
        },
      },
    },
    {
      id: 'node-billing-gate',
      type: 'pipelineStep',
      position: { x: 520, y: 150 },
      data: {
        title: 'Modern Billing Service',
        category: 'validator',
        description: 'Requires strict numeric credits and organization tenant ID.',
        version: '3.0.0',
        inputSchema: {
          type: 'object',
          // Requires tenantId which Legacy Auth did NOT output!
          required: ['userId', 'tenantId', 'creditsRemaining'],
          properties: {
            userId: { type: 'string' },
            tenantId: { type: 'string', format: 'uuid', description: 'Organization UUID' },
            // Requires number, but source outputs string!
            creditsRemaining: { type: 'number', minimum: 0, description: 'Integer credit balance' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['canProceed', 'quotaUsageRatio'],
          properties: {
            canProceed: { type: 'boolean' },
            quotaUsageRatio: { type: 'number' },
          },
        },
      },
    },
    {
      id: 'node-feature-dispatch',
      type: 'pipelineStep',
      position: { x: 960, y: 150 },
      data: {
        title: 'Feature Dispatcher',
        category: 'transformer',
        description: 'Routes request to appropriate microservice instance.',
        version: '2.1.0',
        inputSchema: {
          type: 'object',
          required: ['canProceed'],
          properties: {
            canProceed: { type: 'boolean' },
          },
        },
        outputSchema: {
          type: 'object',
          required: ['dispatchedTo', 'latencyMs'],
          properties: {
            dispatchedTo: { type: 'string' },
            latencyMs: { type: 'number' },
          },
        },
      },
    },
  ],
  edges: [
    {
      id: 'edge-broken-contract-1',
      source: 'node-legacy-auth',
      target: 'node-billing-gate',
      type: 'contractEdge',
    },
    {
      id: 'edge-valid-contract-2',
      source: 'node-billing-gate',
      target: 'node-feature-dispatch',
      type: 'contractEdge',
    },
  ],
};

export const PRESETS: PresetPipeline[] = [
  PRESET_AI_CHAINING,
  PRESET_ECOMMERCE,
  PRESET_BROKEN_CONTRACT,
];
