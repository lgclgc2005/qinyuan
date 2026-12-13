import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// 可供大模型引用的沁园演示产品清单（与前端产品资料库保持一致）
const CATALOG_SUMMARY = [
  {
    id: 'qy-demo-prefilter',
    name: '沁园入户前置过滤设备（演示配置）',
    category: '入户前置过滤',
    priceRange: '参考区间 ¥500–¥1,000（演示）',
    suitableScenes: ['全屋前置过滤', '洗衣及生活用水', '厨房烹饪用水'],
  },
  {
    id: 'qy-demo-ro-compact',
    name: '沁园厨下直饮净水器 · 紧凑型（演示配置）',
    category: '厨下末端直饮',
    priceRange: '参考区间 ¥1,500–¥2,800（演示）',
    suitableScenes: ['日常直饮', '厨房烹饪用水'],
  },
  {
    id: 'qy-demo-ro-flagship',
    name: '沁园厨下大通量智慧净水器（演示配置）',
    category: '厨下大通量直饮',
    priceRange: '参考区间 ¥2,800–¥4,800（演示）',
    suitableScenes: ['日常直饮', '厨房烹饪用水', '全屋净水'],
  },
  {
    id: 'qy-demo-desktop-hot',
    name: '沁园台式净饮一体机（演示配置）',
    category: '免安装台式净饮',
    priceRange: '参考区间 ¥1,200–¥2,600（演示）',
    suitableScenes: ['日常直饮'],
  },
  {
    id: 'qy-demo-central-purifier',
    name: '沁园全屋中央净水机（演示配置）',
    category: '全屋中央净水',
    priceRange: '参考区间 ¥4,500–¥8,500（演示）',
    suitableScenes: ['洗漱和沐浴', '洗衣及生活用水', '全屋净水'],
  },
  {
    id: 'qy-demo-central-softener',
    name: '沁园全屋中央软水机（演示配置）',
    category: '全屋中央软水',
    priceRange: '参考区间 ¥5,500–¥10,000+（演示）',
    suitableScenes: ['洗漱和沐浴', '洗衣及生活用水', '全屋净水'],
  },
];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const PLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    familySummary: {
      type: Type.STRING,
      description: '一句话精炼概括该家庭的人数、户型面积、主要用水场景与预算情况。',
    },
    demandAnalysis: {
      type: Type.STRING,
      description: '120–220字的个性化家庭用水需求分析，必须紧扣用户真实填写的信息与补充关注，不得编造水质检测结果。',
    },
    scenarioInsights: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2–4条针对该家庭不同用水场景的具体洞察建议。',
    },
    recommendedConfigs: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          scene: { type: Type.STRING, description: '使用场景名称，如日常直饮、厨房烹饪用水、全屋前置过滤、全屋多场景生活用水' },
          deviceType: { type: Type.STRING, description: '建议设备类型' },
          priority: {
            type: Type.STRING,
            description: '必须为「核心建议」「进阶选配」「按需评估」三者之一',
          },
          note: { type: Type.STRING, description: '结合该家庭条件的简短说明，不得虚构过滤数据' },
        },
        required: ['scene', 'deviceType', 'priority', 'note'],
      },
      description: '3–4条结构化净水配置建议表。',
    },
    recommendedProducts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          productId: {
            type: Type.STRING,
            description: '必须严格从提供的产品资料库 id 中选择，禁止编造新 id',
          },
          matchTag: { type: Type.STRING, description: '4–8字简短匹配标签' },
          reason: { type: Type.STRING, description: '结合该用户家庭人数、户型、需求或补充关注的推荐理由' },
        },
        required: ['productId', 'matchTag', 'reason'],
      },
      description: '2–4款最匹配的演示产品推荐。',
    },
    roomPlans: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          roomId: {
            type: Type.STRING,
            description: '必须完整覆盖以下5个值之一：kitchen, living, bathroom, restroom, laundry',
          },
          roomName: { type: Type.STRING, description: '房间中文名：厨房、客厅、浴室、卫生间、洗衣区' },
          sceneTitle: { type: Type.STRING, description: '该空间用水主题标题' },
          recommendedDevice: { type: Type.STRING, description: '该空间建议配置的设备类型' },
          waterPurpose: { type: Type.STRING, description: '该空间主要用水用途' },
          isPrimaryNeed: { type: Type.BOOLEAN, description: '是否属于该用户当前优先关注场景' },
          tips: { type: Type.STRING, description: '该空间安装或使用注意事项' },
        },
        required: ['roomId', 'roomName', 'sceneTitle', 'recommendedDevice', 'waterPurpose', 'isPrimaryNeed', 'tips'],
      },
      description: '必须包含 kitchen, living, bathroom, restroom, laundry 共5个房间的用水方案。',
    },
    maintenanceAdvice: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3条务实的设备管理与滤芯维护提醒。',
    },
    confirmationItems: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3–4条在购买与安装前需要进一步确认的水源、水压、空间或参数事项。',
    },
    nextServiceSuggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2–3条后续服务与咨询行动建议。',
    },
    disclaimer: {
      type: Type.STRING,
      description: '明确声明本方案为 AI 家庭用水配置建议，不构成专业水质检测结果，且产品资料为演示参考数据。',
    },
  },
  required: [
    'familySummary',
    'demandAnalysis',
    'scenarioInsights',
    'recommendedConfigs',
    'recommendedProducts',
    'roomPlans',
    'maintenanceAdvice',
    'confirmationItems',
    'nextServiceSuggestions',
    'disclaimer',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const aiConfigured = Boolean(getGeminiClient());
    res.json({ ok: true, aiConfigured });
  });

  app.post('/api/ai/plan', async (req, res) => {
    const { profile, conversationHistory } = req.body ?? {};
    if (!profile || typeof profile !== 'object') {
      res.status(400).json({ error: '缺少家庭画像数据' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_NOT_CONFIGURED',
        error: '服务端未配置 GEMINI_API_KEY',
      });
      return;
    }

    try {
      const systemInstruction = `你是「沁园 AI 水健康管家（Qinyuan AI Water Assistant）」，一名专业、严谨、友善的家庭智慧水生活顾问。
核心守则：
1. 严禁将你的配置建议伪装成专业水质检测结果或实验室检测报告。
2. 严禁编造真实未公开产品型号、过滤精度微米数字、去除率百分比、权威认证编号或健康疗效承诺。
3. 只能从下面提供的演示产品资料库中选择 productId，并在文案中保持客观克制，提醒用户结合当地水源、水压、橱柜空间和官方参数进一步确认。
4. 内容必须针对用户填写的家庭人数、房屋类型、房屋面积、用水场景、现有设备（避免重复推荐已安装设备）、预算及补充需求做到高度差异化。
5. roomPlans 数组必须不多不少包含 kitchen、living、bathroom、restroom、laundry 全部5个房间。
6. 全部使用自然流畅的简体中文回复。`;

      const prompt = JSON.stringify(
        {
          familyProfile: profile,
          recentConversation: Array.isArray(conversationHistory) ? conversationHistory : [],
          availableDemoProducts: CATALOG_SUMMARY,
        },
        null,
        2,
      );

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `请根据以下家庭用水需求与演示产品资料库，生成结构化的个性化家庭智慧用水方案 JSON：\n${prompt}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: PLAN_RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'AI 未返回有效内容' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        source: 'gemini',
        data: parsed,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI 接口调用失败';
      console.error('[API /api/ai/plan error]:', msg);
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    const { message, profile, conversationHistory } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: '消息内容不能为空' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_NOT_CONFIGURED',
        error: '服务端未配置 GEMINI_API_KEY',
      });
      return;
    }

    try {
      const systemInstruction = `你是「沁园 AI 水健康管家」，正在手机端以温和、清晰、简明的方式回答用户的家庭净水疑问。
要求：
1. 每次回复控制在 90–160 字以内，适合手机气泡阅读，不要使用复杂 Markdown 标题。
2. 绝不假装进行过水质检测，不编造型号、过滤精度数据、认证或健康疗效。
3. 缺少当地水质或户型安装条件时，明确提示建议结合上门勘测或初测确认。
4. 回答完问题后，可轻柔引导用户继续完成下方的家庭需求问答。`;

      const contextPayload = JSON.stringify({
        knownFamilyProfile: profile ?? {},
        recentMessages: Array.isArray(conversationHistory) ? conversationHistory : [],
        userQuestion: message.trim(),
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: contextPayload,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'AI 回复为空' });
        return;
      }

      res.json({ source: 'gemini', reply });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI 对话调用失败';
      console.error('[API /api/ai/chat error]:', msg);
      res.status(502).json({ error: msg });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Qinyuan AI Water Assistant running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
