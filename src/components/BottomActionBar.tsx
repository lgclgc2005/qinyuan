interface BottomActionBarProps {
  onEditRequirements: () => void;
  onViewProducts: () => void;
  onBookConsultant: () => void;
}

export function BottomActionBar({
  onEditRequirements,
  onViewProducts,
  onBookConsultant,
}: BottomActionBarProps) {
  return (
    <div className="sticky bottom-0 z-30 w-full liquid-glass-strong border-t border-[#78D2FF]/22 px-4 pt-3 pb-safe">
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onEditRequirements}
          className="dark-pill-glass flex h-11 items-center justify-center rounded-full px-3 text-[13.5px] font-semibold text-white hover:border-[#8CE7FF]/60 active:scale-95 transition-all"
        >
          修改家庭需求
        </button>

        <button
          type="button"
          onClick={onBookConsultant}
          className="icy-pill-glow flex h-11 items-center justify-center rounded-full px-3 text-[13.5px] font-bold transition-transform"
        >
          预约专业顾问免费设计
        </button>
      </div>

      <div className="mt-2 text-center">
        <button
          type="button"
          onClick={onViewProducts}
          className="text-[12px] text-[#9AC9EC] underline underline-offset-4 hover:text-white transition-colors"
        >
          查看全部推荐产品
        </button>
      </div>
    </div>
  );
}
