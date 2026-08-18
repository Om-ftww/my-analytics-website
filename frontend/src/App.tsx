import { useState } from 'react';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart2, Upload } from 'lucide-react';
import { getDemoSalesSession } from './utils/demoData';

export interface UploadResponse {
  session_id: string;
  filename: string;
  profile: any;
}

function App() {
  const [session, setSession] = useState<UploadResponse | null>(null);

  const handleLaunchDemo = () => {
    setSession(getDemoSalesSession());
  };

  return (
    <div className="min-h-screen" style={{ background: '#111213', color: '#f0f0f0' }}>

      {/* ─── Top Navbar ─── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 lg:px-8"
        style={{
          height: '52px',
          background: 'rgba(17, 18, 19, 0.97)',
          borderBottom: '1px solid #2d2f36',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Brand */}
        <div
          className="flex items-center gap-2.5 cursor-pointer select-none"
          onClick={() => setSession(null)}
        >
          <div
            className="flex items-center justify-center rounded"
            style={{
              width: 30, height: 30,
              background: 'linear-gradient(135deg, #b8d400, #2d7d32)',
              boxShadow: '0 0 12px rgba(184,212,0,0.35)',
            }}
          >
            <BarChart2 className="w-4 h-4" style={{ color: '#111213' }} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-black text-sm tracking-tight" style={{ color: '#f0f0f0' }}>
              DataLens <span style={{ color: '#b8d400' }}>AI</span>
            </span>
            <span className="font-bold" style={{ fontSize: '9px', color: '#b8d400', letterSpacing: '0.12em' }}>
              POWER BI EDITION
            </span>
          </div>
        </div>

        {/* Nav Actions */}
        <div className="flex items-center gap-2">
          {!session && (
            <button
              onClick={handleLaunchDemo}
              className="btn-primary text-xs"
              style={{ padding: '6px 16px', fontSize: '12px' }}
            >
              ▶ Load Demo
            </button>
          )}

          {session && (
            <button
              onClick={() => setSession(null)}
              className="btn-secondary"
              style={{ padding: '6px 14px', fontSize: '12px' }}
            >
              <Upload className="w-3.5 h-3.5" />
              Upload New File
            </button>
          )}
        </div>
      </nav>

      {/* ─── Main Content ─── */}
      <main style={{ paddingTop: '52px', minHeight: '100vh' }}>
        <AnimatePresence mode="wait">
          {!session ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <LandingPage onUploadComplete={setSession} />
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              style={{ padding: '20px 20px 60px' }}
            >
              <Dashboard session={session} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
