import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface KPIItem {
  col: string;
  total: number;
  mean: number;
  max: number;
  delta_pct: number;
  sparkline: number[];
}

interface KPIGridProps {
  profile: any;
  kpiStats?: KPIItem[];
  themeColors: string[];
}

const CARD_BG    = '#1a1b1e';
const BORDER_CLR = '#2d2f36';
const LIME       = '#b8d400';

export default function AnimatedKPIGrid({ profile, kpiStats, themeColors }: KPIGridProps) {
  const statsList: KPIItem[] = kpiStats && kpiStats.length > 0 ? kpiStats : [
    {
      col: 'Total Rows',
      total: profile.total_rows || 0,
      mean: 100,
      max: profile.total_rows || 0,
      delta_pct: 12.4,
      sparkline: [20, 35, 45, 60, 75, 90, 100]
    },
    {
      col: 'Quality Score',
      total: profile.quality_score || 95,
      mean: profile.quality_score || 95,
      max: 100,
      delta_pct: 3.2,
      sparkline: [85, 88, 90, 92, 95, 96, profile.quality_score || 98]
    },
    {
      col: 'Active Columns',
      total: profile.total_columns || 0,
      mean: 1,
      max: profile.total_columns || 0,
      delta_pct: 0,
      sparkline: [5, 5, 8, 8, 10, 12, profile.total_columns || 12]
    },
    {
      col: 'Duplicates',
      total: profile.duplicates || 0,
      mean: 0,
      max: 10,
      delta_pct: -5.1,
      sparkline: [5, 4, 3, 2, 1, 0, profile.duplicates || 0]
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
      {statsList.map((item, index) => {
        const color = themeColors[index % themeColors.length] || LIME;
        const sparkData = item.sparkline.map((val, idx) => ({ idx, val }));
        const isPositive = item.delta_pct >= 0;

        return (
          <motion.div
            key={item.col + index}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.08 }}
            className="glow-card"
            style={{
              background: CARD_BG,
              border: `1px solid ${BORDER_CLR}`,
              borderRadius: 8,
              padding: '14px 16px 10px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Accent top line */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 2,
              background: `linear-gradient(90deg, ${color}, transparent)`,
            }} />

            {/* Card Top Row */}
            <div className="flex items-start justify-between mb-2">
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {item.col}
              </span>
              {item.delta_pct !== undefined && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 2,
                  padding: '2px 7px', borderRadius: 12, fontSize: '10px', fontWeight: 700,
                  background: isPositive ? 'rgba(184,212,0,0.12)' : 'rgba(239,68,68,0.1)',
                  color: isPositive ? LIME : '#f87171',
                  border: `1px solid ${isPositive ? 'rgba(184,212,0,0.25)' : 'rgba(239,68,68,0.2)'}`,
                }}>
                  {isPositive ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                  {isPositive ? `+${item.delta_pct}%` : `${item.delta_pct}%`}
                </div>
              )}
            </div>

            {/* Metric Value */}
            <div style={{ marginBottom: 10 }}>
              <span style={{
                fontSize: '28px', fontWeight: 800, lineHeight: 1,
                color: '#f0f0f0', fontFamily: 'Outfit, Inter, sans-serif',
              }}>
                {formatMetricValue(item.total, item.col)}
              </span>
            </div>

            {/* Sparkline */}
            <div style={{ height: 38, margin: '0 -4px -4px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData}>
                  <defs>
                    <linearGradient id={`sg_${index}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="val"
                    stroke={color}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill={`url(#sg_${index})`}
                    isAnimationActive
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

          </motion.div>
        );
      })}
    </div>
  );
}

function formatMetricValue(val: number, colName: string): string {
  if (val === undefined || val === null) return '0';
  const name = colName.toLowerCase();
  if (name.includes('revenue') || name.includes('sales') || name.includes('profit') || name.includes('cost')) {
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}k`;
    return `$${val.toLocaleString()}`;
  }
  if (name.includes('score') || name.includes('quality') || name.includes('ratio')) return `${val.toFixed(1)}%`;
  return val >= 1_000 ? val.toLocaleString() : String(val);
}
