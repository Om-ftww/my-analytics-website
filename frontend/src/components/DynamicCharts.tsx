import { useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ScatterChart, Scatter, ZAxis, ComposedChart
} from 'recharts';
import { Maximize2, X, BarChart2, PieChart as PieIcon, LineChart as LineIcon, Activity, Download } from 'lucide-react';
import { THEME_PALETTES, type ColorThemeKey } from './PowerBIToolbar';

const CARD_BG   = '#1a1b1e';
const BORDER    = '#2d2f36';
const AXIS_CLR  = '#6b7280';
const GRID_CLR  = 'rgba(255,255,255,0.05)';
const LIME      = '#b8d400';

interface DynamicChartsProps {
  charts: any[];
  activeTheme?: ColorThemeKey;
  onFilterByCategory?: (category: string) => void;
  selectedCategoryFilter?: string;
}

export default function DynamicCharts({
  charts,
  activeTheme = 'lime',
  onFilterByCategory,
  selectedCategoryFilter = 'ALL'
}: DynamicChartsProps) {
  const colors = THEME_PALETTES[activeTheme]?.colors || THEME_PALETTES.lime.colors;
  const [overrideTypes, setOverrideTypes] = useState<Record<string, string>>({});
  const [focusedChart, setFocusedChart] = useState<any | null>(null);

  if (!charts || charts.length === 0) {
    return (
      <div style={{
        background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 8,
        padding: '48px', textAlign: 'center', color: '#6b7280',
      }}>
        <p style={{ fontSize: '14px', fontWeight: 600, marginBottom: 6, color: '#9ca3af' }}>No Visualizations</p>
        <p style={{ fontSize: '12px' }}>Upload a dataset with categorical, numeric & date columns to generate charts.</p>
      </div>
    );
  }

  const handleTypeSwitch = (chartId: string, newType: string) => {
    setOverrideTypes((prev) => ({ ...prev, [chartId]: newType }));
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {charts.map((chartItem, index) => {
          const chartId = chartItem.id || `chart_${index}`;
          const currentType = overrideTypes[chartId] || chartItem.type || 'bar';
          return (
            <VisualCard
              key={chartId}
              chart={{ ...chartItem, type: currentType }}
              colors={colors}
              onTypeChange={(t) => handleTypeSwitch(chartId, t)}
              onFocus={() => setFocusedChart({ ...chartItem, type: currentType })}
              onSliceClick={onFilterByCategory}
              selectedCategoryFilter={selectedCategoryFilter}
            />
          );
        })}
      </div>

      {/* Focus Mode Modal */}
      {focusedChart && (
        <FocusModeModal
          chart={focusedChart}
          colors={colors}
          onClose={() => setFocusedChart(null)}
          onTypeChange={(t) => {
            handleTypeSwitch(focusedChart.id, t);
            setFocusedChart({ ...focusedChart, type: t });
          }}
        />
      )}
    </>
  );
}

/* ── Visual Card ── */
function VisualCard({ chart, colors, onTypeChange, onFocus, onSliceClick, selectedCategoryFilter }: any) {
  const [showSwitcher, setShowSwitcher] = useState(false);

  return (
    <div
      className="glow-card"
      style={{
        background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 8,
        padding: '14px 16px 12px', height: 340, display: 'flex', flexDirection: 'column',
        position: 'relative',
      }}
    >
      {/* Lime top accent micro-line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, ${colors[0] || LIME} 0%, ${colors[1] || '#2d7d32'} 50%, transparent 100%)`,
        borderRadius: '8px 8px 0 0',
      }} />

      {/* Card Header */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="section-header" style={{ marginBottom: 0, paddingBottom: 0, borderBottom: 'none', fontSize: '11px', maxWidth: '70%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {chart.title}
        </h3>

        <div className="flex items-center gap-1">
          {/* Type Switcher */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowSwitcher(!showSwitcher)}
              title="Switch visual type"
              style={{ padding: '4px 6px', borderRadius: 5, background: 'transparent', border: 'none', cursor: 'pointer', color: AXIS_CLR, transition: 'color 0.15s' }}
              onMouseOver={(e) => (e.currentTarget.style.color = LIME)}
              onMouseOut={(e) => (e.currentTarget.style.color = AXIS_CLR)}
            >
              {getChartTypeIcon(chart.type)}
            </button>
            {showSwitcher && (
              <div style={{
                position: 'absolute', right: 0, top: '100%', marginTop: 4,
                background: '#222327', border: `1px solid ${BORDER}`, borderRadius: 8,
                padding: '6px', zIndex: 50, width: 148, boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
              }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: '#6b7280', padding: '2px 6px 6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Change Visual
                </div>
                {['column', 'bar', 'area', 'line', 'pie', 'doughnut', 'radar', 'combo'].map((t) => (
                  <button
                    key={t}
                    onClick={() => { onTypeChange(t); setShowSwitcher(false); }}
                    style={{
                      width: '100%', textAlign: 'left', padding: '5px 8px', borderRadius: 5,
                      fontSize: '11px', fontWeight: 600, border: 'none', cursor: 'pointer',
                      background: chart.type === t ? LIME : 'transparent',
                      color: chart.type === t ? '#111213' : '#c0c0c0',
                      transition: 'all 0.15s',
                      textTransform: 'capitalize',
                    }}
                    onMouseOver={(e) => { if (chart.type !== t) { e.currentTarget.style.background = 'rgba(184,212,0,0.1)'; e.currentTarget.style.color = LIME; } }}
                    onMouseOut={(e) => { if (chart.type !== t) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#c0c0c0'; } }}
                  >
                    {t} Chart
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Focus */}
          <button
            onClick={onFocus}
            title="Full screen focus mode"
            style={{ padding: '4px 6px', borderRadius: 5, background: 'transparent', border: 'none', cursor: 'pointer', color: AXIS_CLR, transition: 'color 0.15s' }}
            onMouseOver={(e) => (e.currentTarget.style.color = LIME)}
            onMouseOut={(e) => (e.currentTarget.style.color = AXIS_CLR)}
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Top Category / Color Legend Section */}
      {renderTopCategorySection(chart, colors)}

      {/* Chart Canvas */}
      <div style={{ flex: 1, width: '100%', minHeight: 0 }}>
        {renderChartCore(chart, colors, onSliceClick, selectedCategoryFilter)}
      </div>
    </div>
  );
}

/* ── Top Category & Data Map Legend Pills ── */
function renderTopCategorySection(chart: any, colors: string[]) {
  const { type, data, xAxis, yAxis } = chart;
  const items: Array<{ label: string; color: string }> = [];

  const formatName = (str: string) => {
    if (!str) return '';
    return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // Multiple metrics (e.g. Line, Area, Multi-bar, Combo)
  if (Array.isArray(yAxis) && yAxis.length > 1) {
    yAxis.forEach((metricName: string, i: number) => {
      items.push({
        label: formatName(metricName),
        color: colors[i % colors.length],
      });
    });
  }
  // Single metric / categorical distribution (e.g. Pie, Doughnut, Bar, Scatter)
  else if (data && data.length > 0) {
    if (type === 'pie' || type === 'doughnut' || type === 'scatter') {
      const topEntries = data.slice(0, 5);
      topEntries.forEach((entry: any, i: number) => {
        const catName = entry[xAxis] !== undefined ? String(entry[xAxis]) : (entry.name || `Category ${i+1}`);
        items.push({
          label: catName,
          color: colors[i % colors.length],
        });
      });
    } else if (type === 'gauge') {
      data.forEach((entry: any, i: number) => {
        items.push({
          label: entry.name || `Segment ${i+1}`,
          color: entry.fill || colors[i % colors.length],
        });
      });
    } else if (Array.isArray(yAxis) && yAxis[0]) {
      items.push({
        label: formatName(yAxis[0]),
        color: colors[0],
      });
      // Show top category segment color previews if available
      if (data.length > 1 && data[0][xAxis] !== undefined) {
        items.push({
          label: `${formatName(xAxis)}: ${data[0][xAxis]}`,
          color: colors[0],
        });
        if (data[1]) {
          items.push({
            label: `${formatName(xAxis)}: ${data[1][xAxis]}`,
            color: colors[1 % colors.length],
          });
        }
      }
    }
  }

  if (items.length === 0) return null;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
      marginBottom: 8, padding: '2px 0', overflowX: 'auto',
      scrollbarWidth: 'none', maxHeight: 32, flexShrink: 0
    }}>
      <span style={{
        color: '#6b7280', fontWeight: 700, fontSize: '9px',
        textTransform: 'uppercase', letterSpacing: '0.06em', flexShrink: 0
      }}>
        Data Map:
      </span>
      {items.map((item, idx) => (
        <div key={idx} style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '2px 8px', borderRadius: 12,
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: '10px', fontWeight: 600, color: '#e5e7eb',
          whiteSpace: 'nowrap', flexShrink: 0
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: item.color, display: 'inline-block',
            boxShadow: `0 0 6px ${item.color}80`
          }} />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Core Chart Renderer ── */
function renderChartCore(chart: any, colors: string[], onSliceClick?: any, selectedCategoryFilter = 'ALL') {
  const { type, data, xAxis, yAxis, barAxis, lineAxis } = chart;
  if (!data || data.length === 0) return null;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{
        background: '#222327', border: `1px solid ${BORDER}`, borderRadius: 6,
        padding: '8px 12px', fontSize: '11px', boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      }}>
        <p style={{ color: LIME, fontWeight: 700, marginBottom: 4, fontSize: '10px' }}>{label || payload[0]?.name}</p>
        {payload.map((e: any, i: number) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: e.color || e.fill, display: 'inline-block' }} />
            <span style={{ color: '#9ca3af' }}>{e.name || e.dataKey}:</span>
            <span style={{ color: '#f0f0f0', fontWeight: 700 }}>
              {typeof e.value === 'number' ? e.value.toLocaleString() : e.value}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const getCellFill = (entry: any, index: number) => {
    if (selectedCategoryFilter && selectedCategoryFilter !== 'ALL' && entry[xAxis] !== selectedCategoryFilter) {
      return '#2d2f36';
    }
    return colors[index % colors.length];
  };

  const axisProps = { tick: { fill: AXIS_CLR, fontSize: 10 } };
  const gridProps = { strokeDasharray: '3 3', stroke: GRID_CLR };

  if (type === 'column') return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 4, left: -15, bottom: 18 }}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={xAxis} {...axisProps} angle={-25} textAnchor="end" />
        <YAxis {...axisProps} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        {yAxis.map((y: string, i: number) => (
          <Bar key={y} dataKey={y} fill={colors[i % colors.length]} radius={[4, 4, 0, 0]} onClick={(e: any) => onSliceClick?.(e[xAxis])}>
            {data.map((entry: any, idx: number) => <Cell key={idx} fill={getCellFill(entry, idx)} />)}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );

  if (type === 'bar') return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 10, left: 30, bottom: 4 }}>
        <CartesianGrid {...gridProps} />
        <XAxis type="number" {...axisProps} />
        <YAxis dataKey={xAxis} type="category" {...axisProps} width={70} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        {yAxis.map((y: string, i: number) => (
          <Bar key={y} dataKey={y} fill={colors[i % colors.length]} radius={[0, 4, 4, 0]}>
            {data.map((entry: any, idx: number) => <Cell key={idx} fill={getCellFill(entry, idx)} />)}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );

  if (type === 'line') return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 4, right: 4, left: -15, bottom: 18 }}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={xAxis} {...axisProps} angle={-25} textAnchor="end" />
        <YAxis {...axisProps} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 10, color: '#9ca3af' }} />
        {yAxis.map((y: string, i: number) => (
          <Line key={y} type="monotone" dataKey={y} stroke={colors[i % colors.length]} strokeWidth={2.5}
            dot={{ r: 3, fill: colors[i % colors.length], stroke: '#111213', strokeWidth: 1 }}
            activeDot={{ r: 6 }} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );

  if (type === 'area') return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -15, bottom: 18 }}>
        <defs>
          {yAxis.map((y: string, i: number) => (
            <linearGradient key={y} id={`ag_${y}_${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors[i % colors.length]} stopOpacity={0.4} />
              <stop offset="95%" stopColor={colors[i % colors.length]} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={xAxis} {...axisProps} angle={-25} textAnchor="end" />
        <YAxis {...axisProps} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 10, color: '#9ca3af' }} />
        {yAxis.map((y: string, i: number) => (
          <Area key={y} type="monotone" dataKey={y} stroke={colors[i % colors.length]} strokeWidth={2.5}
            fillOpacity={1} fill={`url(#ag_${y}_${i})`} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );

  if (type === 'doughnut') return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 10, color: '#9ca3af' }} />
        <Pie data={data} cx="50%" cy="50%" innerRadius="45%" outerRadius="65%"
          paddingAngle={3} dataKey={yAxis[0]} nameKey={xAxis}
          onClick={(e: any) => onSliceClick?.(e[xAxis])}
        >
          {data.map((entry: any, idx: number) => <Cell key={idx} fill={getCellFill(entry, idx)} />)}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );

  if (type === 'pie') return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Tooltip content={<CustomTooltip />} />
        <Pie data={data} cx="50%" cy="50%" outerRadius="62%"
          dataKey={yAxis[0]} nameKey={xAxis}
          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
          labelLine={false}
          onClick={(e: any) => onSliceClick?.(e[xAxis])}
        >
          {data.map((entry: any, idx: number) => <Cell key={idx} fill={getCellFill(entry, idx)} />)}
        </Pie>
        <Legend wrapperStyle={{ fontSize: 10, color: '#9ca3af' }} />
      </PieChart>
    </ResponsiveContainer>
  );

  if (type === 'radar') return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart cx="50%" cy="50%" outerRadius="62%" data={data}>
        <PolarGrid stroke={BORDER} />
        <PolarAngleAxis dataKey={xAxis} tick={{ fill: AXIS_CLR, fontSize: 10 }} />
        <PolarRadiusAxis angle={30} tick={{ fill: AXIS_CLR, fontSize: 9 }} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 10, color: '#9ca3af' }} />
        {yAxis.map((y: string, i: number) => (
          <Radar key={y} name={y} dataKey={y} stroke={colors[i % colors.length]}
            fill={colors[i % colors.length]} fillOpacity={0.3} />
        ))}
      </RadarChart>
    </ResponsiveContainer>
  );

  if (type === 'scatter') return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 4, right: 4, left: -15, bottom: 18 }}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={xAxis} type="number" {...axisProps} />
        <YAxis dataKey={yAxis[0]} type="number" {...axisProps} />
        <ZAxis dataKey="size" range={[40, 300]} />
        <Tooltip content={<CustomTooltip />} />
        <Scatter data={data} fill={colors[0]}>
          {data.map((_: any, idx: number) => <Cell key={idx} fill={colors[idx % colors.length]} />)}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );

  if (type === 'combo') return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 4, right: 10, left: -15, bottom: 18 }}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={xAxis} {...axisProps} angle={-25} textAnchor="end" />
        <YAxis yAxisId="left" {...axisProps} />
        <YAxis yAxisId="right" orientation="right" {...axisProps} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 10, color: '#9ca3af' }} />
        <Bar yAxisId="left" dataKey={barAxis || yAxis[0]} fill={colors[0]} radius={[4, 4, 0, 0]} />
        <Line yAxisId="right" type="monotone" dataKey={lineAxis || yAxis[1] || yAxis[0]}
          stroke={colors[1] || LIME} strokeWidth={2.5} dot={{ r: 3 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );

  if (type === 'gauge') return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} cx="50%" cy="75%" startAngle={180} endAngle={0}
          innerRadius="55%" outerRadius="75%" paddingAngle={2} dataKey={yAxis[0]}>
          {data.map((entry: any, idx: number) => (
            <Cell key={idx} fill={entry.fill || colors[idx % colors.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  );

  // Default fallback
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={xAxis} {...axisProps} />
        <YAxis {...axisProps} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey={yAxis[0]} fill={colors[0]} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}


/* ── Focus Mode Modal ── */
function FocusModeModal({ chart, colors, onClose, onTypeChange }: any) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 999,
      background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{
        background: '#1a1b1e', border: '1px solid #2d2f36', borderRadius: 10,
        width: '100%', maxWidth: 1000, height: '82vh', display: 'flex', flexDirection: 'column',
        overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.8)',
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '14px 20px', borderBottom: '1px solid #2d2f36',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: '#111213',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Activity className="w-4 h-4" style={{ color: LIME }} />
            <div>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#f0f0f0' }}>{chart.title}</p>
              <p style={{ fontSize: '10px', color: '#6b7280', marginTop: 1 }}>Focus Mode · Full Screen Visual</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {/* Type switcher row */}
            <div style={{ display: 'flex', gap: 2, background: 'rgba(255,255,255,0.04)', border: '1px solid #2d2f36', borderRadius: 6, padding: 3 }}>
              {['column', 'bar', 'area', 'line', 'pie', 'doughnut', 'radar', 'combo'].map((t) => (
                <button key={t} onClick={() => onTypeChange(t)} style={{
                  padding: '4px 9px', borderRadius: 4, fontSize: '10px', fontWeight: 700,
                  background: chart.type === t ? LIME : 'transparent',
                  color: chart.type === t ? '#111213' : '#9ca3af',
                  border: 'none', cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.15s',
                }}>
                  {t}
                </button>
              ))}
            </div>

            <button onClick={() => window.print()} style={{ padding: '6px 10px', borderRadius: 6, background: 'rgba(255,255,255,0.05)', border: '1px solid #2d2f36', color: '#9ca3af', cursor: 'pointer' }}>
              <Download className="w-4 h-4" />
            </button>

            <button onClick={onClose} style={{ padding: '6px 10px', borderRadius: 6, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', cursor: 'pointer' }}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Top Category / Color Legend Section */}
        <div style={{ padding: '10px 20px 0', background: '#141517' }}>
          {renderTopCategorySection(chart, colors)}
        </div>

        {/* Chart */}
        <div style={{ flex: 1, padding: '16px 20px 20px', minHeight: 0 }}>
          {renderChartCore(chart, colors)}
        </div>
      </div>
    </div>
  );
}


function getChartTypeIcon(type: string) {
  if (type === 'pie' || type === 'doughnut' || type === 'gauge') return <PieIcon className="w-3.5 h-3.5" />;
  if (type === 'line' || type === 'area') return <LineIcon className="w-3.5 h-3.5" />;
  return <BarChart2 className="w-3.5 h-3.5" />;
}
