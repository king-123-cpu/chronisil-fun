import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Mail } from 'lucide-react';
import { NOW_ITEMS, SITE_PROFILE, TECH_STACK } from '../data/siteData';

function getTimeGauges(now: Date) {
  const year = now.getFullYear();
  const startOfYear = new Date(year, 0, 1).getTime();
  const endOfYear = new Date(year + 1, 0, 1).getTime();
  const yearPct = ((now.getTime() - startOfYear) / (endOfYear - startOfYear)) * 100;

  const startOfMonth = new Date(year, now.getMonth(), 1).getTime();
  const endOfMonth = new Date(year, now.getMonth() + 1, 1).getTime();
  const monthPct = ((now.getTime() - startOfMonth) / (endOfMonth - startOfMonth)) * 100;

  const startOfDay = new Date(year, now.getMonth(), now.getDate()).getTime();
  const dayPct = ((now.getTime() - startOfDay) / 86_400_000) * 100;

  return {
    year,
    yearPct: Math.min(100, Math.max(0, yearPct)),
    monthPct: Math.min(100, Math.max(0, monthPct)),
    dayPct: Math.min(100, Math.max(0, dayPct)),
  };
}

export function NowBento() {
  const [now, setNow] = useState(() => new Date());
  const [copiedKey, setCopiedKey] = useState<'domain' | 'email' | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  const gauges = getTimeGauges(now);

  const copyText = async (key: 'domain' | 'email', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore fallback failure
      }
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <section id="now" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-kicker">03 // NOW & TELEMETRY</div>
            <h2 className="section-title">此刻状态</h2>
            <p className="section-desc">我正在折腾的事、常用工具栈与实时时间刻度。</p>
          </div>
          <div className="lab-meta mono">UPDATED 2026.12</div>
        </div>

        <div className="bento-grid">
          {NOW_ITEMS.map((item) => (
            <div key={item.id} className="bento-card">
              <div className="bento-head">
                <span>
                  {item.code} // {item.label}
                </span>
                <span className={`status-tag ${item.status}`}>{item.status}</span>
              </div>
              <div>
                <h3 className="bento-title">{item.title}</h3>
                <p className="bento-detail">{item.detail}</p>
              </div>
            </div>
          ))}

          <div className="bento-card span-2">
            <div className="bento-head">
              <span>STACK // TOOLING</span>
              <span>CORE</span>
            </div>
            <div>
              <h3 className="bento-title" style={{ marginBottom: 10 }}>
                常用技术栈
              </h3>
              <div className="stack-grid">
                {TECH_STACK.map((tech) => (
                  <span key={tech} className="stack-pill">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bento-card span-2">
            <div className="bento-head">
              <span>TIME // PROGRESS GAUGES</span>
              <span className="tabular">{gauges.year}</span>
            </div>
            <div className="gauge-list">
              <div className="gauge-item">
                <div className="gauge-meta">
                  <span>YEAR {gauges.year}</span>
                  <span className="tabular">{gauges.yearPct.toFixed(2)}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${gauges.yearPct}%` }} />
                </div>
              </div>

              <div className="gauge-item">
                <div className="gauge-meta">
                  <span>MONTH {String(now.getMonth() + 1).padStart(2, '0')}</span>
                  <span className="tabular">{gauges.monthPct.toFixed(2)}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${gauges.monthPct}%` }} />
                </div>
              </div>

              <div className="gauge-item">
                <div className="gauge-meta">
                  <span>TODAY</span>
                  <span className="tabular">{gauges.dayPct.toFixed(2)}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${gauges.dayPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bento-card span-2" style={{ gridColumn: '1 / -1' }}>
            <div className="bento-head">
              <span>LINK // CONNECT</span>
              <span>OPEN CHANNEL</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 16,
              }}
            >
              <div>
                <h3 className="bento-title">一起折腾点有趣的东西</h3>
                <p className="bento-detail">
                  所有代码托管在 GitHub，点击即可访问仓库或一键复制域名与邮箱。
                </p>
              </div>
              <div className="connect-actions">
                <a
                  href={SITE_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-volt btn-sm chamfer-sm"
                >
                  GITHUB
                  <ExternalLink size={13} />
                </a>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => copyText('domain', 'https://chronisil.fun')}
                >
                  {copiedKey === 'domain' ? <Check size={13} /> : <Copy size={13} />}
                  {copiedKey === 'domain' ? 'COPIED URL' : 'COPY DOMAIN'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => copyText('email', SITE_PROFILE.email)}
                >
                  {copiedKey === 'email' ? <Check size={13} /> : <Mail size={13} />}
                  {copiedKey === 'email' ? 'COPIED EMAIL' : SITE_PROFILE.email}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
