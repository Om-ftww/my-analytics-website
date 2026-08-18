import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Sparkles, MessageSquare, Send, Loader2, Bot, User } from 'lucide-react';

const CARD_BG  = '#1a1b1e';
const BORDER   = '#2d2f36';
const LIME     = '#b8d400';
const DARK_BG  = '#111213';
const MSG_BG   = '#222327';

interface FilterProps {
  sessionId: string;
  selectedCategory?: string;
  selectedDateRange?: string;
  searchQuery?: string;
}

export function AIInsights({ sessionId, selectedCategory = 'ALL', selectedDateRange = 'All Time', searchQuery = '' }: FilterProps) {
  const [insights, setInsights] = useState<string[]>([]);
  const [summary, setSummary] = useState<string>('');
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchInsights() {
      setLoading(true);
      try {
        const res = await axios.post('http://localhost:8000/api/insights', {
          session_id: sessionId,
          category: selectedCategory,
          date_range: selectedDateRange,
          search_query: searchQuery,
        });
        setInsights(res.data.key_insights || res.data.insights || []);
        if (res.data.summary) setSummary(res.data.summary);
        if (res.data.recommendations) setRecommendations(res.data.recommendations);
      } catch {
        setInsights(['Statistical analysis complete. Upload a dataset to generate deeper executive insights.']);
      } finally {
        setLoading(false);
      }
    }
    fetchInsights();
  }, [sessionId, selectedCategory, selectedDateRange, searchQuery]);

  return (
    <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: '16px 20px' }}>
      {/* Header */}
      <div className="section-header" style={{ marginBottom: 14 }}>
        <Sparkles className="w-3.5 h-3.5 inline mr-1" style={{ color: LIME }} />
        AI Executive Summary & Insights
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6b7280', fontSize: '13px' }}>
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: LIME }} />
          Generating AI insights from statistical profile...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {summary && (
            <div style={{
              padding: '10px 14px', background: 'rgba(184,212,0,0.06)',
              border: '1px solid rgba(184,212,0,0.18)', borderRadius: 6,
              fontSize: '13px', color: '#e5e7eb', lineHeight: '1.6', fontWeight: 600
            }}>
              <span style={{ color: LIME, fontWeight: 700, marginRight: 6 }}>Summary:</span>
              {summary}
            </div>
          )}

          <ul style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {insights.map((insight, idx) => (
              <li key={idx} style={{
                display: 'flex', gap: 10, padding: '10px 14px',
                background: '#1e1f22', border: '1px solid #2d2f36', borderRadius: 6,
                borderLeft: `3px solid ${LIME}`,
              }}>
                <span style={{ color: LIME, fontWeight: 700, fontSize: '13px', marginTop: 1, flexShrink: 0 }}>
                  {idx + 1}.
                </span>
                <span style={{ color: '#c0c0c0', lineHeight: '1.65', fontSize: '13px', fontWeight: 500 }}>
                  {insight}
                </span>
              </li>
            ))}
          </ul>

          {recommendations.length > 0 && (
            <div style={{ marginTop: 4 }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: LIME, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                Strategic Recommendations
              </div>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {recommendations.map((rec, idx) => (
                  <li key={idx} style={{
                    padding: '8px 12px', background: 'rgba(45,47,54,0.4)',
                    border: '1px solid #2d2f36', borderRadius: 6,
                    fontSize: '12px', color: '#9ca3af', lineHeight: '1.5'
                  }}>
                    💡 {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function AIChat({ sessionId, selectedCategory = 'ALL', selectedDateRange = 'All Time', searchQuery = '' }: FilterProps) {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>([
    { role: 'ai', content: "Hi! I'm DataLens AI. Ask me anything about your dataset's trends, key segments, or metrics." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8000/api/chat', {
        session_id: sessionId,
        message: userMsg,
        category: selectedCategory,
        date_range: selectedDateRange,
        search_query: searchQuery,
      });
      setMessages((prev) => [...prev, { role: 'ai', content: res.data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'ai', content: "Sorry, I couldn't connect to the server." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 8, display: 'flex', flexDirection: 'column', height: '100%', minHeight: 400, maxHeight: 560 }}>

      {/* Header */}
      <div style={{
        padding: '12px 16px', borderBottom: `1px solid ${BORDER}`,
        display: 'flex', alignItems: 'center', gap: 8, background: DARK_BG,
        borderRadius: '8px 8px 0 0',
      }}>
        <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(184,212,0,0.12)', border: `1px solid rgba(184,212,0,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <MessageSquare className="w-3.5 h-3.5" style={{ color: LIME }} />
        </div>
        <span style={{ fontSize: '13px', fontWeight: 700, color: '#f0f0f0' }}>Ask DataLens AI</span>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: LIME, marginLeft: 'auto', boxShadow: `0 0 6px ${LIME}` }} />
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.map((m, idx) => (
          <div key={idx} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-start', gap: 6 }}>
            {m.role === 'ai' && (
              <div style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(184,212,0,0.1)', border: '1px solid rgba(184,212,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                <Bot className="w-3 h-3" style={{ color: LIME }} />
              </div>
            )}
            <div style={{
              maxWidth: '80%', padding: '8px 12px', borderRadius: m.role === 'user' ? '10px 10px 2px 10px' : '10px 10px 10px 2px',
              fontSize: '12px', lineHeight: '1.6', fontWeight: 500,
              background: m.role === 'user'
                ? `linear-gradient(135deg, ${LIME}, #8ba200)`
                : MSG_BG,
              color: m.role === 'user' ? '#111213' : '#c0c0c0',
              border: m.role === 'ai' ? `1px solid ${BORDER}` : 'none',
            }}>
              {m.content}
            </div>
            {m.role === 'user' && (
              <div style={{ width: 24, height: 24, borderRadius: 6, background: `rgba(184,212,0,0.15)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                <User className="w-3 h-3" style={{ color: LIME }} />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <div style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(184,212,0,0.1)', border: '1px solid rgba(184,212,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Bot className="w-3 h-3" style={{ color: LIME }} />
            </div>
            <div style={{ background: MSG_BG, border: `1px solid ${BORDER}`, borderRadius: '10px 10px 10px 2px', padding: '8px 12px', display: 'flex', gap: 6, alignItems: 'center', color: '#6b7280', fontSize: '12px' }}>
              <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: LIME }} /> Analyzing...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={send} style={{ padding: '10px 14px', borderTop: `1px solid ${BORDER}`, display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about revenue trends, top region..."
          className="input-dark"
          style={{ flex: 1 }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            width: 36, height: 36, borderRadius: 7, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
            background: loading ? '#2d2f36' : `linear-gradient(135deg, ${LIME}, #8ba200)`,
            color: loading ? '#6b7280' : '#111213',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            transition: 'all 0.2s',
          }}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}

