import { QINYUAN_DEMO_PRODUCTS } from '../data/products';
import type {
  ConfigRecommendationRow,
  ProductRecommendationItem,
  RoomId,
  RoomWaterPlan,
  WaterSolutionResult,
} from '../types/water';

const VALID_PRODUCT_IDS = new Set(QINYUAN_DEMO_PRODUCTS.map((p) => p.id));
const REQUIRED_ROOMS: RoomId[] = ['kitchen', 'living', 'bathroom', 'restroom', 'laundry'];
const VALID_PRIORITIES = new Set(['核心建议', '进阶选配', '按需评估']);

export interface ValidationOutcome {
  valid: boolean;
  errors: string[];
  data?: Omit<WaterSolutionResult, 'source' | 'generatedAt' | 'fallbackReason'>;
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((item) => isNonEmptyString(item));
}

/**
 * 严格的 JSON Schema 结构校验器，确保 AI 接口或规则引擎返回的方案字段完整且产品/房间引用合法。
 */
export function validateWaterSolutionPayload(raw: unknown): ValidationOutcome {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object') {
    return { valid: false, errors: ['Payload must be a JSON object'] };
  }

  const obj = raw as Record<string, unknown>;

  if (!isNonEmptyString(obj.familySummary)) errors.push('Missing familySummary');
  if (!isNonEmptyString(obj.demandAnalysis)) errors.push('Missing demandAnalysis');
  if (!isStringArray(obj.scenarioInsights) || obj.scenarioInsights.length === 0) {
    errors.push('Missing scenarioInsights array');
  }

  const configs: ConfigRecommendationRow[] = [];
  if (!Array.isArray(obj.recommendedConfigs) || obj.recommendedConfigs.length === 0) {
    errors.push('Missing recommendedConfigs');
  } else {
    for (const item of obj.recommendedConfigs) {
      if (!item || typeof item !== 'object') {
        errors.push('Invalid config row');
        continue;
      }
      const row = item as Record<string, unknown>;
      if (!isNonEmptyString(row.scene) || !isNonEmptyString(row.deviceType) || !isNonEmptyString(row.note)) {
        errors.push('Incomplete config row fields');
        continue;
      }
      const priority = VALID_PRIORITIES.has(String(row.priority))
        ? (String(row.priority) as ConfigRecommendationRow['priority'])
        : '按需评估';
      configs.push({
        scene: row.scene.trim(),
        deviceType: row.deviceType.trim(),
        priority,
        note: row.note.trim(),
      });
    }
  }

  const products: ProductRecommendationItem[] = [];
  if (!Array.isArray(obj.recommendedProducts) || obj.recommendedProducts.length === 0) {
    errors.push('Missing recommendedProducts');
  } else {
    const seen = new Set<string>();
    for (const item of obj.recommendedProducts) {
      if (!item || typeof item !== 'object') continue;
      const p = item as Record<string, unknown>;
      if (isNonEmptyString(p.productId) && VALID_PRODUCT_IDS.has(p.productId) && !seen.has(p.productId)) {
        seen.add(p.productId);
        products.push({
          productId: p.productId,
          reason: isNonEmptyString(p.reason) ? p.reason.trim() : '结合您的家庭用水场景匹配建议。',
          matchTag: isNonEmptyString(p.matchTag) ? p.matchTag.trim() : '场景匹配',
        });
      }
    }
    if (products.length === 0) {
      errors.push('No valid catalog productIds matched');
    }
  }

  const roomPlans: RoomWaterPlan[] = [];
  if (!Array.isArray(obj.roomPlans)) {
    errors.push('Missing roomPlans');
  } else {
    const roomMap = new Map<RoomId, RoomWaterPlan>();
    for (const item of obj.roomPlans) {
      if (!item || typeof item !== 'object') continue;
      const r = item as Record<string, unknown>;
      if (
        isNonEmptyString(r.roomId) &&
        REQUIRED_ROOMS.includes(r.roomId as RoomId) &&
        isNonEmptyString(r.roomName) &&
        isNonEmptyString(r.recommendedDevice)
      ) {
        roomMap.set(r.roomId as RoomId, {
          roomId: r.roomId as RoomId,
          roomName: r.roomName.trim(),
          sceneTitle: isNonEmptyString(r.sceneTitle) ? r.sceneTitle.trim() : `${r.roomName}用水场景`,
          recommendedDevice: r.recommendedDevice.trim(),
          waterPurpose: isNonEmptyString(r.waterPurpose) ? r.waterPurpose.trim() : '日常家庭用水改善',
          isPrimaryNeed: Boolean(r.isPrimaryNeed),
          tips: isNonEmptyString(r.tips) ? r.tips.trim() : '具体安装位置需结合水路与空间现场确认。',
        });
      }
    }
    for (const requiredRoom of REQUIRED_ROOMS) {
      const found = roomMap.get(requiredRoom);
      if (!found) {
        errors.push(`Missing roomPlan for ${requiredRoom}`);
      } else {
        roomPlans.push(found);
      }
    }
  }

  if (!isStringArray(obj.maintenanceAdvice) || obj.maintenanceAdvice.length === 0) {
    errors.push('Missing maintenanceAdvice');
  }
  if (!isStringArray(obj.confirmationItems) || obj.confirmationItems.length === 0) {
    errors.push('Missing confirmationItems');
  }
  if (!isStringArray(obj.nextServiceSuggestions) || obj.nextServiceSuggestions.length === 0) {
    errors.push('Missing nextServiceSuggestions');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    data: {
      familySummary: (obj.familySummary as string).trim(),
      demandAnalysis: (obj.demandAnalysis as string).trim(),
      scenarioInsights: (obj.scenarioInsights as string[]).map((s) => s.trim()),
      recommendedConfigs: configs,
      recommendedProducts: products,
      roomPlans,
      maintenanceAdvice: (obj.maintenanceAdvice as string[]).map((s) => s.trim()),
      confirmationItems: (obj.confirmationItems as string[]).map((s) => s.trim()),
      nextServiceSuggestions: (obj.nextServiceSuggestions as string[]).map((s) => s.trim()),
      disclaimer: isNonEmptyString(obj.disclaimer)
        ? obj.disclaimer.trim()
        : '本方案基于您提供的家庭信息与演示产品资料生成，属于家庭用水规划参考，不构成专业水质实验室检测结果。具体设备选型需结合当地水质、水压及安装环境进一步确认。',
    },
  };
}
