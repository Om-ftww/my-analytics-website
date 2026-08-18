import { useState, useMemo, useEffect } from 'react';
import type { UploadResponse } from '../App';
import { Database, FileText, Download, Sparkles, FilterX } from 'lucide-react';
import axios from 'axios';
import DynamicCharts from '../components/DynamicCharts';
import PowerBIToolbar, { THEME_PALETTES, type ColorThemeKey } from '../components/PowerBIToolbar';
import AnimatedKPIGrid from '../components/AnimatedKPIGrid';
import { AIChat, AIInsights } from '../components/AIChat';

const CARD_BG  = '#1a1b1e';
const BORDER   = '#2d2f36';
const LIME     = '#b8d400';

export default function Dashboard({ session }: { session: UploadResponse }) {
  const { filename, session_id } = session;

  const [currentProfile, setCurrentProfile] = useState<any>(session.profile);
  const [activeTheme, setActiveTheme] = useState<ColorThemeKey>('lime');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedDateRange, setSelectedDateRange] = useState('All Time');
  const [searchQuery, setSearchQuery] = useState('');

  const isDemo = session_id.includes('demo');

  // Sync profile from backend when filters change
  useEffect(() => {
    if (isDemo) return;
    let isMounted = true;
    async function fetchFilteredData() {
      try {
        const res = await axios.post('http://localhost:8000/api/filter', {
          session_id,
          category: selectedCategory,
          date_range: selectedDateRange,
          search_query: searchQuery,
        });
        if (isMounted && res.data.profile) {
          setCurrentProfile(res.data.profile);
        }
      } catch {
        // Fallback to session profile if error
      }
    }
    fetchFilteredData();
    return () => { isMounted = false; };
  }, [session_id, selectedCategory, selectedDateRange, searchQuery, isDemo]);

  const categoriesList = useMemo(() => {
    const set = new Set<string>();
    currentProfile.columns?.forEach((col: any) => {
      if (col.top_values) Object.keys(col.top_values).forEach((k) => set.add(k));
    });
    if (isDemo) {
      ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Enterprise Suite', 'DataLens Pro', 'Analytics Module'].forEach((c) => set.add(c));
    }
    return Array.from(set).slice(0, 15);
  }, [currentProfile, isDemo]);

  const filteredCharts = useMemo(() => {
    let list = currentProfile.charts || [];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((c: any) => c.title.toLowerCase().includes(q));
    }
    return list;
  }, [currentProfile.charts, searchQuery]);

  const handleResetFilters = () => {
    setSelectedCategory('ALL');
    setSelectedDateRange('All Time');
    setSearchQuery('');
  };

  const paletteColors = THEME_PALETTES[activeTheme].colors;

  return (
    <div style={{ maxWidth: 1600, margin: '0 auto' }}>

      {/* ─── Header ─── */}
      <div style={{
        background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 8,
        padding: '14px 20px', marginBottom: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 7,
            background: `linear-gradient(135deg, ${LIME}, #2d7d32)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 0 16px rgba(184,212,0,0.3)`,
            flexShrink: 0,
          }}>
            <Database className="w-5 h-5" style={{ color: '#111213' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '15px', fontWeight: 800, color: '#f0f0f0', fontFamily: 'Outfit, sans-serif', lineHeight: 1.2 }}>
              Power BI Analytics Workspace
            </h1>
            <p style={{ fontSize: '11px', color: '#6b7280', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
              <FileText className="w-3 h-3" style={{ color: LIME, flexShrink: 0 }} />
              <span>{filename}</span>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#b8d400', display: 'inline-block', boxShadow: '0 0 6px rgba(184,212,0,0.5)', animation: 'pulseLime 2s infinite' }} />
              <span style={{ color: LIME, fontWeight: 700 }}>{currentProfile.total_rows?.toLocaleString()} rows indexed</span>
              {isDemo && <span className="badge-lime ml-1">DEMO</span>}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => window.print()} className="btn-secondary" style={{ padding: '7px 14px', fontSize: '12px' }}>
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          <button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="btn-primary" style={{ padding: '7px 16px', fontSize: '12px' }}>
            <Sparkles className="w-3.5 h-3.5" />
            Ask AI
          </button>
        </div>
      </div>

      {/* ─── Toolbar / Slicers ─── */}
      <PowerBIToolbar
        activeTheme={activeTheme}
        onThemeChange={setActiveTheme}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        categoriesList={categoriesList}
        selectedDateRange={selectedDateRange}
        onDateRangeChange={setSelectedDateRange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onResetFilters={handleResetFilters}
        isDemoSession={isDemo}
      />

      {/* ─── KPI Scorecards ─── */}
      <AnimatedKPIGrid
        profile={currentProfile}
        kpiStats={currentProfile.kpi_stats}
        themeColors={paletteColors}
      />

      {/* ─── Active Filter Notice ─── */}
      {selectedCategory !== 'ALL' && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '7px 14px', marginBottom: 10, borderRadius: 6,
          background: 'rgba(184,212,0,0.08)', border: '1px solid rgba(184,212,0,0.2)',
          fontSize: '12px', fontWeight: 600, color: LIME,
        }}>
          <span>Cross-Filtering by: <strong>{selectedCategory}</strong></span>
          <button onClick={() => setSelectedCategory('ALL')}
            style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: LIME, cursor: 'pointer', fontWeight: 700, fontSize: '12px' }}>
            <FilterX className="w-3.5 h-3.5" /> Clear Filter
          </button>
        </div>
      )}

      {/* ─── Dynamic Power BI Charts ─── */}
      {filteredCharts.length > 0 && (
        <DynamicCharts
          charts={filteredCharts}
          activeTheme={activeTheme}
          onFilterByCategory={setSelectedCategory}
          selectedCategoryFilter={selectedCategory}
        />
      )}

      {/* ─── Dataset Schema Table ─── */}
      <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: '16px 20px', marginTop: 12 }}>
        <p className="section-header" style={{ marginBottom: 12 }}>
          Dataset Columns & Schema
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
            <thead>
              <tr>
                {['Column', 'Type', 'Missing', 'Unique', 'Summary'].map((h) => (
                  <th key={h} style={{ padding: '7px 10px', textAlign: 'left', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.06em', borderBottom: `1px solid ${BORDER}` }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentProfile.columns?.map((col: any, idx: number) => (
                <tr key={idx} style={{ borderBottom: `1px solid rgba(45,47,54,0.6)` }}
                  onMouseOver={(e) => (e.currentTarget.style.background = '#1e1f22')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: '8px 10px', color: '#f0f0f0', fontWeight: 600 }}>{col.name}</td>
                  <td style={{ padding: '8px 10px' }}>
                    <span style={{ padding: '2px 8px', background: 'rgba(184,212,0,0.08)', border: '1px solid rgba(184,212,0,0.15)', borderRadius: 4, color: LIME, fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', fontWeight: 600 }}>
                      {col.general_type}
                    </span>
                  </td>
                  <td style={{ padding: '8px 10px', color: col.missing > 0 ? '#f87171' : '#22c55e', fontWeight: 700 }}>
                    {col.missing > 0 ? col.missing : '—'}
                  </td>
                  <td style={{ padding: '8px 10px', color: '#9ca3af' }}>{col.unique?.toLocaleString()}</td>
                  <td style={{ padding: '8px 10px', color: '#6b7280', fontFamily: 'JetBrains Mono, monospace', fontSize: '10px' }}>
                    {col.general_type === 'numeric' && col.mean !== undefined ? `avg: ${col.mean.toFixed(1)}` : ''}
                    {col.general_type === 'categorical' && col.top_values ? `top: ${Object.keys(col.top_values)[0] || ''}` : ''}
                    {col.general_type === 'date' && col.min ? `from: ${String(col.min).slice(0, 10)}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── AI Section ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mt-3">
        <div className="lg:col-span-2">
          <AIInsights
            sessionId={session_id}
            selectedCategory={selectedCategory}
            selectedDateRange={selectedDateRange}
            searchQuery={searchQuery}
          />
        </div>
        <div className="lg:col-span-1">
          <AIChat
            sessionId={session_id}
            selectedCategory={selectedCategory}
            selectedDateRange={selectedDateRange}
            searchQuery={searchQuery}
          />
        </div>
      </div>

    </div>
  );
}

