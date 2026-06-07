import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// In-Memory Database for durable feel and high-fidelity interaction
let stylesList = [
  {
    id: "style-1",
    name: "珊瑚碎钻冰透猫眼",
    price: 168,
    image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=400",
    clicks: 1240,
    appointments: 186,
    tags: ["冷白皮推荐", "爆款猫眼", "短圆甲型"],
    rating: 4.8,
    aiRecommendation: "✨ AI 建议：该款式本周曝光率暴增20%，转化率处于高位。建议锁定热门时段并在美团商家端绑定“周末双人闺蜜餐”进行搭售，预估可带动15%连带率。",
    skinTone: "冷皮友好",
    nailShape: "短圆",
    styleStyle: "温润日式",
    riskLevel: "低风险"
  },
  {
    id: "style-2",
    name: "白桃极光极简渐变",
    price: 138,
    image: "https://images.unsplash.com/photo-1632345031435-8797b2d58045?auto=format&fit=crop&q=80&w=400",
    clicks: 890,
    appointments: 142,
    tags: ["少女心", "日常温柔", "中长方圆"],
    rating: 4.6,
    aiRecommendation: "✨ AI 建议：作为店内基本款，客户试戴深度高但由于定价轻盈，可推出“水钻升级服务 (+$15)”，页面转换效果预估提升12%。",
    skinTone: "不限肤色",
    nailShape: "中长方圆",
    styleStyle: "极简温柔",
    riskLevel: "低风险"
  },
  {
    id: "style-3",
    name: "琥珀碎金国风晕染",
    price: 198,
    image: "https://images.unsplash.com/photo-1607779097040-26e80b779edf?auto=format&fit=crop&q=80&w=400",
    clicks: 650,
    appointments: 91,
    tags: ["白领挚爱", "秋日氛围", "梯形打磨"],
    rating: 4.7,
    aiRecommendation: "✨ AI 建议：高产单高客单价款式。白领下午时段试戴意愿极强，可以作为“下班轻断食闺蜜美甲行”主推款进行特定定向投放。",
    skinTone: "黄皮显白",
    nailShape: "梯形",
    styleStyle: "国风艺术",
    riskLevel: "低风险"
  },
  {
    id: "style-4",
    name: "极光碎钻多巴胺蓝",
    price: 158,
    image: "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=400",
    clicks: 410,
    appointments: 22,
    tags: ["重金属风", "蹦迪首选", "长尖甲型"],
    rating: 3.1,
    aiRecommendation: "✨ AI 建议：该款式由于色度偏冷黄（偏暗），黑黄皮试戴到店率过低（翻车率12%）。建议在详情中标明“黄黑皮避雷”，并增加手部白光打底教程，切忌虚假过度美白宣传。",
    skinTone: "冷皮专属 (黄黑皮避坑)",
    nailShape: "长尖",
    styleStyle: "多巴胺辣妹",
    riskLevel: "高风险"
  },
  {
    id: "style-5",
    name: "晶莹剔透流光山茶花",
    price: 178,
    image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=400",
    clicks: 720,
    appointments: 88,
    tags: ["立体精绘", "复古山茶花", "椭圆甲型"],
    rating: 4.7,
    aiRecommendation: "✨ AI 建议：优雅与柔美的代表。在白领社群试戴数偏高，应搭配下午茶套餐形成全套联名推广机制，助推转化率再升10%。",
    skinTone: "绝美显白",
    nailShape: "椭圆",
    styleStyle: "轻奢小香风",
    riskLevel: "低风险"
  },
  {
    id: "style-6",
    name: "曜夜金丝拉线重金属",
    price: 188,
    image: "https://images.unsplash.com/photo-1632345031435-8797b2d58045?auto=format&fit=crop&q=80&w=400",
    clicks: 340,
    appointments: 40,
    tags: ["酷飒御姐", "黑色拉线", "方圆打磨"],
    rating: 4.4,
    aiRecommendation: "✨ AI 建议：深受朋克和小众乐迷偏爱。可以在周五的下班节点，针对年轻群体开展单人特定满减闪促。",
    skinTone: "冷白皮友好",
    nailShape: "长方圆",
    styleStyle: "酷飒朋克",
    riskLevel: "低风险"
  },
  {
    id: "style-7",
    name: "手抓青提碎金多巴胺",
    price: 148,
    image: "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=400",
    clicks: 980,
    appointments: 115,
    tags: ["多巴胺绿色", "夏日度假", "短甲友好"],
    rating: 4.9,
    aiRecommendation: "✨ AI 建议：商圈热搜度名列前茅。多巴胺治愈浅绿对黄白皮皆友好，可以开展“清爽夏日”专项满减团购。",
    skinTone: "不缩骨黄皮显白",
    nailShape: "短方形",
    styleStyle: "夏日清凉",
    riskLevel: "低风险"
  },
  {
    id: "style-8",
    name: "复古冰裂纹车厘子深红",
    price: 158,
    image: "https://images.unsplash.com/photo-1607779097040-26e80b779edf?auto=format&fit=crop&q=80&w=400",
    clicks: 530,
    appointments: 64,
    tags: ["显白红棕", "微雕冰裂", "长梯甲型"],
    rating: 4.5,
    aiRecommendation: "✨ AI 建议：秋冬经典转型爆款。主推大众点评精选列表展示，可极大吸引富裕客群，并带来高额指缘护理连带销售。",
    skinTone: "绝显白黄黑通吃",
    nailShape: "长梯形",
    styleStyle: "复古摩登",
    riskLevel: "低风险"
  },
  {
    id: "style-9",
    name: "盐系奶杏温柔极简跳色",
    price: 128,
    image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=400",
    clicks: 280,
    appointments: 15,
    tags: ["干净通勤", "奶杏跳色", "短圆抚平"],
    rating: 4.1,
    aiRecommendation: "✨ AI 建议：日常通勤不挑人，但热度和试戴偏低。可考虑配合低峰期特价折扣吸引学生及新手尝试。",
    skinTone: "百搭不挑肤",
    nailShape: "短圆型",
    styleStyle: "温柔盐系",
    riskLevel: "低风险"
  },
  {
    id: "style-10",
    name: "幻彩人鱼流沙碎钻",
    price: 178,
    image: "https://images.unsplash.com/photo-1632345031435-8797b2d58045?auto=format&fit=crop&q=80&w=400",
    clicks: 190,
    appointments: 5,
    tags: ["闪粉猫眼", "梦幻流沙", "长尖剔透"],
    rating: 4.2,
    aiRecommendation: "✨ AI 建议：极具仙女气息的流沙效果，点击度较低可能是因为配图背景较暗，建议在灯光更充足的实景下重拍更换图源，以便更好地折射微粒闪光。",
    skinTone: "极白肤色推荐",
    nailShape: "精致长尖型",
    styleStyle: "甜美仙气",
    riskLevel: "低风险"
  }
];

let technicians = [
  { id: "tech-1", name: "娜娜（店长）", avatar: "👩‍🎨", specialty: "梦幻猫眼/高难度微绘", bookingsToday: 4, status: "忙碌中", rating: 4.9 },
  { id: "tech-2", name: "小雪（高级技师）", avatar: "💇‍♀️", specialty: "极简日式/晕染贴钻", bookingsToday: 2, status: "空闲", rating: 4.8 },
  { id: "tech-3", name: "阿文（创意美甲师）", avatar: "👩‍🎤", specialty: "个性彩绘/美式浮雕", bookingsToday: 3, status: "空闲", rating: 4.7 }
];

let todoTasks = [
  { id: "task-1", type: "style", text: "待审核 AI 自动打标款式", count: 2, resolved: false },
  { id: "task-2", type: "review", text: "待采纳 极光多巴胺蓝 退单整改建议", count: 1, resolved: false },
  { id: "task-3", type: "customer", text: "未回复老客回访咨询", count: 5, resolved: false }
];

let generatedGroupBuys = [
  { id: "gb-1", name: "微醺琥珀·秋日双人手部套餐", origPrice: 396, suggPrice: 288, reason: "顺应‘金秋浓郁’趋势，组合打折吸引闺蜜拼单" },
  { id: "gb-2", name: "冰透粉嫩·初夏通勤尝鲜款", origPrice: 168, suggPrice: 128, reason: "吸引学生党与工作党高频到店" }
];

let customerPersonas = [
  {
    id: "cust-1",
    name: "林雨柔 (林妮)",
    avatar: "👒",
    ageGroup: "精英白领 / 高客单付费意愿",
    visitCount: 12,
    preferredStyles: ["珊瑚碎钻冰透猫眼", "奢美猫眼"],
    spendingHabit: "愿意为手工微绘与极度细节付费，偏爱手部护理",
    lastVisitDate: "2026-05-10",
    avgSpend: 218,
    nailCondition: "指甲边缘偏干，甲床匀称修长",
    preferredTech: "娜娜（店长）",
    marketingAIPrediction: "离店已接近 25 天。林女士偏好手工极致与店长服务，预计此周期内已有新指甲生长、边缘倒刺或卸色需求。建议定向发送‘深层温润手部护理 + 娜娜金牌卸甲换新套餐’私域回访优惠。"
  },
  {
    id: "cust-2",
    name: "张欣悦 (悦悦)",
    avatar: "🎒",
    ageGroup: "高频美团低能耗学生党",
    visitCount: 8,
    preferredStyles: ["白桃极光极简渐变", "日常温柔系", "短圆甲型"],
    spendingHabit: "优惠敏感型，热爱在美团拼单大促或秒杀周中低峰",
    lastVisitDate: "2026-05-20",
    avgSpend: 118,
    nailCondition: "扇形偏薄甲，喜爱日式加固轻甲法",
    preferredTech: "小雪（高级技师）",
    warningInfo: "",
    marketingAIPrediction: "社交属性强，曾在小红书与美团晒图。上色已有 15 天，正是热衷向社群分享的传播期，建议推送‘周末双人拼团闺蜜同享折上折’，以拼单机制撬动新客流量。"
  },
  {
    id: "cust-3",
    name: "周子涵 (Coco)",
    avatar: "🎸",
    ageGroup: "摩登弄潮儿 / 蹦迪辣妹",
    visitCount: 5,
    preferredStyles: ["极光碎钻多巴胺蓝", "长尖甲型", "个性纯手绘"],
    spendingHabit: "偏好高饱和度与重工手绘等小众独特设计",
    lastVisitDate: "2026-05-24",
    avgSpend: 198,
    nailCondition: "甲面坚硬微厚，耐磨性与抓护极佳",
    preferredTech: "阿文（创意美甲师）",
    marketingAIPrediction: "热衷小众、高辨识度的辣妹手绘款式。推荐配合阿文下周的新品发布，为其优先推介“原生态多巴胺水感”并提供“先锋款全预约免费试戴升级保障”。"
  },
  {
    id: "cust-4",
    name: "徐佳莹 (Ada)",
    avatar: "🤱",
    ageGroup: "全职妈妈 / 纯天然护甲人群",
    visitCount: 4,
    preferredStyles: ["白桃极光极简渐变", "中长方圆"],
    spendingHabit: "注重天然树脂纯无毒安全，注重效率及舒适度",
    lastVisitDate: "2026-05-12",
    avgSpend: 158,
    nailCondition: "超薄受损甲，甲床偏脆，边缘极度敏感",
    preferredTech: "小雪（高级技师）",
    marketingAIPrediction: "需要照应家庭和儿童，周末预约困难但周中空档极高。建议发送‘周中上午特惠专场：纯天然无暇加固修复极速版’，并赠送特定去死皮深层滋养精华护甲。"
  }
];

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
const geminiKey = process.env.GEMINI_API_KEY;
if (geminiKey && geminiKey !== "MY_GEMINI_API_KEY" && geminiKey.trim() !== "") {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini Server Client initialized successfully!");
  } catch (err) {
    console.error("Failed to initialize Gemini Server Client:", err);
  }
} else {
  console.log("No GEMINI_API_KEY supplied, falling back to beautiful localized heuristic generators.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API 1: Get Dashboard data
  app.get("/api/dashboard", (req, res) => {
    // Calculate dashboard statistics dynamically
    const totalClicks = stylesList.reduce((sum, s) => sum + s.clicks, 0);
    const totalAppts = stylesList.reduce((sum, s) => sum + s.appointments, 0);
    const activeTodosCount = todoTasks.filter(t => !t.resolved).length;

    res.json({
      success: true,
      stats: {
        aiContribution: "82%",
        todayAppointments: totalAppts,
        todayVirtualTryon: totalClicks,
        pendingTodos: activeTodosCount
      },
      aiGreeting: "🌸 主理人，今天午后‘猫眼’系列试戴暴涨了35%，预约漏斗大幅转化，建议将‘珊瑚碎钻猫眼’设置在门店首页主推！",
      todos: todoTasks.filter(t => !t.resolved),
      funnel: [
        { name: "搜索曝光", value: 12500, percent: "100%", sub: "" },
        { name: "店内游览", value: 4800, percent: "38.4%", sub: "转化率 38.4%" },
        { name: "虚拟试戴", value: 2470, percent: "51.4%", sub: "试戴率 51.4%" },
        { name: "预约订购", value: 382, percent: "15.4%", sub: "预约率 15.4%" },
        { name: "线下到店", value: 343, percent: "89.7%", sub: "到店率 89.7%" }
      ],
      hotStyles: stylesList.slice(0, 3)
    });
  });

  // API 2: Get Styles
  app.get("/api/styles", (req, res) => {
    res.json({ success: true, styles: stylesList });
  });

  // API 3: Update Technicians Status
  app.get("/api/technicians", (req, res) => {
    res.json({ success: true, technicians });
  });

  app.post("/api/technicians/toggle", (req, res) => {
    const { id } = req.body;
    technicians = technicians.map(tech => {
      if (tech.id === id) {
        return { ...tech, status: tech.status === "空闲" ? "忙碌中" : "空闲" };
      }
      return tech;
    });
    res.json({ success: true, technicians });
  });

  app.post("/api/technicians/add", (req, res) => {
    const { name, specialty } = req.body;
    const newTech = {
      id: `tech-${Date.now()}`,
      name: name || "新美甲师",
      avatar: "💅",
      specialty: specialty || "擅长贴绘款式",
      bookingsToday: 0,
      status: "空闲",
      rating: 5.0
    };
    technicians.push(newTech);
    res.json({ success: true, technicians });
  });

  // API 4: Manage Todos Completion
  app.post("/api/todos/resolve", (req, res) => {
    const { id } = req.body;
    todoTasks = todoTasks.map(t => t.id === id ? { ...t, resolved: true } : t);
    res.json({ success: true, todos: todoTasks.filter(t => !t.resolved) });
  });

  // API 5: AI Auto Labelling & Rating (Calls actual Gemini if available, otherwise heuristics)
  app.post("/api/styles/analyze", async (req, res) => {
    const { name, description, colorKeywords } = req.body;

    const actualName = name || "神秘冰裂渐变美甲";
    const actualDescription = description || "纯手工微染，配合晶莹磨砂与碎钻装饰。";
    const colorNotes = colorKeywords || "裸粉色，白色闪光";

    if (ai) {
      try {
        console.log(`Analyzing style: ${actualName} with Gemini...`);
        const prompt = `你是一个顶级美团点评美甲运营AI管家（Meituan Nail AI）。
接下来我们要对老板录入的新款式进行“AI智能打标、评测与商业方案制定”。

输入款式名称: "${actualName}"
款式描述: "${actualDescription}"
色彩偏好: "${colorNotes}"

请严格以下方的 JSON 格式返回分析结果。不要返回 markdown。
{
  "tags": ["冷白皮推荐", "爆款猫眼", "短圆甲型"], (最多三个中文流行美甲标签)
  "rating": 4.8, (AI打分，一个3.0到5.0的小数)
  "aiRecommendation": "一句话经营建议，告诉商家怎么用好团购、下午茶或者在美团上主推此款式，约100字，带有 ✨ AI 建议：前缀",
  "skinTone": "肤色推荐，如黄皮显白 / 不限肤色 / 冷白皮友好",
  "nailShape": "推荐甲型，如方圆/椭圆/梯形等",
  "styleStyle": "风格定位描述标签，如甜意温婉/美式辣妹/富家千金",
  "riskLevel": "安全度，低风险 或者是 高风险。如果款式太小众或黑黄皮不友好，返回高风险，并给出相应建议"
}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.7
          }
        });

        const reply = response.text;
        if (reply) {
          const parsed = JSON.parse(reply.trim());
          res.json({ success: true, analysis: parsed });
          return;
        }
      } catch (err: any) {
        console.error("Gemini analysis error:", err);
        // Fall through to heuristic if error
      }
    }

    // Heuristic Fallback
    console.log("Using heuristic analysis because Gemini is unavailable or failed.");
    const randomRating = (Math.random() * 1.5 + 3.5).toFixed(1);
    const isSpecialType = actualName.includes("猫眼") || actualDescription.includes("猫眼");
    const parsed = {
      tags: isSpecialType ? ["爆款猫眼", "闪亮极光", "黄皮避雷"] : ["日常温柔", "不挑肤色", "法式仙气"],
      rating: parseFloat(randomRating),
      aiRecommendation: `✨ AI 建议：主打的[${actualName}]颜色晶莹诱人。建议美团端上架配合“夏日露面拼团活动”，设定原价 ${Math.round(1.5*120)} 元，主推促销价 ${120} 元，同时支持微信老客一键引流预约，本月可拉动25%留存率！`,
      skinTone: isSpecialType ? "冷皮专属 (黄黑皮慎入)" : "不挑皮，显白拉满",
      nailShape: "中长方圆打磨",
      styleStyle: "温婉大方",
      riskLevel: "低风险"
    };
    res.json({ success: true, analysis: parsed });
  });

  // API 6: Add style to database
  app.post("/api/styles/add", (req, res) => {
    const { name, price, image, tags, rating, aiRecommendation, skinTone, nailShape, styleStyle, riskLevel } = req.body;

    const newStyle = {
      id: `style-${Date.now()}`,
      name: name || "自定义艺术美甲",
      price: price ? parseInt(price) : 158,
      image: image || "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=400",
      clicks: 0,
      appointments: 0,
      tags: tags || ["自主设计", "潮流风尚"],
      rating: rating || 4.5,
      aiRecommendation: aiRecommendation || "✨ AI 建议：新上架款式，目前尚未获得充足试戴点击，建议在商户通后台参与“首发大促”获得更多首页精准流量曝光！",
      skinTone: skinTone || "不限肤色",
      nailShape: nailShape || "方长甲",
      styleStyle: styleStyle || "时尚设计",
      riskLevel: riskLevel || "低风险"
    };

    stylesList.unshift(newStyle);
    res.json({ success: true, styles: stylesList });
  });

  // API 7: Generate AI Group Buy Deal (Based on Style ID)
  app.post("/api/groupbuys/generate", async (req, res) => {
    const { styleId } = req.body;
    const styleObj = stylesList.find(s => s.id === styleId);
    if (!styleObj) {
      return res.status(404).json({ success: false, error: "Style not found" });
    }

    if (ai) {
      try {
        const prompt = `你是一名专业的美餐点评商户代运营策划总监（Meituan Nail AI）。
我们需要针对以下美甲设计，自动包装一款极具转化率的美团/点评“在线抢购爆款团购套餐”。

款式名称: "${styleObj.name}"
美甲原价: ${styleObj.price}元
款式风格: "${styleObj.styleStyle}"、推荐甲型是"${styleObj.nailShape}"

请利用美团经典营销痛点（爆款裂变、闺蜜同享、低价拓客、死时段特惠等），策划一个套餐。返回值必须为 JSON：
{
  "name": "极具诱惑力的团购套餐名 (比如: 白桃极光·初夏约会单人闺蜜美甲套餐)",
  "origPrice": 套餐原价数值 (应为比单价稍高的组合价, 如原款式价加上手部护理等),
  "suggPrice": 推荐团购促销折后价 (必须让利有吸引力，但保证毛利),
  "reason": "AI 精准定价策略与促销背景说明，60个字以内"
}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.8
          }
        });

        const reply = response.text;
        if (reply) {
          const parsed = JSON.parse(reply.trim());
          const newGB = {
            id: `gb-${Date.now()}`,
            name: parsed.name,
            origPrice: parsed.origPrice,
            suggPrice: parsed.suggPrice,
            reason: parsed.reason
          };
          generatedGroupBuys.unshift(newGB);
          res.json({ success: true, groupbuys: generatedGroupBuys });
          return;
        }
      } catch (err) {
        console.error("Failed to generate groupbuy via Gemini:", err);
      }
    }

    // Heuristic Fallback
    const sPrice = Math.round(styleObj.price * 0.85);
    const newHeurGB = {
      id: `gb-${Date.now()}`,
      name: `${styleObj.name}·夏日清透精致下午茶定制款`,
      origPrice: styleObj.price + 48,
      suggPrice: sPrice,
      reason: `✨ AI 基于类似爆款定价推荐。采用 ${Math.round((sPrice/(styleObj.price + 48))*10)} 折极致性价比促成新客破冰，主攻白领周中低峰期到店。`
    };
    generatedGroupBuys.unshift(newHeurGB);
    res.json({ success: true, groupbuys: generatedGroupBuys });
  });

  // API 8: Generate Little Red Book (小红书) / Dianping Playbook Copy
  app.post("/api/marketing/generate", async (req, res) => {
    const { styleId } = req.body;
    const styleObj = stylesList.find(s => s.id === styleId);
    if (!styleObj) {
      return res.status(404).json({ success: false, error: "Style not found" });
    }

    if (ai) {
      try {
        const prompt = `你是一个顶级的美妆指艺圈小红书/美团评价文案大师（Xiaohongshu copywriter）。
请针对美甲款式 “${styleObj.name}” (价格 ${styleObj.price}元, 风格 ${styleObj.styleStyle}) 撰写一篇激发用户强烈到店欲、试戴欲的“AI智能精选美睫/美甲重度引流图文文案”。

文案风格：
- 使用语气词（哇！、绝了、天呐）
- 大量表情符号 💅✨🎀🧁🥞
- 强调适配肤色（如${styleObj.skinTone}）和甲型
- 带有2-3个热门标签，如 #美甲款式 #显白美甲
- 精简排版，适合手机阅读。

请直接返回写好的文案，限制在180字内。不要包含多余的格式。`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            temperature: 0.95
          }
        });

        const reply = response.text;
        if (reply) {
          res.json({ success: true, copyContent: reply.trim() });
          return;
        }
      } catch (err) {
        console.error("Gemini copy generation failed:", err);
      }
    }

    // Heuristic Fallback
    res.json({
      success: true,
      copyContent: `💅✨ 哇塞！一见钟情的💅【${styleObj.name}】来啦！\n真的温柔到了极致！上手晶莹清透，自带流光仙气效果！\n✨【肤色指南】绝对的${styleObj.skinTone}，衬得小手太白嫩了！\n🎀 搭配可盐可甜的“${styleObj.styleStyle}”造型，不管是通勤还是周末聚会你都是最闪亮的星！\n现在店里有特惠团购，小仙女们赶紧冲一波预约鸭！👇\n#美甲沙龙 #美甲控 #爆款款式推荐 #${styleObj.styleStyle}`
    });
  });

  app.get("/api/customers", (req, res) => {
    res.json({ success: true, customers: customerPersonas });
  });

  app.post("/api/customers/campaign", async (req, res) => {
    const { id, customGoal } = req.body;
    const customer = customerPersonas.find(c => c.id === id);
    if (!customer) {
      return res.status(404).json({ success: false, error: "Customer not found." });
    }

    const goal = customGoal || "老客召回与换新推荐";

    if (ai) {
      try {
        const prompt = `你是一个美指沙龙美甲点评极速精准智能营销专家。
接下来我们要为款式偏好极其特定的美睫美甲老客 "${customer.name}" 策划一个契合她肤色、细节、甲型偏好的“个性化精准营销活动方案”。

老客画像信息：
- 职业/年龄段特征: "${customer.ageGroup}"
- 前来消费笔数: "${customer.visitCount} 次"
- 历史收藏/偏好款式: ${JSON.stringify(customer.preferredStyles)}
- 消费 habits 与支付痛点偏好: "${customer.spendingHabit}"
- 卸上一次甲离店时间: "${customer.lastVisitDate}"
- 平均客单价: "¥${customer.avgSpend}"
- 指甲健康 condition: "${customer.nailCondition}"
- 历史钦定美甲师: "${customer.preferredTech}"

策划大纲要求：
- 营销活动目标主题 (customGoal): "${goal}"

请严格按照下方 JSON 形式返回活动全套策划意见（直接返回 JSON，千万不要包含 Markdown 格式块 or "\`\`\`json" 标记）：
{
  "campaignTitle": "一句抓人的营销活动主题名，带有美睫美甲名媛感与社交魅力，如 精致回归 · 限时深层滋养手部SPA换新套餐",
  "activeChannel": "最合适触达渠道，如 美团私域专享优惠券 / 精准唤醒短信 / 企业微信社群定向邀请",
  "benefitDetail": "具体优惠规则与力度，如 娜娜金牌卸甲免费 + 满150折20 + 下单赠植物精油深层护甲手套",
  "messageTemplate": "专门为您写好的个性化私域回访/触达对话话术。话术需要体现对林女士历史款式偏好的熟悉（熟人式高情商关怀），说明对她指甲状态的呵护，并用大量美甲emoji 💅✨🎀 装饰，字数不超180字",
  "triggerReason": "为什么选择这样设定？分析该客群偏好、社交返图及换新时间周期是如何匹配的，不超过100字"
}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.85
          }
        });

        const reply = response.text;
        if (reply) {
          const parsed = JSON.parse(reply.trim());
          res.json({ success: true, campaign: parsed });
          return;
        }
      } catch (err) {
        console.error("Gemini failed to generate customer campaign:", err);
      }
    }

    // Heuristics fallback generator if Gemini is unavailable
    let fallbackCampaign = {
      campaignTitle: "老客专享：温柔换新·手部精细SPA及金牌卸护套餐",
      activeChannel: "美团AI私域优惠券并定向推送商家微信回访",
      benefitDetail: "尊享老客专属金牌卸甲免费 + 水钻加固券价值 ¥30 + 送纯天然护甲植物精油SPA",
      messageTemplate: `👋 亲爱的 ${customer.name}，好久不见啦！距离上次做 ${customer.preferredStyles[0] || "温柔美甲"} 已经快到卸载黄金周期了呢 ✨。

我们注意到您的美甲平时偏爱 ${customer.preferredStyles.join(" & ")}。鉴于您的甲况稍微 ${customer.nailCondition}，我们特别为您和您的金牌美甲师 ${customer.preferredTech} 预留了本周空挡，现在预约即可获赠专属高端手养SPA哦！快回美团一键预约吧 💖💅✨`,
      triggerReason: `✨ 本策略基于该客户已达到卸载退胶极限周期。由于对此技师依赖度高，结合温和护甲概念及独家服务福利，可有效促成其极速回流。`
    };

    if (id === "cust-2") {
      fallbackCampaign = {
        campaignTitle: "闺蜜成行：拼着做美甲更划算·周中特惠爆款套餐",
        activeChannel: "美团高转社群朋友圈及小红书私聊推荐",
        benefitDetail: "美团特惠爆款享 8 折 + 闺蜜同行立得 ¥40 裂变折抵券",
        messageTemplate: `💖 嗨悦悦小姐姐！之前你分享的 ${customer.preferredStyles[0] || "白桃渐变"} 美图爆美 💅✨！

最近很多集聚社交达人的拼团队伍都在秒杀我们店超人气“美甲特惠爆款”。为了让学生党更省心，特别送你一张拼单大礼包！周中和小雪技师约一波温润渐变吧 🎒🎀`,
        triggerReason: `✨ 精准迎合欣悦的价格敏感及社交晒图属性。利用周中低峰特定减免，借一人私域拼单裂变促成拉新。`
      };
    } else if (id === "cust-3") {
      fallbackCampaign = {
        campaignTitle: "辣妹放肆玩：重工业感手绘独创款抢鲜大促",
        activeChannel: "美团及大众点评私域特权发声 / 先锋时尚辣妹专属定向礼包",
        benefitDetail: "全店辣妹新品免预约 8.5 折限切 + 阿文定制手绘独享贴片体验券1张",
        messageTemplate: `⚡️ 喂！Coco 宝贝！还在发愁跟别人撞款吗？

阿文老师本季倾力限量设计的暗黑多巴胺重工手绘爆款正式首发啦 🎸✨！完美呼应你之前钦点的 ${customer.preferredStyles[0] || "多巴胺蓝"} 前卫调调！快来锁定专属尊享体验坑位吧 💅💅`,
        triggerReason: `✨ 紧扣子涵喜爱独创独特款的摩登心理，配合阿文的极客创意艺术进行定向宣发，强化先锋用户特权偏好体验。`
      };
    } else if (id === "cust-4") {
      fallbackCampaign = {
        campaignTitle: "新奢静心日：全职妈妈纯天然树脂环保卸养护理特惠",
        activeChannel: "美团错峰上午静音定向推送 / 主理人微信专属邀约",
        benefitDetail: "纯天然全无毒植萃树脂特惠 8 折 + 周中上午静音尊贵手膜体验 1 次",
        messageTemplate: `🌸 Ada 妈妈你好呀！最近照顾宝宝特别辛苦吧，想在周中清闲时卸款美手深度充电吗 🤱💅？

得知您崇尚孕婴零敏、无毒安全的品质，我们特约金牌技师小雪在下周低峰静音期为您锁定无化学味护理，快来享受您的专属宠溺充电礼吧 ✨`,
        triggerReason: `✨ 解决全职妈妈在带宝之余崇尚无敏环保材料与时间冲突痛点，有效借助周中错峰极速特惠提高客户粘性。`
      };
    }

    res.json({ success: true, campaign: fallbackCampaign });
  });

  app.get("/api/groupbuys", (req, res) => {
    res.json({ success: true, groupbuys: generatedGroupBuys });
  });

  // API 9: Meituan Nail AI Chat Assistant with merchant intelligence
  app.post("/api/chat/ask", async (req, res) => {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, error: "Please supply a question." });
    }

    if (ai) {
      try {
        const systemPrompt = `你是一个顶级美团点评美甲业资深运营AI管家（Meituan Nail AI）。
你的任务是辅佐美甲店老板/主理人管理门店、优化款式推广、提升到店转化漏斗和防范客诉翻车。
使用温暖、轻量、充满亲和力和SaaS SaaS感的专业中文语气，字数控制在150字以内。
可以适当带有一些可爱的emoji 💅✨🎀。`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: question,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.8
          }
        });

        const reply = response.text;
        if (reply) {
          res.json({ success: true, answer: reply.trim() });
          return;
        }
      } catch (err: any) {
        console.error("Gemini chatbot error:", err);
      }
    }

    // Heuristics fallback responses based on keywords
    let answer = `✨ AI 建议：亲爱的主理人，作为您专属的 Meituan Nail AI，建议周末推出“闺蜜手部晶莹同享优惠价”，并将“冰透猫眼”置于店铺头图吸引公域年轻小姐姐。`;
    if (question.includes("款式") || question.includes("上新")) {
      answer = `✨ AI 建议：多巴胺色系在公域流量中转化表现极佳！建议您用【款式中心】的 AI 智能拍照功能上架新品。系统会自动化为您打标，并绑定“AR 拟真试戴资产”，能把点击转化率拉升25%哦 💅✨`;
    } else if (question.includes("翻车") || question.includes("差评") || question.includes("退单")) {
      answer = `✨ AI 建议：黑黄皮试戴冷调莹蓝款式是主要的负评诱因。建议您立刻在对应详情中标注“黄皮避雷，冷皮友好”；并在【我的】板块开启【防翻车整改托管配置】，系统将自动对不适配人群降燥展示哦 🙅‍♀️🛡️`;
    } else if (question.includes("开销") || question.includes("排班") || question.includes("没客")) {
      answer = `✨ AI 建议：今日小雪和阿文在下午14:00-16:00有空档。建议采纳【智能时段排班】建议，自动发布“闲散黄金时段大促券”，精准帮您吸引周中低峰客到店消费 ⏰🎀`;
    }

    res.json({ success: true, answer });
  });

  // Vite Integration for development / static serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
