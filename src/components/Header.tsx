import { ChevronLeft, History, RotateCcw } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  theme?: 'dark' | 'light';
  showBack: boolean;
  showReset: boolean;
  showAiStatusBar: boolean;
  historyCount: number;
  onBack: () => void;
  onLogoClick: () => void;
  onOpenHistory: () => void;
  onReset: () => void;
}

export function Header({
  title,
  subtitle,
  theme = 'dark',
  showBack,
  showReset,
  showAiStatusBar,
  historyCount,
  onBack,
  onLogoClick,
  onOpenHistory,
  onReset,
}: HeaderProps) {
  const isLight = theme === 'light';

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors ${
        isLight ? 'liquid-glass-light-bar' : 'liquid-glass-strong border-[#78D2FF]/20'
      }`}
    >
      {/* 主导航栏：单行三区 */}
      <div className="flex h-13 items-center justify-between px-3">
        {/* 左侧：返回按钮 + 沁园 QINYUAN 品牌标识 */}
        <div className="flex items-center gap-1 min-w-0 shrink-0">
          {showBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="返回上一页"
              className={`flex h-9 w-9 items-center justify-center rounded-full active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68D8FF] ${
                isLight
                  ? 'text-[#0B2242] hover:bg-[#0B2242]/8'
                  : 'text-white/95 hover:bg-white/10'
              }`}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : (
            <div className="w-1" aria-hidden="true" />
          )}

          <button
            type="button"
            onClick={onLogoClick}
            aria-label="返回沁园首页"
            className="flex items-center gap-1.5 rounded-lg py-1 pr-1 text-left select-none active:scale-95 transition-transform"
          >
            <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true">
              <defs>
                <linearGradient id="qy-brand-drop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isLight ? '#1E8BFF' : '#92E9FF'} />
                  <stop offset="100%" stopColor={isLight ? '#0B55C8' : '#168BFF'} />
                </linearGradient>
              </defs>
              <path
                d="M14 2.5C14 2.5 5.5 11.4 5.5 17.2C5.5 21.9 9.3 25.5 14 25.5C18.7 25.5 22.5 21.9 22.5 17.2C22.5 11.4 14 2.5 14 2.5Z"
                fill="url(#qy-brand-drop)"
                fillOpacity={isLight ? '0.16' : '0.24'}
                stroke="url(#qy-brand-drop)"
                strokeWidth="1.9"
              />
              <path
                d="M10.2 17.4C10.8 19.6 12.7 21.1 15 21.1"
                stroke={isLight ? '#168BFF' : '#9EEBFF'}
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            <div className="flex flex-col leading-none">
              <span
                className={`text-[13.5px] font-bold tracking-wider whitespace-nowrap ${
                  isLight ? 'text-[#0B2242]' : 'text-white'
                }`}
              >
                沁园
              </span>
              <span
                className={`font-display text-[8px] font-semibold tracking-[0.14em] whitespace-nowrap ${
                  isLight ? 'text-[#4B6E94]' : 'text-[#9AC9EC]'
                }`}
              >
                QINYUAN
              </span>
            </div>
          </button>
        </div>

        {/* 中间：当前页面标题 */}
        <div className="min-w-0 px-2 text-center">
          <h1
            className={`text-[15.5px] font-bold tracking-wide truncate ${
              isLight ? 'text-[#0A1F3C]' : 'text-white'
            }`}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className={`text-[10.5px] leading-tight truncate ${
                isLight ? 'text-[#557494]' : 'text-[#9AC9EC]'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* 右侧：清空重置 + 对话与方案历史入口 */}
        <div className="flex items-center gap-0.5 shrink-0">
          {showReset && (
            <button
              type="button"
              onClick={onReset}
              title="重新开始"
              aria-label="清空并重新开始"
              className={`flex h-9 w-9 items-center justify-center rounded-full active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68D8FF] ${
                isLight
                  ? 'text-[#3D5D80] hover:bg-[#0B2242]/8'
                  : 'text-[#B9D6EE] hover:text-white hover:bg-white/10'
              }`}
            >
              <RotateCcw className="h-[17px] w-[17px]" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenHistory}
            aria-label="对话与方案历史"
            className={`relative flex h-9 min-w-9 items-center justify-center gap-1 rounded-full px-2 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68D8FF] ${
              isLight
                ? 'text-[#0B2242] hover:bg-[#0B2242]/8'
                : 'text-[#D6ECFF] hover:bg-white/10'
            }`}
          >
            <History className="h-[18px] w-[18px]" />
            {historyCount > 0 && (
              <span
                className={`font-mono-num text-[11px] font-semibold ${
                  isLight ? 'text-[#168BFF]' : 'text-[#68D8FF]'
                }`}
              >
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* AI 顾问状态信息条 */}
      {showAiStatusBar && !isLight && (
        <div className="flex items-center justify-center gap-2 border-t border-white/8 bg-[#072042]/75 px-4 py-1.5 text-[11px] text-[#B9D6EE]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3DF0B6] shadow-[0_0_8px_#3DF0B6]" />
          <span className="font-medium text-[#7EE2FF] whitespace-nowrap">AI 水精灵在线</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span className="truncate">正在为你的家庭提供智慧用水建议</span>
        </div>
      )}
    </header>
  );
}
