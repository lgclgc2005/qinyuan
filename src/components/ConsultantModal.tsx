import { AnimatePresence, motion } from 'motion/react';
import { CalendarCheck2, CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AppointmentBooking, FamilyProfileData } from '../types/water';

interface ConsultantModalProps {
  open: boolean;
  profile: FamilyProfileData;
  initialNote?: string;
  onClose: () => void;
  onSubmitBooking: (booking: AppointmentBooking) => void;
}

const SERVICE_TYPES: AppointmentBooking['serviceType'][] = [
  '免费上门勘测',
  '全屋净水定制设计',
  '旧机评估与滤芯咨询',
];

const TIME_SLOTS = ['工作日白天', '工作日晚间', '周末上午', '周末下午'];

export function ConsultantModal({
  open,
  profile,
  initialNote = '',
  onClose,
  onSubmitBooking,
}: ConsultantModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [serviceType, setServiceType] =
    useState<AppointmentBooking['serviceType']>('免费上门勘测');
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);
  const [note, setNote] = useState(initialNote);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<AppointmentBooking | null>(null);

  useEffect(() => {
    if (open) {
      setNote(initialNote);
      setError('');
      setSubmitted(null);
    }
  }, [open, initialNote]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('请填写您的称呼');
      return;
    }
    if (!/^1\d{10}$/.test(phone.trim())) {
      setError('请输入有效的 11 位手机号码（仅用于本地预约演示）');
      return;
    }
    if (!city.trim()) {
      setError('请填写所在城市或城区');
      return;
    }

    const booking: AppointmentBooking = {
      id: `bk-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      city: city.trim(),
      serviceType,
      preferredTime,
      note: note.trim(),
      createdAt: Date.now(),
    };
    onSubmitBooking(booking);
    setSubmitted(booking);
    setError('');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#020A18]/78 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[88dvh] w-full max-w-[430px] flex-col rounded-t-3xl border-t border-[#78D2FF]/35 bg-[#071E3E] shadow-2xl"
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <div>
                <h3 className="text-[16px] font-bold text-white">预约沁园专业水顾问</h3>
                <p className="text-[12px] text-[#9AC9EC]">
                  结合您的家庭方案，提供上门勘测与水路评估
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭预约窗口"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#B9D6EE] hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {submitted ? (
                <div className="py-6 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#68D8FF]/50 bg-[#168BFF]/25 text-[#8CE7FF]">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="text-[18px] font-bold text-white">预约信息已提交（演示记录）</h4>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#B9D6EE]">
                      已将您的家庭用水画像同步附带至预约单，您可在右上角「历史记录」中查看预约详情。
                    </p>
                  </div>

                  <div className="liquid-glass rounded-2xl p-4 text-left text-[13px] space-y-2">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8BB4D9]">服务类型</span>
                      <span className="font-medium text-white">{submitted.serviceType}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8BB4D9]">联系人</span>
                      <span className="font-medium text-white">
                        {submitted.name}（{submitted.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}）
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8BB4D9]">所在城市</span>
                      <span className="font-medium text-white">{submitted.city}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8BB4D9]">期望联系时间</span>
                      <span className="font-medium text-white">{submitted.preferredTime}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="cta-glow flex h-12 w-full items-center justify-center rounded-xl text-[14.5px] font-semibold text-white"
                  >
                    返回我的用水方案
                  </button>
                </div>
              ) : (
                <form id="consultant-booking-form" onSubmit={handleSubmit} className="space-y-4">
                  {/* 自动带入的家庭画像提示 */}
                  <div className="rounded-xl border border-[#68D8FF]/22 bg-[#051833]/75 px-3.5 py-2.5 text-[12px] text-[#B9D6EE]">
                    <span className="font-semibold text-[#7EE2FF]">将同步附带方案摘要：</span>
                    {profile.familySize || '未填人数'} · {profile.houseType || '普通住宅'} ·{' '}
                    {profile.houseArea || '面积待定'}
                  </div>

                  {/* 服务类型 */}
                  <div>
                    <label className="mb-2 block text-[12.5px] font-medium text-[#CFE8FF]">
                      选择预约服务
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {SERVICE_TYPES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setServiceType(st)}
                          className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-[13.5px] font-medium transition-all ${
                            serviceType === st
                              ? 'liquid-glass-active text-white'
                              : 'border border-white/12 bg-[#051833]/70 text-[#B9D6EE]'
                          }`}
                        >
                          <span>{st}</span>
                          <CalendarCheck2
                            className={`h-4 w-4 ${serviceType === st ? 'text-white' : 'text-[#68D8FF]/50'}`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-[12.5px] font-medium text-[#CFE8FF]">
                        您的称呼 *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="如：林女士 / 陈先生"
                        className="h-11 w-full rounded-xl border border-[#78D2FF]/25 bg-[#051833]/85 px-3 text-[13.5px] text-white placeholder:text-[#7BA3C9] focus:border-[#68D8FF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12.5px] font-medium text-[#CFE8FF]">
                        所在城市 *
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="如：上海市浦东新区"
                        className="h-11 w-full rounded-xl border border-[#78D2FF]/25 bg-[#051833]/85 px-3 text-[13.5px] text-white placeholder:text-[#7BA3C9] focus:border-[#68D8FF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[#CFE8FF]">
                      联系手机号 *
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={11}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="请输入 11 位手机号"
                      className="h-11 w-full rounded-xl border border-[#78D2FF]/25 bg-[#051833]/85 px-3.5 text-[14px] font-mono-num text-white placeholder:text-[#7BA3C9] focus:border-[#68D8FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[12.5px] font-medium text-[#CFE8FF]">
                      期望联系时段
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setPreferredTime(slot)}
                          className={`min-h-[40px] rounded-xl text-[13px] font-medium transition-all ${
                            preferredTime === slot
                              ? 'liquid-glass-active text-white'
                              : 'border border-white/12 bg-[#051833]/70 text-[#B9D6EE]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[#CFE8FF]">
                      补充说明（选填）
                    </label>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="例如：正在水电装修阶段、想先上门测水压与橱柜尺寸等"
                      className="w-full resize-none rounded-xl border border-[#78D2FF]/25 bg-[#051833]/85 px-3.5 py-2.5 text-[13.5px] text-white placeholder:text-[#7BA3C9] focus:border-[#68D8FF] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p className="text-[12.5px] font-medium text-rose-300">{error}</p>
                  )}

                  <p className="text-[11px] leading-relaxed text-[#7BA3C9]">
                    说明：当前为产品演示环境，提交的预约信息仅保存在本地浏览器记录中，不会外传或触发实际外呼。
                  </p>
                </form>
              )}
            </div>

            {!submitted && (
              <div className="border-t border-white/10 p-4 pb-safe">
                <button
                  type="submit"
                  form="consultant-booking-form"
                  className="cta-glow flex h-12 w-full items-center justify-center rounded-xl text-[14.5px] font-semibold text-white transition-transform"
                >
                  提交预约申请
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
