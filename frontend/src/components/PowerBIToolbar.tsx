import { Filter, RotateCcw, Search, Sparkles, Calendar, Layers, Palette } from 'lucide-react';

export type ColorThemeKey = 'lime' | 'neon' | 'emerald' | 'gold' | 'synthwave';

export const THEME_PALETTES: Record<ColorThemeKey, { name: string; colors: string[] }> = {
  lime: {
    name: '🟢 Lime Dark',
    colors: ['#b8d400', '#2d7d32', '#80c342', '#006064', '#4caf50', '#c6e400', '#558b2f']
  },
  neon: {
    name: '⚡ Neon Cyber',
    colors: ['#00f2fe', '#4facfe', '#7f00ff', '#ff007f', '#00ffcc', '#ffb800', '#ff3366']
  },
  emerald: {
    name: '💎 Emerald',
    colors: ['#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#14b8a6']
  },
  gold: {
    name: '👑 Power BI Gold',
    colors: ['#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#10b981', '#3b82f6', '#ec4899']
  },
  synthwave: {
    name: '🌃 Synthwave',
    colors: ['#f472b6', '#a78bfa', '#38bdf8', '#fbbf24', '#34d399', '#fb7185', '#c084fc']
  }
};

interface ToolbarProps {
  activeTheme: ColorThemeKey;
  onThemeChange: (theme: ColorThemeKey) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  categoriesList: string[];
  selectedDateRange: string;
  onDateRangeChange: (range: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onResetFilters: () => void;
  isDemoSession?: boolean;
}

export default function PowerBIToolbar({
  activeTheme,
  onThemeChange,
  selectedCategory,
  onCategoryChange,
  categoriesList,
  selectedDateRange,
  onDateRangeChange,
  searchQuery,
  onSearchChange,
  onResetFilters,
  isDemoSession = false
}: ToolbarProps) {
  const dateRanges = ['All Time', '2024', '2023', 'Q1', 'Q2', 'Q3', 'Q4'];
  const hasActiveFilters = selectedCategory !== 'ALL' || selectedDateRange !== 'All Time' || searchQuery.trim() !== '';

  const toolbarStyle = {
    background: '#1a1b1e',
    border: '1px solid #2d2f36',
    borderRadius: '8px',
    padding: '10px 16px',
    marginBottom: '16px',
  };

  const pillBase = {
    padding: '4px 11px',
    borderRadius: '5px',
    fontSize: '11px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    border: 'none',
  };

  const pillActive = { ...pillBase, background: '#b8d400', color: '#111213', boxShadow: '0 0 10px rgba(184,212,0,0.4)' };
  const pillInactive = { ...pillBase, background: 'rgba(255,255,255,0.04)', color: '#9ca3af' };

  return (
    <div className="powerbi-toolbar" style={toolbarStyle}>
      <div className="flex flex-col xl:flex-row xl:items-center gap-3">

        {/* ── Left: Brand + badges ── */}
        <div className="flex items-center gap-2 shrink-0">
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', background: 'rgba(184,212,0,0.1)',
            border: '1px solid rgba(184,212,0,0.25)', borderRadius: 6,
          }}>
            <Layers className="w-4 h-4" style={{ color: '#b8d400' }} />
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#b8d400' }}>Slicers</span>
          </div>

          {isDemoSession && (
            <span className="badge-lime" style={{ animation: 'pulseLime 2s infinite' }}>
              <Sparkles className="w-3 h-3" /> Demo Mode
            </span>
          )}

          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              style={{
                ...pillBase,
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.25)',
                color: '#f87171',
                display: 'flex', alignItems: 'center', gap: 4,
              }}
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        {/* ── Center: Slicers ── */}
        <div className="flex flex-wrap items-center gap-2 flex-1">

          {/* Category Dropdown */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.04)', border: '1px solid #2d2f36',
            borderRadius: 6, padding: '5px 10px',
          }}>
            <Filter className="w-3.5 h-3.5 shrink-0" style={{ color: '#b8d400' }} />
            <select
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              style={{
                background: 'transparent', fontSize: '11px', fontWeight: 600,
                color: '#d0d0d0', outline: 'none', cursor: 'pointer', border: 'none',
              }}
            >
              <option value="ALL" style={{ background: '#1a1b1e' }}>All Categories</option>
              {categoriesList.map((cat) => (
                <option key={cat} value={cat} style={{ background: '#1a1b1e' }}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Date Range Pills */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 2,
            background: 'rgba(255,255,255,0.03)', border: '1px solid #2d2f36',
            borderRadius: 6, padding: '3px',
          }}>
            <Calendar className="w-3.5 h-3.5 ml-2 shrink-0" style={{ color: '#b8d400' }} />
            {dateRanges.map((range) => (
              <button
                key={range}
                onClick={() => onDateRangeChange(range)}
                style={selectedDateRange === range ? pillActive : pillInactive}
              >
                {range}
              </button>
            ))}
          </div>

          {/* Search */}
          <div style={{ position: 'relative', minWidth: 160, flex: 1 }}>
            <Search className="w-3.5 h-3.5" style={{
              position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)',
              color: '#6b7280', pointerEvents: 'none',
            }} />
            <input
              type="text"
              placeholder="Search charts..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="input-dark"
              style={{ width: '100%', paddingLeft: 28 }}
            />
          </div>
        </div>

        {/* ── Right: Theme Palette Selector ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0,
          background: 'rgba(255,255,255,0.03)', border: '1px solid #2d2f36',
          borderRadius: 6, padding: '3px 6px',
        }}>
          <Palette className="w-3.5 h-3.5 ml-1 shrink-0" style={{ color: '#b8d400' }} />
          {(Object.keys(THEME_PALETTES) as ColorThemeKey[]).map((key) => {
            const item = THEME_PALETTES[key];
            const isActive = activeTheme === key;
            const label = item.name.split(' ').slice(1).join(' ');
            return (
              <button
                key={key}
                onClick={() => onThemeChange(key)}
                title={item.name}
                style={isActive
                  ? { ...pillActive, display: 'flex', alignItems: 'center', gap: 4 }
                  : { ...pillInactive, display: 'flex', alignItems: 'center', gap: 4 }
                }
              >
                <span style={{
                  width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                  background: item.colors[0],
                  boxShadow: isActive ? `0 0 6px ${item.colors[0]}80` : 'none',
                }} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
}
