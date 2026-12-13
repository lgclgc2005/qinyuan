import { Box, Home, MessageCircle, User } from 'lucide-react';

export type MainTab = 'home' | 'ai' | 'products' | 'my';

interface BottomTabBarProps {
  activeTab: MainTab;
  theme?: 'dark' | 'light';
  onSelectTab: (tab: MainTab) => void;
  aiHasActivePlan?: boolean;
}

const TABS: Array<{ id: MainTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'ai', label: 'AI 顾问', icon: MessageCircle },
  { id: 'products', label: '产品', icon: Box },
  { id: 'my', label: '我的', icon: User },
];

export function BottomTabBar({
  activeTab,
  theme = 'dark',
  onSelectTab,
  aiHasActivePlan = false,
}: BottomTabBarProps) {
  const isLight = theme === 'light';

  return (
    <nav
      aria-label="主导航栏"
      className={`sticky bottom-0 z-40 w-full border-t px-2 pt-1.5 pb-safe transition-colors ${
        isLight
          ? 'liquid-glass-light-bar'
          : 'liquid-glass-strong border-[#78D2FF]/22'
      }`}
    >
      <div className="grid grid-cols-4 items-center">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl py-1 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68D8FF] ${
                isLight
                  ? isActive
                    ? 'text-[#168BFF]'
                    : 'text-[#607D9C] hover:text-[#0B2242]'
                  : isActive
                    ? 'text-[#8CE7FF]'
                    : 'text-[#8BB4D9] hover:text-[#CFE8FF]'
              }`}
            >
              {/* 暗色主题下活跃 Tab 呈现柔和蓝光光晕（还原参考图 4 / 图 9） */}
              {isActive && !isLight && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 inset-y-0.5 rounded-xl bg-[radial-gradient(ellipse_at_bottom,rgba(62,184,255,0.34)_0%,transparent_72%)]"
                />
              )}
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-1.5 h-[2.5px] w-7 rounded-full ${
                    isLight
                      ? 'bg-gradient-to-r from-[#168BFF] to-[#5CC6FF]'
                      : 'bg-gradient-to-r from-[#168BFF] via-[#9EEBFF] to-[#168BFF] shadow-[0_0_10px_#68D8FF]'
                  }`}
                />
              )}
              <span className="relative">
                <Icon className="h-[21px] w-[21px]" strokeWidth={isActive ? 2.2 : 1.8} />
                {tab.id === 'ai' && aiHasActivePlan && !isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-[#168BFF]"
                  />
                )}
              </span>
              <span className="relative text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
