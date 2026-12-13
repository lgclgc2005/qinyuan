import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Check, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AIAvatar } from './components/AIAvatar';
import { AnalysisAnimation } from './components/AnalysisAnimation';
import { BottomActionBar } from './components/BottomActionBar';
import { BottomTabBar, type MainTab } from './components/BottomTabBar';
import { ChatInput } from './components/ChatInput';
import { ChatMessage } from './components/ChatMessage';
import { ConsultantModal } from './components/ConsultantModal';
import { Header } from './components/Header';
import { HistoryDrawer } from './components/HistoryDrawer';
import { MultiSelectOptions } from './components/MultiSelectOptions';
import { QuickEditSheet } from './components/QuickEditSheet';
import { QuickOptions } from './components/QuickOptions';
import { WaterSolution } from './components/WaterSolution';
import { WelcomePanel } from './components/WelcomePanel';
import { BrandTechPage } from './components/pages/BrandTechPage';
import { HomePage, type SubPageRoute } from './components/pages/HomePage';
import { MyServicePage } from './components/pages/MyServicePage';
import { ProductCenterPage } from './components/pages/ProductCenterPage';
import { StoreLocatorPage } from './components/pages/StoreLocatorPage';
import { WholeHousePage } from './components/pages/WholeHousePage';
import { getQuestionByStep } from './data/questions';
import { generateWaterPlan, sendFreeChatMessage } from './services/aiService';
import type {
  AppView,
  AppointmentBooking,
  AvatarMood,
  ChatMessageItem,
  ConversationStep,
  EntryIntent,
  FamilyProfileData,
  SavedSessionRecord,
  WaterSolutionResult,
} from './types/water';
import {
  clearActiveDraft,
  deleteSessionHistoryItem,
  EMPTY_PROFILE,
  loadActiveDraft,
  loadBookings,
  loadSessionHistory,
  saveActiveDraft,
  saveBooking,
  upsertSessionHistory,
} from './utils/storage';

const NAV_STATE_KEY = 'qinyuan_ai_nav_state_v1';

const INTENT_OPENING: Record<EntryIntent, { userPrompt: string; aiIntro: string }> = {
  plan: {
    userPrompt: '我想规划家庭净水方案',
    aiIntro:
      '好的，很高兴为你规划专属的家庭智慧用水方案！接下来我会通过几个简短问题了解你的家庭情况，随时可以修改答案。',
  },
  purifier: {
    userPrompt: '我想了解适合我家的净水器',
    aiIntro:
      '没问题，为了帮你匹配更贴合饮水与厨房习惯的净水设备，我们先快速确认一下家庭基本情况。',
  },
  'whole-house': {
    userPrompt: '我想查看全屋净水方案',
    aiIntro:
      '全屋净水需要结合常住人数、户型面积与多空间用水点位来综合规划，我们先从家庭成员开始吧。',
  },
};

const STAGE_ITEMS: Array<{ label: string; minStep: ConversationStep; maxStep: ConversationStep }> = [
  { label: '家庭情况', minStep: 1, maxStep: 3 },
  { label: '用水需求', minStep: 4, maxStep: 4 },
  { label: '设备情况', minStep: 5, maxStep: 6 },
  { label: '方案生成', minStep: 7, maxStep: 7 },
];

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildSessionTitle(profile: FamilyProfileData, intent: EntryIntent): string {
  if (profile.familySize || profile.houseType) {
    return `${profile.familySize || '家庭'} · ${profile.houseType || '住宅'}${profile.houseArea ? `（${profile.houseArea}）` : ''}`;
  }
  if (intent === 'purifier') return '净水器选型咨询';
  if (intent === 'whole-house') return '全屋净水定制咨询';
  return '家庭净水规划会话';
}

function loadSavedNav(): { activeTab: MainTab; subPage: SubPageRoute | null } | null {
  try {
    const raw = window.sessionStorage.getItem(NAV_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { activeTab?: MainTab; subPage?: SubPageRoute | null };
    if (
      parsed.activeTab === 'home' ||
      parsed.activeTab === 'ai' ||
      parsed.activeTab === 'products' ||
      parsed.activeTab === 'my'
    ) {
      return { activeTab: parsed.activeTab, subPage: parsed.subPage ?? null };
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const initialDraft = useMemo(() => loadActiveDraft(), []);
  const initialNav = useMemo(() => loadSavedNav(), []);

  // 主导航 Tab 与子页面状态：首次打开进入「首页」，若有进行中的 AI 对话刷新时也会恢复
  const [activeTab, setActiveTab] = useState<MainTab>(() => {
    if (initialNav) return initialNav.activeTab;
    if (initialDraft && (initialDraft.view === 'chat' || initialDraft.view === 'solution')) {
      return 'ai';
    }
    return 'home';
  });
  const [subPage, setSubPage] = useState<SubPageRoute | null>(
    () => initialNav?.subPage ?? null,
  );

  // AI 水健康管家内部会话状态
  const [sessionId, setSessionId] = useState<string>(
    () => initialDraft?.sessionId ?? createId('session'),
  );
  const [aiView, setAiView] = useState<AppView>(() => {
    if (!initialDraft) return 'welcome';
    if (initialDraft.view === 'analyzing') return 'chat';
    return initialDraft.view;
  });
  const [intent, setIntent] = useState<EntryIntent>(() => initialDraft?.intent ?? 'plan');
  const [profile, setProfile] = useState<FamilyProfileData>(
    () => initialDraft?.profile ?? { ...EMPTY_PROFILE },
  );
  const [messages, setMessages] = useState<ChatMessageItem[]>(
    () => initialDraft?.messages ?? [],
  );
  const [currentStep, setCurrentStep] = useState<ConversationStep>(
    () => initialDraft?.currentStep ?? 1,
  );
  const [completedSteps, setCompletedSteps] = useState<ConversationStep[]>(
    () => initialDraft?.completedSteps ?? [],
  );
  const [solution, setSolution] = useState<WaterSolutionResult | null>(
    () => initialDraft?.solution ?? null,
  );

  const [multiDraft, setMultiDraft] = useState<string[]>(() => {
    if (initialDraft?.currentStep === 4) return initialDraft.profile.waterNeeds;
    if (initialDraft?.currentStep === 5) return initialDraft.profile.existingDevices;
    return [];
  });

  const [isAiTyping, setIsAiTyping] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [consultantOpen, setConsultantOpen] = useState(false);
  const [consultantNote, setConsultantNote] = useState('');
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const [historyRecords, setHistoryRecords] = useState<SavedSessionRecord[]>(() =>
    loadSessionHistory(),
  );
  const [bookings, setBookings] = useState<AppointmentBooking[]>(() => loadBookings());

  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // 持久化当前导航位置（便于刷新恢复当前页面）
  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        NAV_STATE_KEY,
        JSON.stringify({ activeTab, subPage }),
      );
    } catch {
      // Ignore
    }
  }, [activeTab, subPage]);

  // 自动将活跃 AI 会话持久化至 localStorage
  useEffect(() => {
    const hasProgress = messages.length > 0 || solution !== null || aiView !== 'welcome';
    if (!hasProgress) return;
    saveActiveDraft({
      sessionId,
      view: aiView,
      intent,
      profile,
      messages,
      currentStep,
      completedSteps,
      solution,
      updatedAt: Date.now(),
    });
  }, [sessionId, aiView, intent, profile, messages, currentStep, completedSteps, solution]);

  useEffect(() => {
    if (activeTab === 'ai' && !subPage && aiView === 'chat') {
      const id = window.setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, [messages.length, currentStep, isAiTyping, aiView, activeTab, subPage]);

  useEffect(() => {
    if (currentStep === 4) {
      setMultiDraft(profile.waterNeeds);
    } else if (currentStep === 5) {
      setMultiDraft(profile.existingDevices);
    }
  }, [currentStep, profile.waterNeeds, profile.existingDevices]);

  const currentQuestion = getQuestionByStep(currentStep);

  const activeAvatarMood: AvatarMood = useMemo(() => {
    if (aiView === 'analyzing' || isAiTyping) return 'thinking';
    if (aiView === 'solution') return 'complete';
    if (aiView === 'chat') return 'answering';
    return 'welcome';
  }, [aiView, isAiTyping]);

  // 导航辅助方法
  const handleSelectTab = useCallback((tab: MainTab) => {
    setSubPage(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSubPage = useCallback((page: SubPageRoute) => {
    setSubPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // 启动新的 AI 快捷流程
  const handleStartIntent = useCallback((selectedIntent: EntryIntent) => {
    const nextSessionId = createId('session');
    const opening = INTENT_OPENING[selectedIntent];
    const firstQ = getQuestionByStep(1);
    const now = Date.now();

    const presetNeeds =
      selectedIntent === 'purifier'
        ? ['日常直饮', '厨房烹饪用水']
        : selectedIntent === 'whole-house'
          ? ['全屋净水', '日常直饮', '洗漱和沐浴']
          : [];

    const freshProfile: FamilyProfileData = {
      ...EMPTY_PROFILE,
      waterNeeds: presetNeeds,
    };

    const initialMessages: ChatMessageItem[] = [
      { id: createId('msg'), role: 'user', content: opening.userPrompt, timestamp: now },
      { id: createId('msg'), role: 'ai', content: opening.aiIntro, timestamp: now + 1 },
      {
        id: createId('msg'),
        role: 'ai',
        content: firstQ.question,
        stepIndex: 1,
        timestamp: now + 2,
      },
    ];

    setSubPage(null);
    setActiveTab('ai');
    setSessionId(nextSessionId);
    setIntent(selectedIntent);
    setProfile(freshProfile);
    setMessages(initialMessages);
    setCurrentStep(1);
    setCompletedSteps([]);
    setSolution(null);
    setAiView('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAI = useCallback(
    (selectedIntent?: EntryIntent) => {
      if (selectedIntent) {
        handleStartIntent(selectedIntent);
        return;
      }
      setSubPage(null);
      setActiveTab('ai');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleStartIntent],
  );

  const handleResumeDraft = useCallback(() => {
    if (solution) {
      setAiView('solution');
    } else if (messages.length > 0) {
      setAiView('chat');
    } else {
      handleStartIntent('plan');
    }
  }, [solution, messages.length, handleStartIntent]);

  const advanceToStep = useCallback((nextStep: ConversationStep, ackText?: string) => {
    const nextQ = getQuestionByStep(nextStep);
    const now = Date.now();
    const toAppend: ChatMessageItem[] = [];
    if (ackText) {
      toAppend.push({
        id: createId('msg'),
        role: 'ai',
        content: ackText,
        timestamp: now,
      });
    }
    toAppend.push({
      id: createId('msg'),
      role: 'ai',
      content: nextQ.question,
      stepIndex: nextStep,
      timestamp: now + 1,
    });

    setCurrentStep(nextStep);
    setMessages((prev) => [...prev, ...toAppend]);
  }, []);

  const handleSingleSelect = useCallback(
    (value: string) => {
      const step = currentStep;
      const q = getQuestionByStep(step);
      const now = Date.now();

      const updatedProfile: FamilyProfileData = {
        ...profile,
        [q.field]: value,
      };
      setProfile(updatedProfile);
      setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));

      setMessages((prev) => [
        ...prev,
        {
          id: createId('msg'),
          role: 'user',
          content: value,
          editableStep: step,
          timestamp: now,
        },
      ]);

      if (step < 7) {
        const nextStep = (step + 1) as ConversationStep;
        const ackMap: Partial<Record<ConversationStep, string>> = {
          1: `已记下你家为 ${value} 常住。`,
          2: `了解，居住环境为「${value}」。`,
          3: `好的，面积约 ${value}。`,
          6:
            value === '已跳过'
              ? '没关系，我们先不限定具体预算，重点按家庭场景为你梳理优先级。'
              : `已记录你的参考预算：${value}。`,
        };
        advanceToStep(nextStep, ackMap[step]);
      }
    },
    [currentStep, profile, advanceToStep],
  );

  const handleMultiConfirm = useCallback(
    (values: string[]) => {
      if (values.length === 0) return;
      const step = currentStep;
      const q = getQuestionByStep(step);
      const now = Date.now();

      const updatedProfile: FamilyProfileData = {
        ...profile,
        [q.field]: values,
      };
      setProfile(updatedProfile);
      setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));

      setMessages((prev) => [
        ...prev,
        {
          id: createId('msg'),
          role: 'user',
          content: values.join('、'),
          editableStep: step,
          timestamp: now,
        },
      ]);

      if (step < 7) {
        const nextStep = (step + 1) as ConversationStep;
        const ackText =
          step === 4
            ? `好的，我将重点围绕「${values.join('、')}」来规划配置。`
            : `已了解现有设备情况（${values.join('、')}），会避免重复推荐。`;
        advanceToStep(nextStep, ackText);
      }
    },
    [currentStep, profile, advanceToStep],
  );

  const handleJumpToStep = useCallback((targetStep: ConversationStep) => {
    const q = getQuestionByStep(targetStep);
    setCurrentStep(targetStep);
    setMessages((prev) => [
      ...prev,
      {
        id: createId('msg'),
        role: 'ai',
        content: `没问题，我们重新调整这一项：${q.question}`,
        stepIndex: targetStep,
        timestamp: Date.now(),
      },
    ]);
  }, []);

  const handleStepBack = useCallback(() => {
    if (currentStep > 1) {
      handleJumpToStep((currentStep - 1) as ConversationStep);
    }
  }, [currentStep, handleJumpToStep]);

  const runPlanGeneration = useCallback(
    async (targetProfile: FamilyProfileData, currentMessages: ChatMessageItem[]) => {
      setSubPage(null);
      setActiveTab('ai');
      setAiView('analyzing');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const minAnimPromise = new Promise<void>((resolve) => {
        window.setTimeout(resolve, 2350);
      });

      const [result] = await Promise.all([
        generateWaterPlan(targetProfile, currentMessages),
        minAnimPromise,
      ]);

      setSolution(result.solution);
      setAiView('solution');

      const record: SavedSessionRecord = {
        id: sessionId,
        updatedAt: Date.now(),
        title: buildSessionTitle(targetProfile, intent),
        intent,
        profile: targetProfile,
        messages: currentMessages,
        currentStep: 7,
        completedSteps: [1, 2, 3, 4, 5, 6, 7],
        solution: result.solution,
      };
      setHistoryRecords(upsertSessionHistory(record));

      if (result.notice) {
        showToast(result.notice);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [sessionId, intent, showToast],
  );

  const handleSubmitFinalStep = useCallback(() => {
    const noteText = profile.additionalNeeds.trim();
    const nextMessages: ChatMessageItem[] = [
      ...messages,
      {
        id: createId('msg'),
        role: 'user',
        content: noteText || '暂无其他补充，请帮我生成家庭用水方案',
        editableStep: 7,
        timestamp: Date.now(),
      },
    ];
    setMessages(nextMessages);
    setCompletedSteps((prev) => (prev.includes(7) ? prev : [...prev, 7]));
    void runPlanGeneration(profile, nextMessages);
  }, [profile, messages, runPlanGeneration]);

  const handleSendFreeMessage = useCallback(
    async (text: string) => {
      const now = Date.now();
      const userMsg: ChatMessageItem = {
        id: createId('msg'),
        role: 'user',
        content: text,
        isFreeChat: true,
        timestamp: now,
      };

      const fromWelcome = aiView === 'welcome';
      const baseMessages = fromWelcome ? [userMsg] : [...messages, userMsg];
      if (fromWelcome) {
        setAiView('chat');
      }
      setMessages(baseMessages);
      setIsAiTyping(true);

      const response = await sendFreeChatMessage(text, profile, baseMessages);
      setIsAiTyping(false);

      const aiMsg: ChatMessageItem = {
        id: createId('msg'),
        role: 'ai',
        content: response.reply,
        isFreeChat: true,
        timestamp: Date.now(),
      };

      if (fromWelcome) {
        const firstQ = getQuestionByStep(1);
        setMessages([
          ...baseMessages,
          aiMsg,
          {
            id: createId('msg'),
            role: 'ai',
            content: `如果你想顺便获取完整家庭净水方案，${firstQ.question}`,
            stepIndex: 1,
            timestamp: Date.now() + 1,
          },
        ]);
        setCurrentStep(1);
      } else {
        setMessages((prev) => [...prev, aiMsg]);
      }

      if (response.notice && response.source === 'rule-engine') {
        showToast(response.notice);
      }
    },
    [aiView, messages, profile, showToast],
  );

  const handleApplyQuickEdit = useCallback(
    (updatedProfile: FamilyProfileData) => {
      setProfile(updatedProfile);
      const editSummaryMsg: ChatMessageItem = {
        id: createId('msg'),
        role: 'user',
        content: `已更新家庭需求：${updatedProfile.familySize || '未填'} · ${updatedProfile.houseType || '住宅'} · ${updatedProfile.houseArea || '面积待定'} · ${updatedProfile.waterNeeds.join('、') || '日常直饮'}`,
        timestamp: Date.now(),
      };
      const nextMessages = [...messages, editSummaryMsg];
      setMessages(nextMessages);
      void runPlanGeneration(updatedProfile, nextMessages);
    },
    [messages, runPlanGeneration],
  );

  const handleConfirmReset = useCallback(() => {
    clearActiveDraft();
    setSessionId(createId('session'));
    setIntent('plan');
    setProfile({ ...EMPTY_PROFILE });
    setMessages([]);
    setCurrentStep(1);
    setCompletedSteps([]);
    setMultiDraft([]);
    setSolution(null);
    setAiView('welcome');
    setResetConfirmOpen(false);
    showToast('已清空当前会话，可重新开始规划');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [showToast]);

  const handleHeaderBack = useCallback(() => {
    if (subPage) {
      setSubPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (activeTab === 'ai') {
      if (aiView === 'solution') {
        setAiView('chat');
        return;
      }
      if (aiView === 'chat' || aiView === 'analyzing') {
        setAiView('welcome');
        return;
      }
    }
    setActiveTab('home');
  }, [subPage, activeTab, aiView]);

  const handleRestoreHistoryRecord = useCallback((record: SavedSessionRecord) => {
    setSubPage(null);
    setActiveTab('ai');
    setSessionId(record.id);
    setIntent(record.intent);
    setProfile({ ...EMPTY_PROFILE, ...record.profile });
    setMessages(record.messages);
    setCurrentStep(record.currentStep);
    setCompletedSteps(record.completedSteps);
    setSolution(record.solution);
    setAiView(record.solution ? 'solution' : 'chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDeleteHistoryRecord = useCallback((id: string) => {
    setHistoryRecords(deleteSessionHistoryItem(id));
  }, []);

  const handleSaveBooking = useCallback(
    (booking: AppointmentBooking) => {
      setBookings(saveBooking(booking));
      showToast('预约信息已保存在本地历史记录中');
    },
    [showToast],
  );

  const openConsultantWithNote = useCallback((note = '') => {
    setConsultantNote(note);
    setConsultantOpen(true);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const latestAiMessageId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'ai') return messages[i].id;
    }
    return '';
  }, [messages]);

  const draftSummaryText = useMemo(() => {
    const parts = [profile.familySize, profile.houseType, profile.houseArea].filter(Boolean);
    return parts.length > 0 ? parts.join(' · ') : undefined;
  }, [profile]);

  // 判断当前页面是否为浅色冰雪主题（产品中心 & 门店与服务网点）
  const isLightPage = subPage === 'stores' || (!subPage && activeTab === 'products');
  const pageTheme: 'dark' | 'light' = isLightPage ? 'light' : 'dark';

  // 动态顶部标题与返回按钮判断
  const headerMeta = useMemo(() => {
    if (subPage === 'whole-house') {
      return {
        title: '全屋智慧用水',
        subtitle: undefined,
        showBack: true,
        showReset: false,
        showAiStatus: false,
      };
    }
    if (subPage === 'brand-tech') {
      return {
        title: '品牌与科技',
        subtitle: undefined,
        showBack: true,
        showReset: false,
        showAiStatus: false,
      };
    }
    if (subPage === 'stores') {
      return {
        title: '门店与服务网点',
        subtitle: '找到身边的沁园专业服务',
        showBack: true,
        showReset: false,
        showAiStatus: false,
      };
    }
    if (activeTab === 'products') {
      return {
        title: '产品中心',
        subtitle: undefined,
        showBack: false,
        showReset: false,
        showAiStatus: false,
      };
    }
    if (activeTab === 'my') {
      return {
        title: '智慧服务',
        subtitle: undefined,
        showBack: false,
        showReset: false,
        showAiStatus: false,
      };
    }
    if (activeTab === 'ai') {
      return {
        title: 'AI 水健康管家',
        subtitle: undefined,
        showBack: aiView !== 'welcome',
        showReset: aiView === 'chat' || aiView === 'solution',
        showAiStatus: aiView === 'welcome',
      };
    }
    return {
      title: '沁园智慧水生活',
      subtitle: undefined,
      showBack: false,
      showReset: false,
      showAiStatus: false,
    };
  }, [subPage, activeTab, aiView]);

  // 底部四栏菜单展示策略：首页、产品、我的、以及 AI 欢迎页常驻展示；在 AI 问答输入、分析中、方案页或子页面中隐藏以避免遮挡操作条
  const showBottomTabBar =
    !subPage &&
    (activeTab === 'home' ||
      activeTab === 'products' ||
      activeTab === 'my' ||
      (activeTab === 'ai' && aiView === 'welcome'));

  return (
    <div className="min-h-dvh w-full bg-[#030F21] flex justify-center">
      {/* 390px 手机端单列视口容器（适配 360px–430px 全屏，桌面端居中呈现原生 App 体验） */}
      <div
        className={`${
          isLightPage ? 'light-canvas' : 'ocean-canvas'
        } relative flex min-h-dvh w-full max-w-[430px] flex-col shadow-[0_0_80px_rgba(0,0,0,0.65)] sm:border-x sm:border-[#78D2FF]/15`}
      >
        <Header
          title={headerMeta.title}
          subtitle={headerMeta.subtitle}
          theme={pageTheme}
          showBack={headerMeta.showBack}
          showReset={headerMeta.showReset}
          showAiStatusBar={headerMeta.showAiStatus}
          historyCount={historyRecords.length + bookings.length}
          onBack={handleHeaderBack}
          onLogoClick={() => handleSelectTab('home')}
          onOpenHistory={() => setHistoryOpen(true)}
          onReset={() => setResetConfirmOpen(true)}
        />

        {/* 全局轻提示 Toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="fixed top-[84px] left-1/2 z-50 w-[calc(100%-32px)] max-w-[396px] -translate-x-1/2 rounded-xl border border-[#68D8FF]/45 bg-[#08244A]/95 px-3.5 py-2.5 text-[12.5px] leading-snug text-[#E4F4FF] shadow-xl backdrop-blur-md"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 主视图内容区 */}
        <main className="flex flex-1 flex-col">
          {/* 二级生态子页面 */}
          {subPage === 'whole-house' && (
            <WholeHousePage
              customRoomPlans={solution?.roomPlans}
              onStartWholeHouseAI={(nextIntent) => handleOpenAI(nextIntent ?? 'whole-house')}
              onBookDesign={(note) => openConsultantWithNote(note)}
            />
          )}

          {subPage === 'brand-tech' && (
            <BrandTechPage
              onOpenProducts={() => handleSelectTab('products')}
              onOpenWholeHouse={() => handleOpenSubPage('whole-house')}
              onOpenAI={(nextIntent) => handleOpenAI(nextIntent ?? 'plan')}
              onBookContact={() => openConsultantWithNote('联系沁园官方顾问咨询产品与合作')}
            />
          )}

          {subPage === 'stores' && (
            <StoreLocatorPage
              onOpenAI={(nextIntent) => handleOpenAI(nextIntent ?? 'plan')}
              onBookStore={(note) => openConsultantWithNote(note)}
            />
          )}

          {/* 一级 Tab：首页 */}
          {!subPage && activeTab === 'home' && (
            <HomePage
              onOpenAI={handleOpenAI}
              onOpenProducts={() => handleSelectTab('products')}
              onOpenMyService={() => handleSelectTab('my')}
              onOpenSubPage={handleOpenSubPage}
            />
          )}

          {/* 一级 Tab：产品中心 */}
          {!subPage && activeTab === 'products' && (
            <ProductCenterPage
              onOpenAI={handleOpenAI}
              onBookProduct={(note) => openConsultantWithNote(note)}
            />
          )}

          {/* 一级 Tab：我的 / 智慧服务 */}
          {!subPage && activeTab === 'my' && (
            <MyServicePage
              historyCount={historyRecords.length}
              bookingCount={bookings.length}
              onOpenHistory={() => setHistoryOpen(true)}
              onOpenStores={() => handleOpenSubPage('stores')}
              onOpenAI={handleOpenAI}
              onBookService={(note) => openConsultantWithNote(note)}
            />
          )}

          {/* 一级 Tab：AI 水健康管家（完整欢迎 -> 多轮对话 -> 分析 -> 方案闭环） */}
          {!subPage && activeTab === 'ai' && (
            <>
              {aiView === 'welcome' && (
                <>
                  <div className="flex-1">
                    <WelcomePanel
                      hasSavedDraft={messages.length > 0 || solution !== null}
                      hasSavedSolution={solution !== null}
                      draftSummaryText={draftSummaryText}
                      onStartIntent={handleStartIntent}
                      onResumeDraft={handleResumeDraft}
                    />
                  </div>
                  <ChatInput
                    mode="free-chat"
                    isSending={isAiTyping}
                    onSendFreeMessage={handleSendFreeMessage}
                  />
                </>
              )}

              {aiView === 'chat' && (
                <>
                  {/* 顶部横向四阶段胶囊进度条 + 悬浮 3D 水精灵在线条（复刻参考图 4） */}
                  <div className="border-b border-white/8 bg-[#072044]/75 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-1 overflow-x-auto">
                      {STAGE_ITEMS.map((stage, idx) => {
                        const isCurrent =
                          currentStep >= stage.minStep && currentStep <= stage.maxStep;
                        const isDone = currentStep > stage.maxStep;
                        return (
                          <div key={stage.label} className="flex items-center gap-1 shrink-0">
                            {idx > 0 && (
                              <span
                                aria-hidden="true"
                                className="text-[11px] text-[#7BA3C9]"
                              >
                                →
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all whitespace-nowrap ${
                                isCurrent
                                  ? 'icy-pill-glow'
                                  : isDone
                                    ? 'border border-[#7EE2FF]/50 bg-[#14447A]/80 text-[#A4EAFF]'
                                    : 'border border-white/15 bg-[#0A274D]/75 text-[#8FB4D8]'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isCurrent
                                    ? 'bg-[#1274E8]'
                                    : isDone
                                      ? 'bg-[#68D8FF]'
                                      : 'border border-[#7BA3C9]'
                                }`}
                              />
                              {stage.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 顶部 3D AI 水精灵在线状态条 */}
                  <div className="flex items-center justify-center gap-3 px-4 pt-3 pb-1">
                    <div className="relative h-16 w-16 shrink-0">
                      <img
                        src="/assets/extracted/ai_spirit_chat.jpg"
                        alt="AI 水精灵"
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded-full object-cover shadow-[0_0_24px_rgba(104,216,255,0.45)] animate-float-slow"
                        style={{
                          maskImage: 'radial-gradient(circle, black 58%, transparent 78%)',
                          WebkitMaskImage: 'radial-gradient(circle, black 58%, transparent 78%)',
                        }}
                      />
                    </div>
                    <div className="liquid-glass flex items-center justify-between gap-2 rounded-full px-4 py-2.5 flex-1 min-w-0">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[13px] font-bold text-white">
                          <span className="h-2 w-2 rounded-full bg-[#3DF0B6] shadow-[0_0_8px_#3DF0B6]" />
                          <span>AI 水精灵 · 在线</span>
                          <span className="font-mono-num text-[11px] font-normal text-[#8CE7FF]">
                            {currentStep}/7
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#B9D6EE] truncate">
                          正在为您规划全屋智慧用水系统
                        </p>
                      </div>
                      {solution && (
                        <button
                          type="button"
                          onClick={() => setAiView('solution')}
                          className="shrink-0 rounded-full border border-[#7EE2FF]/50 bg-[#168BFF]/25 px-2.5 py-1 text-[11px] font-semibold text-[#A4EAFF]"
                        >
                          看方案
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 space-y-3.5 px-3.5 pt-4 pb-6">
                    {messages.map((msg) => (
                      <ChatMessage
                        key={msg.id}
                        message={msg}
                        isLatestAI={msg.id === latestAiMessageId}
                        onEditStep={handleJumpToStep}
                      />
                    ))}

                    {isAiTyping && (
                      <div className="flex items-center gap-2.5 pl-1 text-[13px] text-[#9AC9EC]">
                        <AIAvatar mood="thinking" size="xs" />
                        <span className="liquid-glass inline-flex items-center gap-2 rounded-2xl px-3.5 py-2">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#68D8FF]" />
                          AI 水精灵正在思考回复……
                        </span>
                      </div>
                    )}

                    {!isAiTyping && currentQuestion.type === 'single' && currentQuestion.options && (
                      <QuickOptions
                        options={currentQuestion.options}
                        selectedValue={profile[currentQuestion.field] as string}
                        helperText={currentQuestion.helperText}
                        canGoBack={currentStep > 1}
                        skippable={currentQuestion.skippable}
                        onSelect={handleSingleSelect}
                        onBack={handleStepBack}
                        onSkip={() => handleSingleSelect('已跳过')}
                      />
                    )}

                    {!isAiTyping && currentQuestion.type === 'multi' && currentQuestion.options && (
                      <MultiSelectOptions
                        options={currentQuestion.options}
                        selectedValues={multiDraft}
                        exclusiveOptions={currentQuestion.exclusiveOptions}
                        helperText={currentQuestion.helperText}
                        confirmLabel={currentStep === 4 ? '确认用水场景' : '确认现有设备'}
                        canGoBack={currentStep > 1}
                        onChange={setMultiDraft}
                        onConfirm={handleMultiConfirm}
                        onBack={handleStepBack}
                      />
                    )}

                    {!isAiTyping && currentQuestion.type === 'text' && (
                      <div className="pl-11 pr-1">
                        <div className="rounded-xl border border-[#68D8FF]/25 bg-[#08244A]/65 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#B9D6EE]">
                          <div className="flex items-center gap-1.5 font-medium text-[#8CE7FF]">
                            <Check className="h-3.5 w-3.5" />
                            基础需求已收集完成
                          </div>
                          <p className="mt-1">
                            请在下方补充你的特别关注点（也可直接点选快捷标签或留空），然后点击「生成我的家庭用水方案」。
                          </p>
                        </div>
                      </div>
                    )}

                    <div ref={chatBottomRef} className="h-2" />
                  </div>

                  {currentStep === 7 ? (
                    <ChatInput
                      mode="final-notes"
                      notesValue={profile.additionalNeeds}
                      quickSuggestions={currentQuestion.quickSuggestions}
                      onNotesChange={(val) =>
                        setProfile((prev) => ({ ...prev, additionalNeeds: val }))
                      }
                      onBackStep={handleStepBack}
                      onGeneratePlan={handleSubmitFinalStep}
                    />
                  ) : (
                    <ChatInput
                      mode="free-chat"
                      isSending={isAiTyping}
                      onSendFreeMessage={handleSendFreeMessage}
                    />
                  )}
                </>
              )}

              {aiView === 'analyzing' && (
                <AnalysisAnimation
                  familySummaryHint={`${profile.familySize || '家庭'} · ${profile.houseType || '住宅'} · ${profile.houseArea || '常规面积'}`}
                />
              )}

              {aiView === 'solution' && solution && (
                <>
                  <div className="flex-1">
                    <WaterSolution
                      profile={profile}
                      solution={solution}
                      onEditRequirements={() => setQuickEditOpen(true)}
                      onRegenerate={() => void runPlanGeneration(profile, messages)}
                      onResetAll={() => setResetConfirmOpen(true)}
                      onBookConsultant={(note) => openConsultantWithNote(note ?? '')}
                      onOpenAI={handleOpenAI}
                    />
                  </div>

                  <BottomActionBar
                    onEditRequirements={() => setQuickEditOpen(true)}
                    onViewProducts={() => scrollToSection('section-products')}
                    onBookConsultant={() =>
                      openConsultantWithNote('预约咨询个性化家庭智慧用水方案及上门勘测')
                    }
                  />
                </>
              )}
            </>
          )}
        </main>

        {/* 移动端原生底部四栏导航：首页 / AI 顾问 / 产品 / 我的 */}
        {showBottomTabBar && (
          <BottomTabBar
            activeTab={activeTab}
            theme={pageTheme}
            onSelectTab={handleSelectTab}
            aiHasActivePlan={solution !== null}
          />
        )}

        {/* 历史方案与预约抽屉 */}
        <HistoryDrawer
          open={historyOpen}
          records={historyRecords}
          bookings={bookings}
          onClose={() => setHistoryOpen(false)}
          onSelectRecord={handleRestoreHistoryRecord}
          onDeleteRecord={handleDeleteHistoryRecord}
          onStartNew={() => handleStartIntent('plan')}
        />

        {/* 修改家庭需求抽屉 */}
        <QuickEditSheet
          open={quickEditOpen}
          profile={profile}
          onClose={() => setQuickEditOpen(false)}
          onApplyAndRegenerate={handleApplyQuickEdit}
        />

        {/* 预约沁园专业顾问抽屉 */}
        <ConsultantModal
          open={consultantOpen}
          profile={profile}
          initialNote={consultantNote}
          onClose={() => setConsultantOpen(false)}
          onSubmitBooking={handleSaveBooking}
        />

        {/* 清空重来确认弹窗 */}
        <AnimatePresence>
          {resetConfirmOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setResetConfirmOpen(false)}
                className="absolute inset-0 bg-[#020A18]/78 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                className="relative z-10 w-full max-w-[330px] rounded-2xl border border-[#78D2FF]/35 bg-[#082246] p-5 shadow-2xl"
              >
                <div className="flex items-center gap-2.5 text-white">
                  <AlertTriangle className="h-5 w-5 text-[#68D8FF]" />
                  <h3 className="text-[16px] font-bold">清空当前对话并重新开始？</h3>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-[#B9D6EE]">
                  当前正在进行的填写内容将被清空，已生成的历史方案仍保留在右上角历史记录中。
                </p>
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(false)}
                    className="h-11 rounded-xl border border-white/15 bg-white/6 text-[13.5px] font-medium text-[#D6ECFF] hover:bg-white/10"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="cta-glow h-11 rounded-xl text-[13.5px] font-semibold text-white"
                  >
                    确认重新开始
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
