import { AnimatePresence, motion } from 'motion/react';
import { CalendarCheck2, Clock, Plus, Trash2, X } from 'lucide-react';
import type { AppointmentBooking, SavedSessionRecord } from '../types/water';

interface HistoryDrawerProps {
  open: boolean;
  records: SavedSessionRecord[];
  bookings: AppointmentBooking[];
  onClose: () => void;
  onSelectRecord: (record: SavedSessionRecord) => void;
  onDeleteRecord: (id: string) => void;
  onStartNew: () => void;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function HistoryDrawer({
  open,
  records,
  bookings,
  onClose,
  onSelectRecord,
  onDeleteRecord,
  onStartNew,
}: HistoryDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#020A18]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[82dvh] w-full max-w-[430px] flex-col rounded-t-3xl border-t border-[#78D2FF]/30 bg-[#071E3E] shadow-2xl"
          >
            {/* 顶部拖拽提示条 */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <div>
                <h3 className="text-[16px] font-semibold text-white">对话与方案历史</h3>
                <p className="text-[12px] text-[#9AC9EC]">已保存于当前设备本地浏览器</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭历史记录"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#B9D6EE] hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* 历史方案列表 */}
              <div>
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <span className="text-[12px] font-medium text-[#9AC9EC]">
                    历史用水方案（{records.length}）
                  </span>
                </div>

                {records.length === 0 ? (
                  <div className="liquid-glass rounded-2xl p-6 text-center">
                    <p className="text-[14px] text-white/90">暂无已保存的方案记录</p>
                    <p className="mt-1 text-[12px] text-[#9AC9EC]">
                      完成家庭用水问答并生成方案后，将自动保存在这里方便随时回看。
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {records.map((rec) => (
                      <div
                        key={rec.id}
                        className="liquid-glass flex items-center gap-2 rounded-2xl p-3.5 transition-colors hover:border-[#68D8FF]/45"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectRecord(rec);
                            onClose();
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="text-[14px] font-semibold text-white truncate">
                            {rec.title}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[11.5px] text-[#9AC9EC]">
                            <Clock className="h-3 w-3 shrink-0" />
                            <span>{formatTime(rec.updatedAt)}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {rec.solution
                                ? rec.solution.source === 'gemini'
                                  ? 'AI 方案已生成'
                                  : '演示方案已生成'
                                : `进行至第 ${rec.currentStep} 步`}
                            </span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          aria-label="删除此记录"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#9AC9EC] hover:bg-white/10 hover:text-rose-300 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 已提交的顾问预约记录 */}
              {bookings.length > 0 && (
                <div>
                  <div className="mb-2.5 px-1 text-[12px] font-medium text-[#9AC9EC]">
                    已提交的顾问预约（{bookings.length}）
                  </div>
                  <div className="space-y-2.5">
                    {bookings.map((bk) => (
                      <div key={bk.id} className="liquid-glass rounded-2xl p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#8CE7FF]">
                            <CalendarCheck2 className="h-4 w-4" />
                            {bk.serviceType}
                          </span>
                          <span className="text-[11px] text-[#9AC9EC]">{formatTime(bk.createdAt)}</span>
                        </div>
                        <p className="mt-1.5 text-[12.5px] text-[#D7ECFF]">
                          {bk.name} · {bk.city} · 期望时间：{bk.preferredTime}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-white/10 p-4 pb-safe">
              <button
                type="button"
                onClick={() => {
                  onStartNew();
                  onClose();
                }}
                className="cta-glow flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[14.5px] font-semibold text-white transition-transform"
              >
                <Plus className="h-4 w-4" />
                开启新的家庭用水规划
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
