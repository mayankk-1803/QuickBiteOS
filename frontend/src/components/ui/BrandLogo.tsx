import React from 'react';
import { Coffee } from 'lucide-react';

export const BrandLogo: React.FC<{
  dark?: boolean;
  compact?: boolean;
  subtitle?: string;
}> = ({ dark = false, compact = false, subtitle }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="w-9 h-9 rounded-xl bg-[#C86D3B] text-white flex items-center justify-center shadow-sm shrink-0">
        <Coffee className="w-5 h-5" strokeWidth={2.2} />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`font-bold tracking-tight text-base flex items-center gap-1.5 ${
              dark ? 'text-[#F5F2EB]' : 'text-[#1C1613] dark:text-[#F5F2EB]'
            }`}
          >
            QuikBite <span className="text-[#C86D3B]">OS</span>
          </div>
          {subtitle && (
            <div className="text-[11px] text-stone-500 dark:text-stone-400 font-medium truncate max-w-[140px]">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
