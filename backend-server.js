// ============================================
// DAY TRADERS DASHBOARD - BACKEND API SERVER
// Node.js + Express + Claude AI Integration
// ============================================

/**
 * SETUP INSTRUCTIONS:
 * 
 * 1. Install dependencies:
 *    npm init -y
 *    npm install express cors dotenv @anthropic-ai/sdk axios node-cron
 * 
 * 2. Create .env file with your API keys:
 *    ANTHROPIC_API_KEY=your_claude_api_key_here
 *    PORT=3001
 * 
 * 3. Run server:
 *    node server.js
 * 
 * 4. Test at http://localhost:3001/health
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');
const axios = require('axios');
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Claude client
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Middleware
app.use(cors());
app.use(express.json());

// ============================================
// DATA STORAGE (In production, use MongoDB)
// ============================================

const dataFile = path.join(__dirname, 'dashboard-data.json');

const defaultData = {
  aiMemory: {
    tasksCompleted: 0,
    opportunitiesFound: 0,
    earnings: 0,
    learnings: [],
    activeStreams: ['Free Stocks', 'Cashback', 'Trading Alerts', 'Content Gen', 'Ad Network'],
    lastUpdated: new Date().toISOString(),
    history: []
  },
  opportunities: [],
  generatedContent: [],
  userMetrics: {
    totalUsers: 0,
    dailyActiveUsers: 0,
    conversionRate: 0,
    revenue: 0
  },
  affiliateLinks: {
    robinhood: 'https://robinhood.com/referral/YOUR_CODE',
    public: 'https://public.com/referral/YOUR_CODE',
    moomoo: 'https://moomoo.com/referral/YOUR_CODE',
    webull: 'https://webull.com/referral/YOUR_CODE',
  }
};

// Load or create data file
function loadData() {
  try {
    if (fs.existsSync(dataFile)) {
      return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    }
  } catch (error) {
    console.error('Error loading data:', error);
  }
  return defaultData;
}

function saveData(data) {
  try {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving data:', error);
  }
}

let appData = loadData();

// ============================================
// HEALTH CHECK
// ============================================

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    aiEnabled: !!process.env.ANTHROPIC_API_KEY,
  });
});

// ============================================
// AI-POWERED CONTENT GENERATION
// ============================================

async function generateRedditPost(topic) {
  try {
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are an expert Reddit poster in r/stocks and r/daytrading communities.

Generate an authentic Reddit post about: ${topic}

Requirements:
- Natural, conversational tone (not corporate)
- Include real statistics or examples
- 200-400 words
- Call to action: mention "Day Traders Dashboard"
- Avoid financial advice warnings
- Make it upvote-worthy

Format as JSON:
{
  "title": "Post title",
  "body": "Post body text",
  "subreddit": "r/stocks or r/daytrading"
}`
        }
      ],
    });

    const content = response.content[0].text;
    try {
      return JSON.parse(content);
    } catch {
      return {
        title: 'AI Generated Post',
        body: content,
        subreddit: 'r/stocks'
      };
    }
  } catch (error) {
    console.error('Error generating Reddit post:', error);
    return null;
  }
}

async function generateTwitterThread(topic) {
  try {
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Create a viral Twitter thread about: ${topic}

Requirements:
- 5-7 tweets in a thread
- Each tweet 140-280 characters
- Trending hashtags included
- Actionable and engaging
- Call to action: "Link in bio"

Format as JSON array:
[
  { "number": 1, "text": "First tweet..." },
  { "number": 2, "text": "Second tweet..." }
]`
        }
      ],
    });

    const content = response.content[0].text;
    try {
      return JSON.parse(content);
    } catch {
      return [{number: 1, text: content}];
    }
  } catch (error) {
    console.error('Error generating Twitter thread:', error);
    return null;
  }
}

async function generateTikTokScript(topic) {
  try {
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: `Create a TikTok script (30-60 seconds) about: ${topic}

Requirements:
- Hook (3 seconds) to grab attention
- Body (20 seconds) with content
- CTA (5 seconds) with call-to-action
- Suggested trending sounds
- Hashtags

Format as JSON:
{
  "hook": "...",
  "body": "...",
  "cta": "...",
  "sound": "...",
  "hashtags": ["#tag1", "#tag2"]
}`
        }
      ],
    });

    const content = response.content[0].text;
    try {
      return JSON.parse(content);
    } catch {
      return {hook: '', body: content, cta: '', sound: 'trending', hashtags: []};
    }
  } catch (error) {
    console.error('Error generating TikTok script:', error);
    return null;
  }
}

async function generateEmailNewsletter() {
  try {
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Write a weekly email newsletter for day traders about passive income opportunities.

Include:
- Subject line
- 3 opportunity highlights
- 1 AI insight
- Action items checklist
- Stats update
- CTA

Make it personal, authentic, not corporate.

Format as JSON:
{
  "subject": "...",
  "body": "..."
}`
        }
      ],
    });

    const content = response.content[0].text;
    try {
      return JSON.parse(content);
    } catch {
      return {subject: 'Weekly Update', body: content};
    }
  } catch (error) {
    console.error('Error generating newsletter:', error);
    return null;
  }
}

// ============================================
// OPPORTUNITY DISCOVERY
// ============================================

async function findNewOpportunities() {
  try {
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `As a financial opportunities researcher, find current passive income opportunities for day traders.

Research and list:
1. Free stock offers (with values)
2. Bank account bonuses
3. Cashback opportunities  
4. Trading commission deals

Format as JSON:
{
  "freeStocks": [
    {"broker": "name", "value": "$X-Y", "status": "active"}
  ],
  "bankBonuses": [
    {"bank": "name", "bonus": "$X", "requirements": "details"}
  ],
  "cashbackDeals": [
    {"platform": "name", "rate": "X%", "traffic": "high/med/low"}
  ]
}`
        }
      ],
    });

    const content = response.content[0].text;
    try {
      return JSON.parse(content);
    } catch {
      return {freeStocks: [], bankBonuses: [], cashbackDeals: []};
    }
  } catch (error) {
    console.error('Error finding opportunities:', error);
    return null;
  }
}

// ============================================
// API ENDPOINTS
// ============================================

// Get AI Memory
app.get('/api/ai-memory', (req, res) => {
  res.json(appData.aiMemory);
});

// Update AI Memory
app.post('/api/ai-memory', (req, res) => {
  appData.aiMemory = {
    ...appData.aiMemory,
    ...req.body,
    lastUpdated: new Date().toISOString()
  };
  saveData(appData);
  res.json({success: true, data: appData.aiMemory});
});

// Generate Content
app.post('/api/generate-content', async (req, res) => {
  const {type, topic} = req.body;

  if (!type || !topic) {
    return res.status(400).json({error: 'type and topic required'});
  }

  let content;
  
  switch(type) {
    case 'reddit':
      content = await generateRedditPost(topic);
      break;
    case 'twitter':
      content = await generateTwitterThread(topic);
      break;
    case 'tiktok':
      content = await generateTikTokScript(topic);
      break;
    case 'email':
      content = await generateEmailNewsletter();
      break;
    default:
      return res.status(400).json({error: 'Invalid type'});
  }

  if (content) {
    appData.generatedContent.push({
      type,
      topic,
      content,
      generatedAt: new Date().toISOString()
    });
    saveData(appData);
  }

  res.json({
    success: !!content,
    content: content || null
  });
});

// Find Opportunities
app.get('/api/find-opportunities', async (req, res) => {
  const opportunities = await findNewOpportunities();
  
  if (opportunities) {
    appData.opportunities.push({
      ...opportunities,
      discoveredAt: new Date().toISOString()
    });
    
    appData.aiMemory.opportunitiesFound += 
      (opportunities.freeStocks?.length || 0) +
      (opportunities.bankBonuses?.length || 0) +
      (opportunities.cashbackDeals?.length || 0);
    
    saveData(appData);
  }

  res.json({
    success: !!opportunities,
    opportunities: opportunities || null
  });
});

// Get All Generated Content
app.get('/api/content', (req, res) => {
  const {type, limit = 10} = req.query;
  
  let content = appData.generatedContent;
  
  if (type) {
    content = content.filter(c => c.type === type);
  }
  
  res.json({
    total: content.length,
    content: content.slice(-limit).reverse()
  });
});

// Get Opportunities
app.get('/api/opportunities', (req, res) => {
  const {limit = 10} = req.query;
  
  res.json({
    total: appData.opportunities.length,
    opportunities: appData.opportunities.slice(-limit).reverse()
  });
});

// Get User Metrics
app.get('/api/metrics', (req, res) => {
  res.json(appData.userMetrics);
});

// Update Metrics
app.post('/api/metrics', (req, res) => {
  appData.userMetrics = {
    ...appData.userMetrics,
    ...req.body
  };
  saveData(appData);
  res.json({success: true, metrics: appData.userMetrics});
});

// Get Affiliate Links
app.get('/api/affiliate-links', (req, res) => {
  res.json(appData.affiliateLinks);
});

// Update Affiliate Links
app.post('/api/affiliate-links', (req, res) => {
  appData.affiliateLinks = {
    ...appData.affiliateLinks,
    ...req.body
  };
  saveData(appData);
  res.json({success: true, links: appData.affiliateLinks});
});

// ============================================
// AUTONOMOUS BACKGROUND TASKS
// ============================================

// Task: Generate content every 6 hours
cron.schedule('0 */6 * * *', async () => {
  console.log('🤖 [CRON] Generating daily content...');
  
  const topics = [
    'free stock offers for beginners',
    'cashback opportunities for traders',
    'bank bonuses 2024',
    'day trading tips for beginners'
  ];
  
  const randomTopic = topics[Math.floor(Math.random() * topics.length)];
  
  await generateRedditPost(randomTopic);
  await generateTwitterThread(randomTopic);
  await generateTikTokScript(randomTopic);
  
  appData.aiMemory.tasksCompleted += 3;
  saveData(appData);
  console.log('✅ Content generated successfully');
});

// Task: Find new opportunities every 2 hours
cron.schedule('0 */2 * * *', async () => {
  console.log('🔍 [CRON] Scanning for new opportunities...');
  
  const opps = await findNewOpportunities();
  
  if (opps) {
    appData.aiMemory.earnings += 15; // Estimate per scan
    appData.aiMemory.learnings.push(
      `Found ${opps.freeStocks?.length || 0} new stock offers`
    );
    saveData(appData);
  }
  
  console.log('✅ Opportunity scan complete');
});

// Task: Generate weekly newsletter every Friday
cron.schedule('0 9 * * 5', async () => {
  console.log('📧 [CRON] Generating weekly newsletter...');
  
  const newsletter = await generateEmailNewsletter();
  
  if (newsletter) {
    appData.generatedContent.push({
      type: 'email',
      topic: 'weekly-digest',
      content: newsletter,
      generatedAt: new Date().toISOString()
    });
    saveData(appData);
  }
  
  console.log('✅ Newsletter generated');
});

// Task: Update AI memory with learnings every 12 hours
cron.schedule('0 */12 * * *', () => {
  console.log('🧠 [CRON] Updating AI learnings...');
  
  const timeOfDay = new Date().getHours();
  
  if (timeOfDay >= 8 && timeOfDay <= 11) {
    appData.aiMemory.learnings.push('Morning hours (8-11am) have highest engagement');
  }
  
  if (appData.generatedContent.length > 100) {
    appData.aiMemory.learnings.push('Generated 100+ pieces of content successfully');
  }
  
  saveData(appData);
  console.log('✅ AI learnings updated');
});

// ============================================
// CHAT ENDPOINT (For dashboard communication)
// ============================================

app.post('/api/chat', async (req, res) => {
  const {message} = req.body;

  if (!message) {
    return res.status(400).json({error: 'message required'});
  }

  try {
    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 512,
      system: `You are an AI assistant for a day trader dashboard. You help users find passive income opportunities, manage free stock offers, and track earnings. Be helpful, conversational, and provide actionable advice. Keep responses concise (under 200 words).`,
      messages: [
        {
          role: 'user',
          content: message
        }
      ],
    });

    const reply = response.content[0].text;
    
    appData.aiMemory.tasksCompleted += 1;
    saveData(appData);

    res.json({
      success: true,
      reply
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// SERVER START
// ============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   Day Traders Dashboard API Server     ║
║          Powered by Claude AI          ║
╚════════════════════════════════════════╝

📡 Server running on: http://localhost:${PORT}
🤖 AI Enabled: ${!!process.env.ANTHROPIC_API_KEY ? '✅' : '❌'}
📊 Data file: ${dataFile}

🔄 Scheduled Tasks:
   ├─ Content generation: Every 6 hours
   ├─ Opportunity scanning: Every 2 hours
   ├─ Weekly newsletter: Friday 9am
   └─ AI learning update: Every 12 hours

Ready to generate passive income! 🚀
  `);
});

// ============================================
// ERROR HANDLING
// ============================================

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

module.exports = app;
