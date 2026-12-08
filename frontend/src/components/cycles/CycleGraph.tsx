import React from 'react';

export interface Member {
  position?: number;
  pair_id: number;
  donor_id?: number;
  donor_name: string;
  donor_blood_type?: string;
  donor_blood?: string;
  donor_hla?: string;
  patient_id?: number;
  patient_name: string;
  patient_blood_type?: string;
  patient_blood?: string;
  patient_hla?: string;
  urgency_level?: number;
  hospital_name?: string;
  hospital?: string;
}

export interface CycleGraphProps {
  members?: Member[];
  cycleId?: number;
  score?: number;
  cycle?: {
    cycle_id: number;
    cycle_size?: number;
    total_survival?: number;
    pairs: any[];
  };
}

export const CycleGraph: React.FC<CycleGraphProps> = ({
  members: propMembers,
  cycleId: propCycleId,
  score: propScore,
  cycle,
}) => {
  const rawMembers = propMembers || cycle?.pairs || [];
  const cycleId = propCycleId || cycle?.cycle_id || 101;
  const score = propScore || cycle?.total_survival || 7.5;

  const members: Member[] = rawMembers.map((m: any, idx: number) => ({
    position: m.position || idx + 1,
    pair_id: m.pair_id || idx + 1,
    donor_id: m.donor_id || idx + 10,
    donor_name: m.donor_name || 'Donor',
    donor_blood_type: m.donor_blood_type || m.donor_blood || 'O+',
    patient_id: m.patient_id || idx + 20,
    patient_name: m.patient_name || 'Recipient',
    patient_blood_type: m.patient_blood_type || m.patient_blood || 'A+',
    urgency_level: m.urgency_level || 2,
    hospital_name: m.hospital_name || m.hospital || 'Medical Center',
  }));

  const n = members.length;
  if (n === 0) {
    return (
      <div className="p-8 text-center text-xs text-slate-400">
        No cycle nodes available to render.
      </div>
    );
  }

  const width = 640;
  const height = 420;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.36;

  const positions = members.map((_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });

  return (
    <div className="w-full relative flex flex-col items-center">
      <div className="relative flex justify-center items-center overflow-x-auto w-full">
        <svg width={width} height={height} className="overflow-visible select-none max-w-full">
          <defs>
            <linearGradient id="biotechEdgeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0066FF" />
              <stop offset="50%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>

            <marker
              id="arrowhead-biotech"
              markerWidth="10"
              markerHeight="8"
              refX="8"
              refY="4"
              orient="auto"
            >
              <polygon points="0 1, 9 4, 0 7" fill="#0066FF" />
            </marker>
          </defs>

          {/* Central Hub */}
          <circle
            cx={cx}
            cy={cy}
            r={radius * 0.46}
            fill="rgba(239, 246, 255, 0.75)"
            stroke="#BFDBFE"
            strokeDasharray="4 4"
          />

          <circle
            cx={cx}
            cy={cy}
            r={radius * 0.35}
            fill="#FFFFFF"
            stroke="#DBEAFE"
            filter="drop-shadow(0 6px 18px rgba(0,102,255,0.08))"
          />

          <text
            x={cx}
            y={cy - 10}
            textAnchor="middle"
            className="text-[11px] font-extrabold fill-slate-900"
          >
            Roth-Shapley
          </text>
          <text
            x={cx}
            y={cy + 8}
            textAnchor="middle"
            className="text-[10px] font-bold fill-[#0066FF] font-mono"
          >
            Cycle #{cycleId} ({n}-way)
          </text>
          <text
            x={cx}
            y={cy + 24}
            textAnchor="middle"
            className="text-[9px] font-semibold fill-slate-400"
          >
            Score: {score}
          </text>

          {/* Curved Directional Edges */}
          {members.map((_, i) => {
            const current = positions[i];
            const next = positions[(i + 1) % n];
            const midX = (current.x + next.x) / 2;
            const midY = (current.y + next.y) / 2;
            const ctrlX = midX + (cx - midX) * 0.28;
            const ctrlY = midY + (cy - midY) * 0.28;

            return (
              <path
                key={`edge-${i}`}
                d={`M ${current.x} ${current.y} Q ${ctrlX} ${ctrlY} ${next.x} ${next.y}`}
                fill="none"
                stroke="url(#biotechEdgeGradient)"
                strokeWidth="2.5"
                markerEnd="url(#arrowhead-biotech)"
                strokeDasharray="6 3"
              />
            );
          })}

          {/* Pair Nodes */}
          {members.map((m, i) => {
            const pos = positions[i];
            const nodeW = 160;
            const nodeH = 76;

            return (
              <g
                key={`node-${m.pair_id}-${i}`}
                transform={`translate(${pos.x - nodeW / 2}, ${pos.y - nodeH / 2})`}
              >
                <rect
                  width={nodeW}
                  height={nodeH}
                  rx="14"
                  fill="#FFFFFF"
                  stroke="#E2E8F0"
                  strokeWidth="1.5"
                  filter="drop-shadow(0 8px 20px rgba(15,23,42,0.06))"
                />

                <text x="12" y="18" className="text-[10px] font-bold fill-slate-500 font-mono">
                  Pair #{m.pair_id}
                </text>
                <text x={nodeW - 12} y="18" textAnchor="end" className="text-[10px] font-bold fill-[#0066FF]">
                  Pos {i + 1}
                </text>

                <line x1="10" y1="24" x2={nodeW - 10} y2="24" stroke="#F1F5F9" strokeWidth="1.5" />

                {/* Donor */}
                <circle cx="16" cy="39" r="3.5" fill="#0066FF" />
                <text x="25" y="42" className="text-[10px] font-bold fill-slate-800">
                  {m.donor_name.length > 13 ? m.donor_name.substring(0, 12) + '..' : m.donor_name}
                </text>
                <rect x={nodeW - 36} y="31" width="26" height="15" rx="5" fill="#EFF6FF" />
                <text x={nodeW - 23} y="41.5" textAnchor="middle" className="text-[9px] font-bold fill-[#0066FF]">
                  {m.donor_blood_type}
                </text>

                {/* Recipient */}
                <circle cx="16" cy="59" r="3.5" fill="#E11D48" />
                <text x="25" y="62" className="text-[10px] font-bold fill-slate-800">
                  {m.patient_name.length > 13 ? m.patient_name.substring(0, 12) + '..' : m.patient_name}
                </text>
                <rect x={nodeW - 36} y="51" width="26" height="15" rx="5" fill="#FFF1F2" />
                <text x={nodeW - 23} y="61.5" textAnchor="middle" className="text-[9px] font-bold fill-[#E11D48]">
                  {m.patient_blood_type}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
