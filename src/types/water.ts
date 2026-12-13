export type EntryIntent = 'plan' | 'purifier' | 'whole-house';

export type AvatarMood = 'welcome' | 'thinking' | 'answering' | 'complete';

export type AppView = 'welcome' | 'chat' | 'analyzing' | 'solution';

export type ConversationStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface FamilyProfileData {
  familySize: string;
  houseType: string;
  houseArea: string;
  waterNeeds: string[];
  existingDevices: string[];
  budget: string;
  additionalNeeds: string;
}

export interface ChatMessageItem {
  id: string;
  role: 'ai' | 'user';
  content: string;
  timestamp: number;
  stepIndex?: ConversationStep;
  editableStep?: ConversationStep;
  isFreeChat?: boolean;
}

export type ProductVisualType =
  | 'prefilter'
  | 'ro-compact'
  | 'ro-flagship'
  | 'desktop-hot'
  | 'central-purifier'
  | 'central-softener';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  demoCode: string;
  name: string;
  category: 'prefilter' | 'terminal' | 'desktop' | 'central-purifier' | 'central-softener';
  categoryLabel: string;
  tagline: string;
  priceRange: string;
  suitableScenes: string[];
  suitableFamily: string;
  keySpecs: ProductSpec[];
  filtrationStages: string[];
  filterMaintenance: string;
  installNotes: string;
  visualType: ProductVisualType;
  isDemoData: true;
}

export interface ConfigRecommendationRow {
  scene: string;
  deviceType: string;
  priority: '核心建议' | '进阶选配' | '按需评估';
  note: string;
}

export interface ProductRecommendationItem {
  productId: string;
  reason: string;
  matchTag: string;
}

export type RoomId = 'kitchen' | 'living' | 'bathroom' | 'restroom' | 'laundry';

export interface RoomWaterPlan {
  roomId: RoomId;
  roomName: string;
  sceneTitle: string;
  recommendedDevice: string;
  waterPurpose: string;
  isPrimaryNeed: boolean;
  tips: string;
}

export interface WaterSolutionResult {
  source: 'gemini' | 'rule-engine';
  fallbackReason?: string;
  generatedAt: number;
  familySummary: string;
  demandAnalysis: string;
  scenarioInsights: string[];
  recommendedConfigs: ConfigRecommendationRow[];
  recommendedProducts: ProductRecommendationItem[];
  roomPlans: RoomWaterPlan[];
  maintenanceAdvice: string[];
  confirmationItems: string[];
  nextServiceSuggestions: string[];
  disclaimer: string;
}

export interface SavedSessionRecord {
  id: string;
  updatedAt: number;
  title: string;
  intent: EntryIntent;
  profile: FamilyProfileData;
  messages: ChatMessageItem[];
  currentStep: ConversationStep;
  completedSteps: ConversationStep[];
  solution: WaterSolutionResult | null;
}

export interface AppointmentBooking {
  id: string;
  name: string;
  phone: string;
  city: string;
  serviceType: '免费上门勘测' | '全屋净水定制设计' | '旧机评估与滤芯咨询';
  preferredTime: string;
  note: string;
  createdAt: number;
}
