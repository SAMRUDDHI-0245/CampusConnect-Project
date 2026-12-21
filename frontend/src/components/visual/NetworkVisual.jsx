import { useState, useEffect } from 'react';

export default function NetworkVisual() {
  const [pulseIndex, setPulseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulseIndex((prev) => (prev + 1) % 4);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="network-visual-container">
      <svg
        className="network-svg"
        viewBox="0 0 540 380"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0.1" />
          </linearGradient>
          
          <linearGradient id="activeLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.3" />
          </linearGradient>

          <filter id="subtleGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Background Network Grid Pattern */}
        <g className="network-grid" opacity="0.4">
          <line x1="60" y1="40" x2="480" y2="40" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="60" y1="190" x2="480" y2="190" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="60" y1="340" x2="480" y2="340" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="100" y1="30" x2="100" y2="350" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="270" y1="30" x2="270" y2="350" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="440" y1="30" x2="440" y2="350" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
        </g>

        {/* Connecting Edges */}
        {/* Hub to Top Left */}
        <line
          x1="270"
          y1="190"
          x2="110"
          y2="90"
          stroke={pulseIndex === 0 ? "url(#activeLineGrad)" : "url(#lineGrad)"}
          strokeWidth={pulseIndex === 0 ? "2" : "1.5"}
          className="network-edge"
        />
        {/* Hub to Top Right */}
        <line
          x1="270"
          y1="190"
          x2="430"
          y2="90"
          stroke={pulseIndex === 1 ? "url(#activeLineGrad)" : "url(#lineGrad)"}
          strokeWidth={pulseIndex === 1 ? "2" : "1.5"}
          className="network-edge"
        />
        {/* Hub to Bottom Left */}
        <line
          x1="270"
          y1="190"
          x2="110"
          y2="290"
          stroke={pulseIndex === 2 ? "url(#activeLineGrad)" : "url(#lineGrad)"}
          strokeWidth={pulseIndex === 2 ? "2" : "1.5"}
          className="network-edge"
        />
        {/* Hub to Bottom Right */}
        <line
          x1="270"
          y1="190"
          x2="430"
          y2="290"
          stroke={pulseIndex === 3 ? "url(#activeLineGrad)" : "url(#lineGrad)"}
          strokeWidth={pulseIndex === 3 ? "2" : "1.5"}
          className="network-edge"
        />

        {/* Secondary Cross-Connections */}
        <line x1="110" y1="90" x2="430" y2="90" stroke="url(#lineGrad)" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="110" y1="290" x2="430" y2="290" stroke="url(#lineGrad)" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="110" y1="90" x2="110" y2="290" stroke="url(#lineGrad)" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="430" y1="90" x2="430" y2="290" stroke="url(#lineGrad)" strokeWidth="1" strokeDasharray="4 4" />

        {/* Orbital Range Indicator around Hub */}
        <circle cx="270" cy="190" r="58" stroke="#4F46E5" strokeOpacity="0.12" strokeWidth="1" fill="none" />
        <circle cx="270" cy="190" r="88" stroke="#4F46E5" strokeOpacity="0.06" strokeWidth="1" strokeDasharray="5 5" fill="none" />

        {/* Outer Node 1: Top-Left (Peer Node) */}
        <g className="network-node" transform="translate(110, 90)">
          <circle r="22" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <circle r="6" fill="#4F46E5" />
          <rect x="-42" y="-36" width="84" height="20" rx="4" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
          <text x="0" y="-23" textAnchor="middle" fontSize="9" fontWeight="600" fill="#374151" fontFamily="var(--font-heading)">
            PROJECT HUB
          </text>
        </g>

        {/* Outer Node 2: Top-Right (Skill Match) */}
        <g className="network-node" transform="translate(430, 90)">
          <circle r="22" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <circle r="6" fill="#4F46E5" />
          <rect x="-40" y="-36" width="80" height="20" rx="4" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
          <text x="0" y="-23" textAnchor="middle" fontSize="9" fontWeight="600" fill="#374151" fontFamily="var(--font-heading)">
            SKILL SYNC
          </text>
        </g>

        {/* Outer Node 3: Bottom-Left (Team Formation) */}
        <g className="network-node" transform="translate(110, 290)">
          <circle r="22" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <circle r="6" fill="#4F46E5" />
          <rect x="-48" y="22" width="96" height="20" rx="4" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
          <text x="0" y="35" textAnchor="middle" fontSize="9" fontWeight="600" fill="#374151" fontFamily="var(--font-heading)">
            TEAM SQUAD
          </text>
        </g>

        {/* Outer Node 4: Bottom-Right (Opportunities) */}
        <g className="network-node" transform="translate(430, 290)">
          <circle r="22" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <circle r="6" fill="#4F46E5" />
          <rect x="-46" y="22" width="92" height="20" rx="4" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
          <text x="0" y="35" textAnchor="middle" fontSize="9" fontWeight="600" fill="#374151" fontFamily="var(--font-heading)">
            OPPORTUNITY
          </text>
        </g>

        {/* Central Hub Node (CampusConnect Core) */}
        <g className="network-center-node" transform="translate(270, 190)">
          <circle r="34" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="2" filter="url(#subtleGlow)" />
          <circle r="26" fill="#EEF2FF" />
          <circle r="10" fill="#4F46E5" />
          <circle
            r="16"
            stroke="#4F46E5"
            strokeWidth="1.5"
            fill="none"
            opacity="0.6"
            className="pulse-ring"
          />
        </g>
      </svg>
    </div>
  );
}
