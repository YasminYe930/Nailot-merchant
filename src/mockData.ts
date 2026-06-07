/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// --- /src/mockData.ts ---
import { StyleItem } from "./types";

// Types for Analytics
export interface DayMetric {
  day: number;
  dateStr: string;
  tryOnCount: number; // AI试戴次数
  orderCount: number;  // 预约订单量
  checkInRate: number; // 核销率 (%)
  isAnomaly?: boolean;
  anomalyReason?: string;
  isPrediction?: boolean;
  predictionConfidenceMin?: number;
  predictionConfidenceMax?: number;
}

export interface CrossCell {
  rowVal: string;
  colVal: string;
  metricVal: number;
  details: string;
  advice: string;
}

export interface AttributionItem {
  id: string;
  name: string;
  percentage: number;
  details: string[];
}

export interface LifeCycleCurvePoint {
  day: number;
  trials: number;
  conversion: number;
  phase: "测试期" | "成长期" | "成熟期" | "衰退期";
}

export interface LifeCycleItem {
  id: string;
  name: string;
  phase: "测试期" | "成长期" | "成熟期" | "衰退期";
  peakTrials: number;
  declineDate: string;
}

export interface TechPerformance {
  name: string;
  orders: number;
  gmv: number;
  rating: number; // 好评率 (%)
  faultRate: number; // 翻车率 (%)
  ontimeRate: number; // 准时率 (%)
}

export interface TechStyleMatch {
  tech: string;
  style: string;
  rating: number; // 好评率 (%)
}

export interface CompetitorMetric {
  subject: string;
  "自家": number;
  "商圈平均": number;
  "Top10%商家": number;
}

export interface PriceSegment {
  range: string;
  "自家": number;
  "商圈平均": number;
}

export interface TrendCard {
  style: string;
  increase: string;
  desc: string;
}

// -----------------------------------------------------------------
// 1. Core indicators recent 30 days & linear regression for 3 days
// -----------------------------------------------------------------
export function generate30DaysData(): DayMetric[] {
  const data: DayMetric[] = [];
  const baseTrials = 200;
  const baseOrders = 35;
  const baseCheckIn = 75;

  // Set seed to make it reproducible but realistic
  for (let i = 1; i <= 30; i++) {
    // Generate dates: 5/7 to 6/5
    const date = new Date("2026-05-07");
    date.setDate(date.getDate() + i - 1);
    const dateStr = `${date.getMonth() + 1}月${date.getDate()}日`;

    // Natural day fluctuations (sinusoidal + random weekly seasonals)
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const weekendMultiplier = isWeekend ? 1.4 : 0.9;
    
    // Random fluctuation
    const noiseTrials = Math.sin(i / 1.5) * 40 + (Math.random() - 0.5) * 50;
    const tryOnCount = Math.round((baseTrials + noiseTrials) * weekendMultiplier);

    const noiseOrders = Math.cos(i / 2) * 8 + (Math.random() - 0.5) * 12;
    const orderCount = Math.round((baseOrders + noiseOrders) * weekendMultiplier);

    const noiseCheckIn = Math.sin(i / 4) * 5 + (Math.random() - 0.5) * 6;
    const checkInRate = Math.min(100, Math.max(40, Math.round(baseCheckIn + noiseCheckIn + (isWeekend ? -3 : 2))));

    data.push({
      day: i,
      dateStr,
      tryOnCount,
      orderCount,
      checkInRate
    });
  }

  // Inject hardcoded anomalies (exceeds standard deviation)
  // Let's set 5/20 (day 14) and 6/1 (day 26) as anomalies
  if (data[13]) {
    data[13].tryOnCount = 420;
    data[13].orderCount = 95;
    data[13].isAnomaly = true;
    data[13].anomalyReason = "5月20日 浪漫表白日：AR美甲在线试戴暴涨，店推‘极光爱恋’猫眼爆款成交破新高";
  }
  if (data[25]) {
    data[25].tryOnCount = 380;
    data[25].orderCount = 88;
    data[25].isAnomaly = true;
    data[25].anomalyReason = "6月1日 儿童节：‘多巴胺童趣果冻款’正式上线大热，引发亲子指甲定制热卖";
  }

  // Linear Regression prediction for next 3 days (days 31, 32, 33)
  // Fit on last 7 days of order quantity
  const last7 = data.slice(-7);
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  const n = last7.length;
  last7.forEach((pt, index) => {
    const x = index + 1; // 1 to 7
    const y = pt.orderCount;
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  });
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // Let's do same for trials
  let sumY_t = 0, sumXY_t = 0;
  last7.forEach((pt, index) => {
    const x = index + 1;
    const y = pt.tryOnCount;
    sumY_t += y;
    sumXY_t += x * y;
  });
  const slope_t = (n * sumXY_t - sumX * sumY_t) / (n * sumXX - sumX * sumX);
  const intercept_t = (sumY_t - slope_t * sumX) / n;

  // Calculate standard deviation for anomaly detection (helpful visual)
  const meanOrders = data.reduce((sum, d) => sum + d.orderCount, 0) / 30;
  const varianceOrders = data.reduce((sum, d) => sum + Math.pow(d.orderCount - meanOrders, 2), 0) / 30;
  const stdDevOrders = Math.sqrt(varianceOrders);

  // Mark other anomalies if we need to
  data.forEach(d => {
    if (!d.isAnomaly && Math.abs(d.orderCount - meanOrders) > 2 * stdDevOrders) {
      d.isAnomaly = true;
      d.anomalyReason = `核销反常：预约客流出现大盘自然异动，主要是当日天候下雨客流量减少。`;
    }
  });

  // Predict days 31, 32, 33
  for (let p = 1; p <= 3; p++) {
    const nextDayNum = 30 + p;
    const nextDate = new Date("2026-05-07");
    nextDate.setDate(nextDate.getDate() + nextDayNum - 1);
    const dateStr = `预计:${nextDate.getMonth() + 1}月${nextDate.getDate()}日`;

    const predOrders = Math.round(slope * (n + p) + intercept);
    const predTrials = Math.round(slope_t * (n + p) + intercept_t);
    // Linear check in predictions
    const predCheckIn = Math.round(data[29].checkInRate + (p * -0.5));

    data.push({
      day: nextDayNum,
      dateStr,
      tryOnCount: predTrials,
      orderCount: predOrders,
      checkInRate: predCheckIn,
      isPrediction: true,
      predictionConfidenceMin: Math.max(0, predOrders - 8),
      predictionConfidenceMax: predOrders + 8
    });
  }

  return data;
}

// -----------------------------------------------------------------
// 2. Cross Analysis Matrices Generator
// -----------------------------------------------------------------
export function generateCrossAnalysis(rowDim: string, colDim: string, metric: string): CrossCell[] {
  // Hardcoded matrix values mapping
  const rows = 
    rowDim === "款式风格" ? ["猫眼", "法式", "裸色", "多巴胺"] :
    rowDim === "肤色偏好" ? ["冷白皮", "黄皮"] :
    ["<80元", "80-150元", ">150元"];

  const cols = 
    colDim === "星期" ? ["周一", "周二", "周三", "周四", "周五", "周六", "周日"] :
    ["上午", "下午", "晚上"];

  const list: CrossCell[] = [];

  rows.forEach(r => {
    cols.forEach(c => {
      let baseVal = 50;

      // Make up values based on logical correlations
      if (metric === "转化率（%）") {
        baseVal = 25;
        if (r === "猫眼" && c === "周六") baseVal = 44;
        if (r === "冷白皮" && c === "下午") baseVal = 38;
        if (r === "多巴胺" && c === "晚上") baseVal = 29;
        if (r === "<80元" && c === "周一") baseVal = 35;
        // fallback
        baseVal += Math.round(Math.sin(r.length + c.length) * 8);
        baseVal = Math.max(5, Math.min(100, baseVal));
      } else if (metric === "试戴量") {
        baseVal = 500;
        if (r === "多巴胺") baseVal += 250;
        if (r === "黄皮") baseVal -= 120;
        if (c === "周日" || c === "下午") baseVal += 200;
        baseVal += Math.round(Math.cos(r.length * c.length) * 80);
      } else { // 翻车率
        baseVal = 4.2;
        if (r === "猫眼" && (c === "晚上" || c === "周一")) baseVal = 8.5; // Short nails or rushed times lead to high risk
        if (r === "黄皮" && c === "上午") baseVal = 6.2;
        if (r === ">150元") baseVal = 2.1; // Expensive styles are done double carefully
        baseVal += Math.sin(r.length - c.length) * 1.5;
        baseVal = Math.max(0.2, Math.min(15, parseFloat(baseVal.toFixed(1))));
      }

      // Generate advice
      let advice = "当前段位表现稳定，可继续保持标准推广力度。";
      let details = `在[${r}]行与[${c}]列交叉数据中，测算出其对应[${metric}]为 ${baseVal}${metric === "转化率（%）" || metric === "翻车率" ? "%" : "次"}`;
      
      if (metric === "转化率（%）" && baseVal > 35) {
        advice = "💡 黄金兑换段：高转化潜力，建议结合点评团购追加公域定向展现或前置陈列。";
      } else if (metric === "翻车率" && baseVal > 6) {
        advice = "⚠️ 翻车重防区：顾客心理预期与实际上手色差过大，或技师擅长度欠缺。建议增加款式避雷提示或对技师展开款式专项考证。";
      } else if (metric === "试戴量" && baseVal > 650) {
        advice = "🔥 流量高坡：虚拟体验互动极密。建议配合到店赠送精美修复指缘油等小钩子刺激极速锁单。";
      }

      list.push({
        rowVal: r,
        colVal: c,
        metricVal: baseVal,
        details,
        advice
      });
    });
  });

  return list;
}

// -----------------------------------------------------------------
// 3. Attribution Data
// -----------------------------------------------------------------
export const rollOverAttributions: AttributionItem[] = [
  {
    id: "f-1",
    name: "款式适配问题 (短甲/宽指型)",
    percentage: 45,
    details: ["极光冷蓝猫眼", "奢华微晶纯色", "巴洛克重工满钻"]
  },
  {
    id: "f-2",
    name: "图片过度美化 (皮色色差大)",
    percentage: 28,
    details: ["多巴胺晶莹荧蓝", "法式极简裸粉", "透水蜜粉果冻"]
  },
  {
    id: "f-3",
    name: "技师能力不足 (涂布不均/封层厚)",
    percentage: 15,
    details: ["梦幻极光渐变", "复古琥珀晕染"]
  },
  {
    id: "f-4",
    name: "价格与期望不符",
    percentage: 8,
    details: ["流沙金晶钻", "高定珍珠编织"]
  },
  {
    id: "f-5",
    name: "其他服务项异动",
    percentage: 4,
    details: ["卸甲基础包", "死皮精细磨砂"]
  }
];

export const churnAttributions = [
  { reason: "价格过高 / 溢价无法说服", percentage: 38, advice: "价格过高 → AI 建议配合本店爆款生成‘周中限时抢购超值特惠券’" },
  { reason: "预计耗时过长 (缺少极速装)", percentage: 25, advice: "耗时过长 → AI 建议在详情页突出‘极速穿戴贴心简便款（仅需35分钟）’" },
  { reason: "店内黄金档期预约全满", percentage: 20, advice: "档期冲突 → AI 建议在波谷低迷时段发放‘14:00 错峰抢先券’进行溢流" },
  { reason: "款式实际上手可做性存疑", percentage: 12, advice: "可做性存疑 → AI 建议前置展示‘店内实拍拟真买家上手图’降低顾虑" },
  { reason: "咨询后未及时秒级回复", percentage: 5, advice: "咨询未回复 → AI 建议开启‘美团商家自动秒回智能客服秘书’" }
];

export const conversionAttributions = [
  { factor: "款式带有 “显白/显嫩” 标签", boost: "+12%", action: "智能在相关冷亮、裸粉款式中自动装配“显白避雷标签”组" },
  { factor: "周末下午 (14:00 - 18:00) 流量叠加", boost: "+18%", action: "自动前置主页橱窗至巴洛克及多巴胺极客大图" },
  { factor: "试戴后3分钟内自动派券关怀", boost: "+32%", action: "开启试戴互动流引蜘蛛，自动给停留5秒的顾客降价" },
  { factor: "详情页多幅暖肤与黄黑肤色试戴对比图", boost: "+22%", action: "自动从美团公域搜合买家高清返图上传买家秀" }
];

// -----------------------------------------------------------------
// 4. Sankey User Path Nodes
// -----------------------------------------------------------------
export interface SankeyNode {
  name: string;
  value: number; // Represents volume
  persona: string;
  advice: string;
}

export const pathFunnelNodes: SankeyNode[] = [
  { name: "进入门店", value: 3200, persona: "美团公域闲逛客客群：占比65%为白领阶层，高搜索偏好。", advice: "大堂背景及招牌前置加挂 AR 试戴指示，引导点击。" },
  { name: "浏览款式", value: 2400, persona: "精细比对客群：偏好新奇的多巴胺甜美与猫眼等酷款。", advice: "首屏智能卡片推出‘当季爆款榜No.1’，截留视线。" },
  { name: "发起试戴", value: 1800, persona: "高互动欲望年轻消费者：学生及高敏感少女党居多。", advice: "试戴界面自动触发AR肤色自动配准，提示‘显手长’。" },
  { name: "试戴成功", value: 1620, persona: "高心动客群：在试戴界面停留均超15秒，色彩预期满足。", advice: "极速弹出配套闪降团购套餐券以锁定临门一脚。" },
  { name: "收藏/分享", value: 920, persona: "高裂变特质客。酷爱小红书打卡、微信连发寻求死党建议。", advice: "提供‘双人闺蜜拼单券’并提供AR渲染美图一键保存分享。" },
  { name: "发起咨询", value: 480, persona: "高诚意准顾客：多在询问‘短指甲是否推荐’、‘几点有空位’。", advice: "微小秘客服自动回复：‘今日16点还有娜娜神技师可以预约哦！’" },
  { name: "预约下单", value: 310, persona: "锁单核心用户：多为周中白领错峰与周末密集预约客群。", advice: "极力引流到支付环节，推荐合并‘高性价比拼团特售’。" },
  { name: "支付成功", value: 288, persona: "核心高值到店客：到店履约后平均给出4.9好评高粘老客。", advice: "在履约完成一刻推送‘老客召回防断卸甲特惠关怀’。" }
];

// -----------------------------------------------------------------
// 5. Styles Life Cycle Analysis & Selectable Curves
// -----------------------------------------------------------------
export const lifeCycleStyles = {
  "新品": [
    { day: 1, trials: 45, conversion: 10, phase: "测试期" },
    { day: 5, trials: 85, conversion: 12, phase: "测试期" },
    { day: 10, trials: 140, conversion: 18, phase: "成长期" },
    { day: 15, trials: 190, conversion: 22, phase: "成长期" },
    { day: 20, trials: 260, conversion: 28, phase: "成熟期" },
    { day: 25, trials: 320, conversion: 32, phase: "成熟期" },
    { day: 30, trials: 350, conversion: 35, phase: "成熟期" }
  ] as LifeCycleCurvePoint[],
  "爆款": [
    { day: 1, trials: 120, conversion: 25, phase: "测试期" },
    { day: 5, trials: 300, conversion: 35, phase: "成长期" },
    { day: 10, trials: 650, conversion: 48, phase: "成熟期" },
    { day: 15, trials: 720, conversion: 52, phase: "成熟期" },
    { day: 20, trials: 690, conversion: 50, phase: "成熟期" },
    { day: 25, trials: 550, conversion: 45, phase: "成熟期" },
    { day: 30, trials: 420, conversion: 38, phase: "成熟期" }
  ] as LifeCycleCurvePoint[],
  "衰退款": [
    { day: 1, trials: 90, conversion: 18, phase: "测试期" },
    { day: 5, trials: 150, conversion: 20, phase: "成长期" },
    { day: 10, trials: 180, conversion: 14, phase: "成熟期" },
    { day: 15, trials: 120, conversion: 8, phase: "衰退期" },
    { day: 20, trials: 80, conversion: 5, phase: "衰退期" },
    { day: 25, trials: 45, conversion: 3, phase: "衰退期" },
    { day: 30, trials: 15, conversion: 1, phase: "衰退期" }
  ] as LifeCycleCurvePoint[]
};

export const styleLifeCycleList: LifeCycleItem[] = [
  { id: "s-1", name: "微晶猫眼极光 💎", phase: "成熟期", peakTrials: 720, declineDate: "预计 2026-07-15" },
  { id: "s-2", name: "多巴胺高亮幻橘 🍊", phase: "成长期", peakTrials: 260, declineDate: "预计 2026-08-30" },
  { id: "s-3", name: "日式裸色简约 🍼", phase: "成长期", peakTrials: 190, declineDate: "预计 2026-09-10" },
  { id: "s-4", name: "梦幻冰透珊瑚 🐚", phase: "测试期", peakTrials: 85, declineDate: "测试评估中" },
  { id: "s-5", name: "巴洛克古典重彩 ⚜️", phase: "衰退期", peakTrials: 180, declineDate: "核心衰退：2026-06-15 贴议下架" }
];

// -----------------------------------------------------------------
// 6. Technician Deep Capacity Analysis
// -----------------------------------------------------------------
export const techniciansPerformanceList: TechPerformance[] = [
  { name: "娜娜 (资深顾问)", orders: 124, gmv: 23560, rating: 99.2, faultRate: 0.8, ontimeRate: 98.5 },
  { name: "小雪 (高级顾问)", orders: 98, gmv: 15480, rating: 97.4, faultRate: 2.1, ontimeRate: 96.0 },
  { name: "阿雅 (美睫主管)", orders: 85, gmv: 14200, rating: 96.8, faultRate: 1.5, ontimeRate: 99.1 },
  { name: "丽丽 (美甲顾问)", orders: 64, gmv: 8960, rating: 94.5, faultRate: 4.5, ontimeRate: 92.4 }
];

export const techStyleMatches: TechStyleMatch[] = [
  { tech: "娜娜 (资深顾问)", style: "猫眼", rating: 99 },
  { tech: "娜娜 (资深顾问)", style: "法式", rating: 98 },
  { tech: "娜娜 (资深顾问)", style: "裸色", rating: 97 },
  { tech: "娜娜 (资深顾问)", style: "多巴胺", rating: 96 },

  { tech: "小雪 (高级顾问)", style: "猫眼", rating: 92 },
  { tech: "小雪 (高级顾问)", style: "法式", rating: 96 },
  { tech: "小雪 (高级顾问)", style: "裸色", rating: 98 },
  { tech: "小雪 (高级顾问)", style: "多巴胺", rating: 94 },

  { tech: "阿雅 (美睫主管)", style: "猫眼", rating: 94 },
  { tech: "阿雅 (美睫主管)", style: "法式", rating: 92 },
  { tech: "阿雅 (美睫主管)", style: "裸色", rating: 95 },
  { tech: "阿雅 (美睫主管)", style: "多巴胺", rating: 98 },

  { tech: "丽丽 (美甲顾问)", style: "猫眼", rating: 82 }, // High error rate on cat-eye! Recommended to restrictcat-eye.
  { tech: "丽丽 (美甲顾问)", style: "法式", rating: 88 },
  { tech: "丽丽 (美甲顾问)", style: "裸色", rating: 95 }, // Loves simple nude styles! Very high score.
  { tech: "丽丽 (美甲顾问)", style: "多巴胺", rating: 90 }
];

// Current week booking workload count of 7 days
export const techWorkloadTrend = [
  { day: "周一", "娜娜": 4, "小雪": 2, "阿雅": 3, "丽丽": 1 },
  { day: "周二", "娜娜": 5, "小雪": 3, "阿雅": 2, "丽丽": 2 },
  { day: "周三", "娜娜": 6, "小雪": 4, "阿雅": 3, "丽丽": 2 },
  { day: "周四", "娜娜": 4, "小雪": 5, "阿雅": 4, "丽丽": 3 },
  { day: "周五", "娜娜": 8, "小雪": 6, "阿雅": 5, "丽丽": 5 },
  { day: "周六", "娜娜": 10, "小雪": 8, "阿雅": 6, "丽丽": 6 },
  { day: "周日", "娜娜": 9, "小雪": 7, "阿雅": 7, "丽丽": 4 }
];

// -----------------------------------------------------------------
// 7. Area Competition & Trend Catching
// -----------------------------------------------------------------
export const competitorComparisonData: CompetitorMetric[] = [
  { subject: "试戴转化率(%)", "自家": 15.4, "商圈平均": 10.2, "Top10%商家": 18.5 },
  { subject: "客单价(元)", "自家": 158, "商圈平均": 132, "Top10%商家": 195 },
  { subject: "服务翻车率(%)", "自家": 1.8, "商圈平均": 4.5, "Top10%商家": 1.2 },
  { subject: "上新速度(周/款)", "自家": 3, "商圈平均": 1.5, "Top10%商家": 4 }
];

export const priceDistributionComparison: PriceSegment[] = [
  { range: "<80元", "自家": 10, "商圈平均": 25 },
  { range: "80-150元", "自家": 50, "商圈平均": 45 },
  { range: ">150元", "自家": 40, "商圈平均": 30 }
];

export const areaGrowthTrends: TrendCard[] = [
  { style: "幻影多巴胺", increase: "+256%↑", desc: "受当红偶像组合宣传，彩虹极光及糖果色晕染搜索流量迎来同城爆发。" },
  { style: "温润白茶法式", increase: "+120%↑", desc: "办公室高质白领最新大热偏好，轻法式描白显手长且富有高级感。" },
  { style: "冰裂水光猫眼", increase: "+95%↑", desc: "盛夏清凉感设计，水晶光影AR试戴极速转化首选。" }
];
