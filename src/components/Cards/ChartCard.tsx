import React, { useState } from 'react';
import { Maximize2, Minimize2, BarChart3 } from 'lucide-react';
import GlassCard from '../UI/GlassCard';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  height?: number | 'auto';
  footer?: React.ReactNode;
  hoverEffect?: boolean;
  headerColor?: string;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  children,
  height = 240,
  footer,
  hoverEffect = false,
  headerColor = 'bg-indigo-500',
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const isAutoHeight = (height as string | number) === 'auto';
  const cardHeightClass = isAutoHeight ? 'h-auto' : 'h-full';

  // Dark Mode Styles
  const headerBg = 'bg-[#1A2033] border-b border-slate-800';
  const titleColor = 'text-slate-100';
  const subtitleColor = 'text-slate-500';
  const btnClass =
    'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700';

  return (
    <>
      {/* Background Dimmer for Focus Mode */}
      {isFocused && (
        <div
          className="fixed inset-0 z-[90] transition-opacity duration-300 bg-[#0B0F19]/90 backdrop-blur-sm"
          onClick={() => setIsFocused(false)}
        />
      )}

      <div
        className={`
        ${isFocused ? 'fixed inset-4 z-[100] md:inset-12' : `relative ${cardHeightClass} group`}
        transition-all duration-300
      `}
      >
        <GlassCard
          className="h-full flex flex-col"
          hoverEffect={!isFocused && hoverEffect}
        >
          <div
            className={`px-5 py-4 flex justify-between items-start ${headerBg}`}
          >
            <div>
              <div className="flex items-center gap-2">
                {/* Dot indicator */}
                <span className={`w-2 h-2 rounded-full ${headerColor}`}></span>
                <h3
                  className={`font-bold ${titleColor} text-xs tracking-wide uppercase`}
                >
                  {title}
                </h3>
              </div>
              {subtitle && (
                <p
                  className={`text-[10px] ${subtitleColor} mt-0.5 font-medium uppercase tracking-wider ml-4 truncate max-w-[200px]`}
                >
                  {subtitle}
                </p>
              )}
            </div>

            <button
              onClick={() => setIsFocused(!isFocused)}
              className={`p-1.5 rounded-lg transition-all ${btnClass}`}
              title={isFocused ? 'Exit Focus' : 'Expand Chart'}
            >
              {isFocused ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>

          <div
            className={`flex-1 p-0 overflow-hidden relative ${isFocused ? 'bg-[#0B0F19]' : ''}`}
          >
            {!children ? (
              <div
                style={{
                  height: isFocused
                    ? '100%'
                    : isAutoHeight
                      ? '200px'
                      : `${height}px`,
                }}
                className="w-full flex flex-col items-center justify-center m-4 rounded-lg border-2 border-dashed border-slate-800 bg-slate-900/30 text-slate-600"
              >
                <BarChart3 className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-xs font-medium">No Data Available</p>
              </div>
            ) : (
              <div
                style={{
                  height: isFocused
                    ? '100%'
                    : isAutoHeight
                      ? 'auto'
                      : `${height}px`,
                  width: '100%',
                  minWidth: '100px',
                  minHeight: isAutoHeight ? '0' : '100px',
                  padding: isFocused ? '24px' : '0',
                }}
              >
                {children}
              </div>
            )}

            {footer && !isFocused && (
              <div className="mx-5 mb-4 pt-4 border-t border-slate-800">
                {footer}
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </>
  );
};

export default ChartCard;
