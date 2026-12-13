import type { ConversationStep } from '../types/water';

export interface QuestionDefinition {
  step: ConversationStep;
  stageLabel: string;
  field:
    | 'familySize'
    | 'houseType'
    | 'houseArea'
    | 'waterNeeds'
    | 'existingDevices'
    | 'budget'
    | 'additionalNeeds';
  question: string;
  helperText?: string;
  type: 'single' | 'multi' | 'text';
  skippable?: boolean;
  options?: string[];
  exclusiveOptions?: string[];
  quickSuggestions?: string[];
}

export const CONVERSATION_STEPS: QuestionDefinition[] = [
  {
    step: 1,
    stageLabel: '家庭情况',
    field: 'familySize',
    question: '首先，我想了解一下，你家通常有几位家庭成员？',
    helperText: '家庭常住人数会影响每日饮水量与建议通量配置。',
    type: 'single',
    options: ['1 人', '2 人', '3 人', '4 人', '5 人及以上'],
  },
  {
    step: 2,
    stageLabel: '家庭情况',
    field: 'houseType',
    question: '你家的居住环境是怎样的？',
    helperText: '不同户型的管路布局与安装空间条件各有特点。',
    type: 'single',
    options: ['普通住宅', '大平层', '别墅', '公寓', '其他'],
  },
  {
    step: 3,
    stageLabel: '家庭情况',
    field: 'houseArea',
    question: '大约有多大的居住面积呢？',
    helperText: '居住面积有助于评估用水点位数量及是否适合全屋配置。',
    type: 'single',
    options: ['60㎡ 以下', '60–100㎡', '100–150㎡', '150–200㎡', '200㎡ 以上'],
  },
  {
    step: 4,
    stageLabel: '用水需求',
    field: 'waterNeeds',
    question: '你最希望改善家里的哪些用水场景？',
    helperText: '支持多选，勾选后点击底部按钮确认。',
    type: 'multi',
    options: [
      '日常直饮',
      '厨房烹饪用水',
      '洗漱和沐浴',
      '洗衣及生活用水',
      '全屋净水',
      '多种场景都需要',
    ],
  },
  {
    step: 5,
    stageLabel: '设备与预算',
    field: 'existingDevices',
    question: '你家目前安装了哪些净水设备？',
    helperText: '可多选已有设备，避免重复推荐；若未安装请直接选择。',
    type: 'multi',
    options: [
      '没有安装',
      '已安装厨下净水器',
      '已安装前置过滤器',
      '已安装中央净水设备',
      '已有多种净水设备',
      '不太清楚',
    ],
    exclusiveOptions: ['没有安装', '不太清楚'],
  },
  {
    step: 6,
    stageLabel: '设备与预算',
    field: 'budget',
    question: '对于家庭净水设备，你目前考虑的预算是多少？',
    helperText: '预算将帮助我合理排定设备优先级，也可暂时跳过。',
    type: 'single',
    skippable: true,
    options: [
      '1000 元以内',
      '1000–3000 元',
      '3000–5000 元',
      '5000–10000 元',
      '10000 元以上',
      '暂时不确定',
    ],
  },
  {
    step: 7,
    stageLabel: '补充偏好',
    field: 'additionalNeeds',
    question: '还有什么特别关注的地方？可以告诉我。',
    helperText: '可点选下方常见关注点，或直接输入补充说明，也可以直接生成方案。',
    type: 'text',
    quickSuggestions: [
      '希望减少换滤芯的麻烦',
      '家里有老人和孩子',
      '希望安装简单',
      '想要整套全屋净水系统',
    ],
  },
];

export function getQuestionByStep(step: ConversationStep): QuestionDefinition {
  return CONVERSATION_STEPS.find((q) => q.step === step) ?? CONVERSATION_STEPS[0];
}
