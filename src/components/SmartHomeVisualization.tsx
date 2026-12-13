import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Droplets, Info } from 'lucide-react';
import { useState } from 'react';
import type { RoomId, RoomWaterPlan } from '../types/water';

interface SmartHomeVisualizationProps {
  roomPlans: RoomWaterPlan[];
  showStageCallouts?: boolean;
  hideHeader?: boolean;
}

/**
 * 精准映射在 3D 全屋剖面图 (/assets/extracted/home_cutaway_3d.jpg) 上的五空间百分比坐标
 */
const ROOM_HOTSPOTS: Record<RoomId, { left: string; top: string }> = {
  kitchen: { left: '34%', top: '57%' },
  living: { left: '51%', top: '76%' },
  bathroom: { left: '57%', top: '28%' },
  restroom: { left: '67%', top: '34%' },
  laundry: { left: '68%', top: '60%' },
};

export function SmartHomeVisualization({
  roomPlans,
  showStageCallouts = false,
  hideHeader = false,
}: SmartHomeVisualizationProps) {
  const defaultRoom =
    roomPlans.find((r) => r.isPrimaryNeed)?.roomId ?? roomPlans[0]?.roomId ?? 'kitchen';
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>(defaultRoom);

  const selectedRoom =
    roomPlans.find((r) => r.roomId === selectedRoomId) ?? roomPlans[0];

  return (
    <section id="section-whole-house" className="space-y-3" aria-label="全屋净水方案可视化">
      {!hideHeader && (
        <div className="px-0.5">
          <h3 className="text-[16px] font-bold text-white">D. 全屋净水方案 · 全屋可视化</h3>
          <p className="mt-0.5 text-[12px] text-[#9AC9EC]">
            点击 3D 住宅剖面中的任意空间标签，查看对应水路与设备配置建议
          </p>
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border border-[#78D2FF]/24 bg-[#04152D] pb-3.5">
        {/* 真实 3D 等轴测智能住宅蓝光剖面图 */}
        <div className="relative w-full overflow-hidden bg-[#04162F]">
          <img
            src="/assets/extracted/home_cutaway_3d.jpg"
            alt="沁园全屋智慧供水系统 3D 剖面示意"
            referrerPolicy="no-referrer"
            className="block w-full h-auto select-none scale-[1.28] origin-center py-4"
          />

          {/* 顶部/底部柔和过渡渐隐，融入深海背景 */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-8"
            style={{ background: 'linear-gradient(180deg, #04152D 0%, transparent 100%)' }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-8"
            style={{ background: 'linear-gradient(0deg, #04152D 0%, transparent 100%)' }}
          />

          {/* 全屋四级净水呼出标签（在全屋页开启，还原参考图 7 效果） */}
          {showStageCallouts && (
            <>
              <div className="pointer-events-none absolute left-2.5 top-2.5 rounded-lg border border-[#7EE2FF]/45 bg-[#061E3F]/82 px-2 py-1 text-[10px] leading-tight text-white backdrop-blur-md">
                <div className="font-semibold text-[#9EEBFF]">4. 末端直饮</div>
                <div className="text-[#B9D6EE]">厨房饮用</div>
              </div>
              <div className="pointer-events-none absolute right-2.5 top-2.5 rounded-lg border border-[#7EE2FF]/45 bg-[#061E3F]/82 px-2 py-1 text-[10px] leading-tight text-white backdrop-blur-md">
                <div className="font-semibold text-[#9EEBFF]">3. 中央软水</div>
                <div className="text-[#B9D6EE]">卫浴呵护</div>
              </div>
              <div className="pointer-events-none absolute left-2.5 bottom-2.5 rounded-lg border border-[#7EE2FF]/45 bg-[#061E3F]/82 px-2 py-1 text-[10px] leading-tight text-white backdrop-blur-md">
                <div className="font-semibold text-[#9EEBFF]">1. 前置过滤</div>
                <div className="text-[#B9D6EE]">入户防沙</div>
              </div>
              <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-lg border border-[#7EE2FF]/45 bg-[#061E3F]/82 px-2 py-1 text-[10px] leading-tight text-white backdrop-blur-md">
                <div className="font-semibold text-[#9EEBFF]">2. 中央净水</div>
                <div className="text-[#B9D6EE]">全屋净化</div>
              </div>
            </>
          )}

          {/* 叠加在真实 3D 房间上的可点击蓝光热点标签 */}
          {roomPlans.map((room) => {
            const pos = ROOM_HOTSPOTS[room.roomId];
            const isSelected = room.roomId === selectedRoomId;
            return (
              <button
                key={room.roomId}
                type="button"
                onClick={() => setSelectedRoomId(room.roomId)}
                style={{ left: pos.left, top: pos.top }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-all active:scale-95 ${
                  isSelected
                    ? 'z-20 border border-white bg-gradient-to-r from-[#8FE8FF] to-[#39A9FF] text-[#051B36] shadow-[0_0_18px_rgba(104,216,255,0.95)] scale-105'
                    : 'z-10 border border-[#7EE2FF]/60 bg-[#062042]/82 text-white backdrop-blur-md hover:border-[#9EEBFF]'
                }`}
              >
                {room.roomName}
              </button>
            );
          })}
        </div>

        <p className="mt-1 text-center text-[11px] text-[#7FA6CB]">
          家庭供水系统 3D 示意 · 点击上方空间或下方标签切换查看
        </p>

        {/* 五空间单行触控切换栏 */}
        <div className="mt-2.5 grid grid-cols-5 gap-1.5 px-3">
          {roomPlans.map((room) => {
            const active = room.roomId === selectedRoomId;
            return (
              <button
                key={room.roomId}
                type="button"
                onClick={() => setSelectedRoomId(room.roomId)}
                className={`flex min-h-[38px] items-center justify-center rounded-full text-[12px] font-medium transition-all active:scale-95 ${
                  active
                    ? 'bg-gradient-to-r from-[#A4ECFF] to-[#4FB6FF] text-[#051B36] font-semibold shadow-[0_0_14px_rgba(104,216,255,0.5)]'
                    : 'border border-[#78D2FF]/22 bg-[#082246]/80 text-[#C4E1FA]'
                }`}
              >
                {room.roomName}
              </button>
            );
          })}
        </div>

        {/* 选中空间详细配置卡片 */}
        <div className="px-3">
          <AnimatePresence mode="wait">
            {selectedRoom && (
              <motion.div
                key={selectedRoom.roomId}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="mt-3 rounded-xl border border-[#68D8FF]/30 bg-[#072043]/85 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Droplets className="h-4 w-4 text-[#68D8FF]" />
                    <h4 className="text-[14px] font-bold text-white">
                      {selectedRoom.roomName} · {selectedRoom.sceneTitle}
                    </h4>
                  </div>
                  {selectedRoom.isPrimaryNeed && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#7EE2FF] whitespace-nowrap">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      优先关注
                    </span>
                  )}
                </div>

                <div className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed">
                  <p className="text-[#E6F4FF]">
                    <span className="text-[#8BB4D9]">建议配置：</span>
                    <span className="font-medium text-[#9EEBFF]">{selectedRoom.recommendedDevice}</span>
                  </p>
                  <p className="text-[#CFE8FF]">
                    <span className="text-[#8BB4D9]">覆盖场景：</span>
                    {selectedRoom.waterPurpose}
                  </p>
                  <p className="flex items-start gap-1.5 pt-0.5 text-[11.5px] text-[#9AC9EC]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#68D8FF]" />
                    <span>{selectedRoom.tips}</span>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
