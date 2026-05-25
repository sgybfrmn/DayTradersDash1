import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TrendingUp, Zap, DollarSign, MessageCircle, Settings, AlertCircle, Clock, Brain, BarChart3, Loader } from 'lucide-react';

const DayTradersDashboard = () => {
  // ============ STATE MANAGEMENT ============
  const [activePanel, setActivePanel] = useState('overview');
  const [userIdle, setUserIdle] = useState(false);
  const [idleTime, setIdleTime] = useState(0);
  const [isAIRunning, setIsAIRunning] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: 'system', text: 'Day Traders AI Ready. I\'m monitoring 5 income streams in the background. Ask me anything or let me work idle mode.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiMemory, setAiMemory] = useState({
    tasksCompleted: 0,
    opportunitiesFound: 0,
    earnings: 0,
    learnings: ['Free stock offers update daily', 'Cashback sites highest ROI mornings'],
    activeStreams: ['Free Stocks', 'Cashback', 'Trading Alerts', 'Content Gen', 'Ad Network'],
    lastUpdated: new Date().toLocaleTimeString()
  });
  
  const [dashboardData, setDashboardData] = useState({
    freeStockOffers: [
      { name: 'Robinhood', value: '$5-200', commission: '$2-5', status: 'active', urgency: 'high' },
      { name: 'Public.com', value: '$5-50', commission: '$1-2', status: 'active', urgency: 'high' },
      { name: 'Moomoo', value: '$5-100', commission: '$1-3', status: 'active', urgency: 'high' },
      { name: 'Webull', value: '$0-100', commission: '$0-2', status: 'active', urgency: 'medium' },
    ],
    cashbackOps: [
      { name: 'Rakuten', commission: '2-40%', status: 'active', traffic: 'high' },
      { name: 'Honey', commission: '0.5-5%', status: 'active', traffic: 'high' },
      { name: 'Bank Bonuses', commission: '$25-300', status: 'active', traffic: 'medium' },
    ],
    revenueTodayEstimate: 42.50,
    weeklyProjection: 297.50,
    monthlyTarget: 1200,
  });

  const idleTimerRef = useRef(null);
  const aiTaskRef = useRef(null);

  // ============ IDLE DETECTION ============
  useEffect(() => {
    const handleActivity = () => {
      setUserIdle(false);
      setIdleTime(0);
      clearTimeout(idleTimerRef.current);
      
      idleTimerRef.current = setTimeout(() => {
        setUserIdle(true);
        setChatMessages(prev => [...prev, {
          role: 'ai',
          text: '💤 You\'ve been idle for 60 seconds. I\'m switching to autonomous mode. I\'ll scan for new free stock offers and cashback opportunities. Check back anytime.'
        }]);
      }, 60000);
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keypress', handleActivity);
    window.addEventListener('click', handleActivity);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keypress', handleActivity);
      window.removeEventListener('click', handleActivity);
      clearTimeout(idleTimerRef.current);
    };
  }, []);

  // ============ IDLE TIME TRACKER ============
  useEffect(() => {
    if (userIdle) {
      const interval = setInterval(() => {
        setIdleTime(prev => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [userIdle]);

  // ============ AUTONOMOUS AI TASKS (when idle) ============
  useEffect(() => {
    if (userIdle && !isAIRunning) {
      setIsAIRunning(true);
      
      // Simulate AI finding opportunities
      aiTaskRef.current = setInterval(() => {
        const opportunities = [
          '✅ Found new sign-up bonus: Chase Bank $200 offer',
          '📈 Free stock volatility alert: TSLA spike detected',
          '💰 Rakuten bonus: 5x points on tech purchases today',
          '🔔 User trending opportunity: Options trading webinar (affiliate)',
        ];
        
        const randomOp = opportunities[Math.floor(Math.random() * opportunities.length)];
        setChatMessages(prev => [...prev, {
          role: 'ai',
          text: randomOp
        }]);

        setAiMemory(prev => ({
          ...prev,
          opportunitiesFound: prev.opportunitiesFound + 1,
          earnings: prev.earnings + (Math.random() * 15 + 5).toFixed(2),
          lastUpdated: new Date().toLocaleTimeString()
        }));
      }, 8000);
    }

    return () => clearInterval(aiTaskRef.current);
  }, [userIdle, isAIRunning]);

  // ============ CHAT HANDLER ============
  const handleChatSubmit = () => {
    if (!chatInput.trim()) return;

    setChatMessages(prev => [...prev, {
      role: 'user',
      text: chatInput
    }]);

    setUserIdle(false);
    setIdleTime(0);

    // Simulate AI responses
    setTimeout(() => {
      const responses = {
        'free stocks': '📊 Best free stock offers right now:\n• Robinhood: $5-200\n• Public.com: $5-50\n• Moomoo: $5-100\nWant me to track signups?',
        'cashback': '💳 Top cashback: Rakuten 2-40%, Honey 0.5-5%. I\'m monitoring for 5x point days.',
        'earnings': `📈 Today: $${dashboardData.revenueTodayEstimate} | Week: $${dashboardData.weeklyProjection} | Target: $${dashboardData.monthlyTarget}`,
        'help': '🤖 I can:\n• Monitor free stock offers\n• Find cashback deals\n• Track trading patterns\n• Generate social content\n• Manage your earnings\n\nTry: "show earnings" or "find cashback"',
      };

      const userQuery = chatInput.toLowerCase();
      const response = Object.keys(responses).find(key => userQuery.includes(key)) 
        ? responses[Object.keys(responses).find(key => userQuery.includes(key))]
        : '🤖 Processing... I\'m analyzing the latest opportunities. More coming soon.';

      setChatMessages(prev => [...prev, {
        role: 'ai',
        text: response
      }]);

      setAiMemory(prev => ({
        ...prev,
        tasksCompleted: prev.tasksCompleted + 1
      }));
    }, 500);

    setChatInput('');
  };

  // ============ PANEL COMPONENTS ============
  const OverviewPanel = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Revenue Card */}
      <div className="bg-gradient-to-br from-emerald-900/40 to-emerald-950/40 border border-emerald-700/50 rounded-lg p-6 backdrop-blur">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-emerald-300/70 text-sm font-medium tracking-wide">TODAY'S REVENUE</p>
            <p className="text-4xl font-bold text-emerald-300 mt-2">${dashboardData.revenueTodayEstimate}</p>
          </div>
          <DollarSign className="w-8 h-8 text-emerald-500 opacity-30" />
        </div>
        <div className="flex gap-4 text-xs">
          <div>
            <p className="text-emerald-400/50">This Week</p>
            <p className="text-emerald-300 font-semibold">${dashboardData.weeklyProjection}</p>
          </div>
          <div>
            <p className="text-emerald-400/50">Monthly Target</p>
            <p className="text-emerald-300 font-semibold">${dashboardData.monthlyTarget}</p>
          </div>
        </div>
      </div>

      {/* AI Status Card */}
      <div className="bg-gradient-to-br from-blue-900/40 to-blue-950/40 border border-blue-700/50 rounded-lg p-6 backdrop-blur">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-blue-300/70 text-sm font-medium tracking-wide">AI STATUS</p>
            <p className="text-3xl font-bold text-blue-300 mt-2 flex items-center gap-2">
              {isAIRunning ? <Loader className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6" />}
              {isAIRunning ? 'AUTONOMOUS' : 'READY'}
            </p>
          </div>
          <Brain className="w-8 h-8 text-blue-500 opacity-30" />
        </div>
        <p className="text-blue-400/70 text-xs">
          {userIdle ? `🔄 Idle for ${idleTime}s • Finding opportunities` : '👁️ Monitoring • Ready for commands'}
        </p>
        <p className="text-blue-300/50 text-xs mt-2">Last scan: {aiMemory.lastUpdated}</p>
      </div>

      {/* Income Streams */}
      <div className="md:col-span-2 bg-slate-900/40 border border-slate-700/50 rounded-lg p-6 backdrop-blur">
        <h3 className="text-slate-200 font-bold mb-4 text-sm tracking-wide">ACTIVE INCOME STREAMS</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {aiMemory.activeStreams.map((stream, i) => (
            <div key={i} className="bg-slate-800/50 border border-slate-700/30 rounded px-3 py-2 text-center">
              <p className="text-slate-300 text-xs font-semibold">{stream}</p>
              <p className="text-emerald-400 text-xs mt-1">●</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const FreeStocksPanel = () => (
    <div className="space-y-4">
      <div className="bg-slate-900/40 border border-slate-700/50 rounded-lg p-6 backdrop-blur">
        <h3 className="text-slate-200 font-bold mb-4 text-sm tracking-wide">FREE STOCK OFFERS</h3>
        <div className="space-y-3">
          {dashboardData.freeStockOffers.map((offer, i) => (
            <div key={i} className={`border rounded-lg p-4 ${offer.urgency === 'high' ? 'border-orange-600/50 bg-orange-900/20' : 'border-slate-700/50 bg-slate-800/30'}`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-slate-200 font-semibold">{offer.name}</p>
                  <p className="text-slate-400 text-xs mt-1">Stock value: {offer.value}</p>
                </div>
                <div className="text-right">
                  <p className="text-emerald-400 font-bold text-sm">+{offer.commission}</p>
                  <p className="text-slate-400 text-xs">per signup</p>
                </div>
              </div>
              <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded mt-3 transition">
                GET REFERRAL LINK
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const CashbackPanel = () => (
    <div className="space-y-4">
      <div className="bg-slate-900/40 border border-slate-700/50 rounded-lg p-6 backdrop-blur">
        <h3 className="text-slate-200 font-bold mb-4 text-sm tracking-wide">CASHBACK OPPORTUNITIES</h3>
        <div className="space-y-3">
          {dashboardData.cashbackOps.map((op, i) => (
            <div key={i} className="border border-slate-700/50 bg-slate-800/30 rounded-lg p-4 hover:bg-slate-800/50 transition cursor-pointer">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-slate-200 font-semibold">{op.name}</p>
                  <p className="text-slate-400 text-xs mt-1">Commissions: {op.commission}</p>
                </div>
                <span className="px-3 py-1 bg-emerald-600/30 text-emerald-300 text-xs font-bold rounded">ACTIVE</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const AIMemoryPanel = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-slate-900/40 border border-slate-700/50 rounded-lg p-6 backdrop-blur">
        <h3 className="text-slate-200 font-bold mb-4 text-sm tracking-wide">AI PERFORMANCE</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-slate-700/30">
            <p className="text-slate-400 text-sm">Tasks Completed</p>
            <p className="text-emerald-400 font-bold">{aiMemory.tasksCompleted}</p>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-slate-700/30">
            <p className="text-slate-400 text-sm">Opportunities Found</p>
            <p className="text-emerald-400 font-bold">{aiMemory.opportunitiesFound}</p>
          </div>
          <div className="flex justify-between items-center py-2">
            <p className="text-slate-400 text-sm">Earnings Generated</p>
            <p className="text-emerald-400 font-bold">${aiMemory.earnings.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/40 border border-slate-700/50 rounded-lg p-6 backdrop-blur">
        <h3 className="text-slate-200 font-bold mb-4 text-sm tracking-wide">AI LEARNINGS</h3>
        <div className="space-y-2">
          {aiMemory.learnings.map((learning, i) => (
            <div key={i} className="flex gap-2 text-xs text-slate-300">
              <span className="text-emerald-400 mt-1">✓</span>
              <span>{learning}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const TradingPanel = () => (
    <div className="bg-slate-900/40 border border-slate-700/50 rounded-lg p-6 backdrop-blur">
      <h3 className="text-slate-200 font-bold mb-4 text-sm tracking-wide">TRADING INSIGHTS</h3>
      <div className="space-y-4">
        <div className="border-l-4 border-blue-600 pl-4 py-2">
          <p className="text-slate-300 font-semibold text-sm">Beginner Traders: Focus Here</p>
          <p className="text-slate-400 text-xs mt-1">• Start with fractional shares (Public.com, Robinhood)</p>
          <p className="text-slate-400 text-xs">• Free stock offers are practice capital</p>
        </div>
        <div className="border-l-4 border-green-600 pl-4 py-2">
          <p className="text-slate-300 font-semibold text-sm">Tokenized Stock Trading</p>
          <p className="text-slate-400 text-xs mt-1">• Fractional ownership available on most platforms</p>
          <p className="text-slate-400 text-xs">• Zero commissions on most brokers</p>
        </div>
        <div className="border-l-4 border-orange-600 pl-4 py-2">
          <p className="text-slate-300 font-semibold text-sm">Risk Management</p>
          <p className="text-slate-400 text-xs mt-1">• Never invest more than you can afford to lose</p>
          <p className="text-slate-400 text-xs">• Use free stock signups as learning opportunities</p>
        </div>
      </div>
    </div>
  );

  // ============ RENDER ============
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl opacity-20 animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-blue-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-100">DAY TRADERS DASHBOARD</h1>
                <p className="text-xs text-slate-400">AI-Powered Passive Income System</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {userIdle && <Clock className="w-4 h-4 text-orange-400 animate-pulse" />}
              {isAIRunning && <Loader className="w-4 h-4 text-emerald-400 animate-spin" />}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Navigation */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-8">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'stocks', label: 'Free Stocks', icon: TrendingUp },
            { id: 'cashback', label: 'Cashback', icon: DollarSign },
            { id: 'trading', label: 'Trading', icon: AlertCircle },
            { id: 'memory', label: 'AI Memory', icon: Brain },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActivePanel(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg font-semibold text-sm transition ${
                  activePanel === tab.id
                    ? 'bg-gradient-to-r from-emerald-600 to-blue-600 text-white'
                    : 'bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:bg-slate-700/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Panel Content */}
        <div className="mb-8">
          {activePanel === 'overview' && <OverviewPanel />}
          {activePanel === 'stocks' && <FreeStocksPanel />}
          {activePanel === 'cashback' && <CashbackPanel />}
          {activePanel === 'trading' && <TradingPanel />}
          {activePanel === 'memory' && <AIMemoryPanel />}
        </div>
      </div>

      {/* Chat Interface */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="mb-4 max-h-32 overflow-y-auto">
            {chatMessages.slice(-3).map((msg, i) => (
              <div key={i} className={`mb-2 text-xs ${msg.role === 'ai' ? 'text-emerald-400' : 'text-blue-400'}`}>
                <span className="font-bold">{msg.role === 'ai' ? '🤖 AI:' : '👤 You:'}</span> {msg.text}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
              placeholder="Chat with AI... (Type 'help' for commands)"
              className="flex-1 bg-slate-800 border border-slate-700 rounded px-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-600"
            />
            <button
              onClick={handleChatSubmit}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded font-semibold text-sm transition"
            >
              <MessageCircle className="w-4 h-4" />
            </button>
          </div>
          <p className="text-slate-500 text-xs mt-2">
            {userIdle ? '💤 IDLE MODE: AI is scanning for opportunities...' : '👁️ ACTIVE: Ready for commands'}
          </p>
        </div>
      </div>

      {/* Spacer for chat */}
      <div className="h-32"></div>
    </div>
  );
};

export default DayTradersDashboard;
