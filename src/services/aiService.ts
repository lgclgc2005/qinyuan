import { generateLocalChatReply, generateLocalWaterSolution } from './ruleEngine';
import { validateWaterSolutionPayload } from './solutionSchema';
import type { ChatMessageItem, FamilyProfileData, WaterSolutionResult } from '../types/water';

export interface PlanGenerationResponse {
  solution: WaterSolutionResult;
  notice?: string;
}

export interface ChatReplyResponse {
  reply: string;
  source: 'gemini' | 'rule-engine';
  notice?: string;
}

/**
 * 独立 AI 服务层：
 * 优先调用后端 /api/ai/* 接口（使用服务端安全管理的 GEMINI_API_KEY）；
 * 当未配置密钥、接口不可用或结构化校验失败时，透明降级至本地规则引擎并明确告知当前为演示模式。
 */
export async function generateWaterPlan(
  profile: FamilyProfileData,
  conversationHistory: ChatMessageItem[],
): Promise<PlanGenerationResponse> {
  try {
    const response = await fetch('/api/ai/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profile,
        conversationHistory: conversationHistory.slice(-12).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    const payload = await response.json().catch(() => null);

    if (response.ok && payload && payload.source === 'gemini' && payload.data) {
      const validation = validateWaterSolutionPayload(payload.data);
      if (validation.valid && validation.data) {
        return {
          solution: {
            ...validation.data,
            source: 'gemini',
            generatedAt: Date.now(),
          },
        };
      }

      const fallback = generateLocalWaterSolution(
        profile,
        'AI 返回数据未通过结构化校验，已切换至本地演示规则引擎。',
      );
      return {
        solution: fallback,
        notice: 'AI 结构化校验未通过，已切换为演示模式规则引擎生成方案。',
      };
    }

    const reason =
      payload?.code === 'API_KEY_NOT_CONFIGURED'
        ? '当前环境未配置大模型 API 密钥，已自动启用演示模式（本地规则引擎）。'
        : payload?.error
          ? `AI 服务暂不可用（${payload.error}），已启用演示模式（本地规则引擎）。`
          : 'AI 服务响应异常，已启用演示模式（本地规则引擎）。';

    return {
      solution: generateLocalWaterSolution(profile, reason),
      notice: reason,
    };
  } catch {
    const reason = '网络连接或服务端接口暂不可达，已切换至演示模式（本地规则引擎）。';
    return {
      solution: generateLocalWaterSolution(profile, reason),
      notice: reason,
    };
  }
}

export async function sendFreeChatMessage(
  message: string,
  profile: FamilyProfileData,
  conversationHistory: ChatMessageItem[],
): Promise<ChatReplyResponse> {
  try {
    const response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        profile,
        conversationHistory: conversationHistory.slice(-8).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    const payload = await response.json().catch(() => null);

    if (response.ok && payload && typeof payload.reply === 'string' && payload.reply.trim()) {
      return {
        reply: payload.reply.trim(),
        source: payload.source === 'gemini' ? 'gemini' : 'rule-engine',
      };
    }

    const fallback = generateLocalChatReply(message, profile);
    return {
      reply: fallback.reply,
      source: 'rule-engine',
      notice: payload?.error || '当前处于演示问答模式',
    };
  } catch {
    const fallback = generateLocalChatReply(message, profile);
    return {
      reply: fallback.reply,
      source: 'rule-engine',
      notice: '网络暂不可用，已使用本地演示助手回复',
    };
  }
}
