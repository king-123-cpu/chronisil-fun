import { useEffect, useState } from 'react';
import { ArrowUp, Cloud } from 'lucide-react';
import { SITE_PROFILE } from '../data/siteData';

export function Footer() {
  const [sessionSec, setSessionSec] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const id = window.setInterval(() => {
      setSessionSec(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const mm = String(Math.floor(sessionSec / 60)).padStart(2, '0');
  const ss = String(sessionSec % 60).padStart(2, '0');

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-left">
          <span>© {new Date().getFullYear()} {SITE_PROFILE.brand}</span>
          <span className="edge-badge">
            <Cloud size={12} />
            Cloudflare Workers
          </span>
        </div>
        <div className="footer-right">
          <span className="tabular">SESSION {mm}:{ss}</span>
          <a href="#top" className="icon-btn" style={{ height: 28 }}>
            <ArrowUp size={12} />
            TOP
          </a>
        </div>
      </div>
    </footer>
  );
}
