import React from 'react';
import { Award, Building2, GraduationCap, MonitorCheck } from 'lucide-react';
import { ROLES_META } from '../../data/seed';
import { AppDataState, RoleKey, Stage } from '../../types';
import { getStageStatusInfo } from '../../utils/academic';

export const BrandLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const dims = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  return (
    <svg viewBox="0 0 40 40" className={`${dims} shrink-0`} fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="rgba(255,255,255,0.14)" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        stroke="rgba(167,243,208,0.35)"
        strokeWidth="1.5"
      />
      <path
        d="M20 7.5L31.5 13.8V26.2L20 32.5L8.5 26.2V13.8L20 7.5Z"
        stroke="#6EE7B7"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M20 14.8L25.8 18V24.4L20 27.6L14.2 24.4V18L20 14.8Z"
        fill="#FFFFFF"
      />
      <circle cx="20" cy="11.2" r="1.7" fill="#FFFFFF" />
    </svg>
  );
};

export const RoleIcon: React.FC<{ role: RoleKey; className?: string }> = ({
  role,
  className = 'w-4 h-4',
}) => {
  if (role === 'etu') return <GraduationCap className={className} />;
  if (role === 'enc') return <MonitorCheck className={className} />;
  if (role === 'adm') return <Building2 className={className} />;
  return <Award className={className} />;
};

export const RoleBadge: React.FC<{ role: RoleKey }> = ({ role }) => {
  const info = ROLES_META[role];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${info.badgeCls}`}
    >
      <RoleIcon role={role} className="w-3.5 h-3.5" />
      {info.shortLabel}
    </span>
  );
};

export const StatusBadge: React.FC<{ state: AppDataState; stage: Stage }> = ({
  state,
  stage,
}) => {
  const info = getStageStatusInfo(state, stage);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${info.cls}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {info.label}
    </span>
  );
};
