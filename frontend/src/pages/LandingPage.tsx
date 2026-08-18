import { UploadZone } from '../components/UploadZone';
import { Play, BarChart2, PieChart, Layers, Zap, Activity } from 'lucide-react';
import type { UploadResponse } from '../App';
import { getDemoSalesSession } from '../utils/demoData';

interface Props {
  onUploadComplete: (res: UploadResponse) => void;
}

export default function LandingPage({ onUploadComplete }: Props) {
  const handleLaunchDemo = () => {
    onUploadComplete(getDemoSalesSession());
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 52px)', background: '#111213' }}>

      {/* ─── Hero ─── */}
      <section className="flex flex-col items-center justify-center px-6 text-center" style={{ paddingTop: '80px', paddingBottom: '60px', position: 'relative', overflow: 'hidden' }}>

        {/* Background glow orb */}
        <div style={{
          position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 700, height: 400,
          background: 'radial-gradient(ellipse, rgba(184,212,0,0.07) 0%, transparent 70%)',
          pointerEvents: 'none', zIndex: 0,
        }} />

        {/* Badge */}
        <div className="badge-lime mb-6" style={{ position: 'relative', zIndex: 1 }}>
          <Activity className="w-3 h-3" />
          Power BI Analytics Engine · Interactive Dashboard
        </div>

        {/* Title */}
        <h1
          className="font-black mb-5 leading-tight"
          style={{
            fontSize: 'clamp(32px, 5vw, 62px)',
            color: '#f0f0f0',
            maxWidth: 800,
            position: 'relative', zIndex: 1,
          }}
        >
          Transform Raw Data into{' '}
          <span style={{ color: '#b8d400', textShadow: '0 0 30px rgba(184,212,0,0.4)' }}>
            Live Dashboards
          </span>
        </h1>

        <p style={{
          fontSize: '16px', color: '#9ca3af', maxWidth: 620, lineHeight: '1.7',
          marginBottom: '40px', position: 'relative', zIndex: 1,
        }}>
          Upload a CSV or Excel file and instantly generate a Power BI-style executive dashboard with{' '}
          <span style={{ color: '#c0c0c0' }}>Pie, Donut, Column, Line, Radar & Scatter charts</span> — plus live interactive slicers.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12" style={{ position: 'relative', zIndex: 1 }}>
          <button onClick={handleLaunchDemo} className="btn-primary" style={{ fontSize: '14px', padding: '11px 28px' }}>
            <Play className="w-4 h-4" style={{ fill: '#111213' }} />
            Launch Interactive Demo
          </button>
          <a href="#upload" className="btn-secondary" style={{ fontSize: '14px', padding: '11px 24px' }}>
            Upload Your Dataset
          </a>
        </div>

        {/* Upload Zone */}
        <div
          id="upload"
          style={{
            width: '100%', maxWidth: 640,
            background: '#1a1b1e',
            border: '1px solid #2d2f36',
            borderRadius: '10px',
            padding: '32px',
            position: 'relative', zIndex: 1,
            boxShadow: '0 4px 40px rgba(0,0,0,0.5)',
          }}
        >
          <UploadZone onUploadSuccess={onUploadComplete} />
        </div>
      </section>

      {/* ─── Features Grid ─── */}
      <section style={{
        padding: '60px 24px',
        background: '#151617',
        borderTop: '1px solid #2d2f36',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <p className="section-header" style={{ justifyContent: 'center', borderBottom: 'none', marginBottom: '40px' }}>
            Platform Features
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((feat) => (
              <FeatureCard key={feat.title} {...feat} />
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}

const FEATURES = [
  {
    icon: <PieChart className="w-6 h-6" style={{ color: '#b8d400' }} />,
    title: 'Multi-Chart Visual Suite',
    desc: 'Pie, Donut, Column, Bar, Line, Area, Radar, Scatter & Combo charts generated automatically for your data.',
  },
  {
    icon: <Layers className="w-6 h-6" style={{ color: '#b8d400' }} />,
    title: 'Power BI Slicers',
    desc: 'Cross-filtering dropdown slicers, date range quick filters, and real-time category search bars.',
  },
  {
    icon: <Zap className="w-6 h-6" style={{ color: '#b8d400' }} />,
    title: 'Theme Palettes',
    desc: 'Switch between Neon Lime, Cyber Blue, Sunset Vivid, Gold, and Synthwave chart palettes.',
  },
  {
    icon: <BarChart2 className="w-6 h-6" style={{ color: '#b8d400' }} />,
    title: 'AI Co-Pilot',
    desc: 'Automated executive summaries and natural language dataset Q&A assistant built-in.',
  },
];

function FeatureCard({ icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div
      className="glow-card"
      style={{
        background: '#1a1b1e',
        border: '1px solid #2d2f36',
        borderRadius: '8px',
        padding: '24px 20px',
      }}
    >
      <div
        style={{
          width: 42, height: 42, borderRadius: 8,
          background: 'rgba(184,212,0,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 14,
          border: '1px solid rgba(184,212,0,0.2)',
        }}
      >
        {icon}
      </div>
      <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#f0f0f0', marginBottom: 8 }}>
        {title}
      </h3>
      <p style={{ fontSize: '12px', color: '#9ca3af', lineHeight: '1.6' }}>{desc}</p>
    </div>
  );
}
