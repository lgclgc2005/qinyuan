import { SquarePen } from 'lucide-react';
import type { FamilyProfileData } from '../types/water';

interface FamilyProfileProps {
  profile: FamilyProfileData;
  onEdit: () => void;
}

export function FamilyProfile({ profile, onEdit }: FamilyProfileProps) {
  const chips: Array<{ label: string; value: string }> = [
    { label: '家庭人数', value: profile.familySize || '未填写' },
    { label: '住宅类型', value: profile.houseType || '未填写' },
    { label: '房屋面积', value: profile.houseArea || '未填写' },
    {
      label: '预算范围',
      value: profile.budget && profile.budget !== '已跳过' ? profile.budget : '暂未限定',
    },
  ];

  const needsText =
    profile.waterNeeds.length > 0 ? profile.waterNeeds.join(' / ') : '日常直饮 / 厨房烹饪';

  return (
    <section className="space-y-2" aria-label="家庭信息摘要">
      <h3 className="px-0.5 text-[15.5px] font-bold text-white">家庭信息摘要</h3>

      <div className="liquid-glass relative overflow-hidden rounded-2xl p-4">
        {/* 顶部与底部微弱青蓝光晕边线 */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7EE2FF]/70 to-transparent"
        />

        <div className="flex items-center justify-between">
          <h4 className="text-[14.5px] font-bold text-white">你的家庭用水画像</h4>
          <button
            type="button"
            onClick={onEdit}
            aria-label="修改家庭用水画像"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9AC9EC] hover:bg-white/10 hover:text-white active:scale-95 transition-all"
          >
            <SquarePen className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center rounded-full border border-[#8AD6FF]/28 bg-[#0C2F5A]/75 px-3 py-1 text-[12px] text-[#E6F4FF]"
            >
              <span className="text-[#9AC9EC]">{item.label}：</span>
              <span className="font-medium font-mono-num">{item.value}</span>
            </span>
          ))}
          <span className="inline-flex items-center rounded-full border border-[#8AD6FF]/28 bg-[#0C2F5A]/75 px-3 py-1 text-[12px] text-[#E6F4FF]">
            <span className="text-[#9AC9EC]">主要需求：</span>
            <span className="font-medium">{needsText}</span>
          </span>
          {profile.existingDevices.length > 0 && (
            <span className="inline-flex items-center rounded-full border border-[#8AD6FF]/22 bg-[#08244A]/70 px-3 py-1 text-[12px] text-[#CFE8FF]">
              <span className="text-[#9AC9EC]">现有设备：</span>
              <span>{profile.existingDevices.join(' / ')}</span>
            </span>
          )}
        </div>

        {profile.additionalNeeds.trim() && (
          <p className="mt-2.5 border-t border-white/10 pt-2 text-[12px] leading-relaxed text-[#9EEBFF]">
            补充关注点：{profile.additionalNeeds.trim()}
          </p>
        )}
      </div>
    </section>
  );
}
