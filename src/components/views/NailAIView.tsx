import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Bot, User, Loader2, Bell, TrendingUp, AlertTriangle, CheckCircle, X, HelpCircle, Flame, Clock, Award, Mic, MicOff, Settings, Zap, ChevronRight, TrendingDown } from "lucide-react";
import { AIBadge } from "../AIElements";
import { motion, AnimatePresence } from "motion/react";
import { useUserActionStore, UserAction } from "../../stores/userActionStore";

interface AlertData {
  id: string;
  type: "opportunity" | "risk" | "info";
  title: string;
  actionText: string;
  successText: string;
  status: "pending" | "resolved";
}

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  time: string;
  alert?: AlertData;
}

interface NailAIViewProps {
  isOpen: boolean;
  onClose: () => void;
}

// 4 premium rotating proactive push templates formatted directly as Cards
const proactiveCardTemplates = [
  {
    type: "trend" as const,
    label: "爆款趋势",
    title: "【大盘热点】马卡龙猫眼爆发",
    brief: "周边搜索热度破万，建议马上在店铺更新引流款",
    detail: "📈 【大盘趋势 • 机会推送】\n\n根据周边 500 米实时拼单客流统计，‘莫兰迪马卡龙猫眼’在各商圈搜索热度破万！目前该系列耗材本区供应短缺，属于极佳客流量真空期。\n\n💡 AI 建议：\n- 店铺即刻一键更新该引流款式至精选最前列。\n- 由美业管家向常客自动派发体验补贴券以锁流转化。",
    actionText: "一键采纳上架",
    successText: "🎉 莫兰迪马卡龙猫眼已自动追加至小程序爆款推荐橱窗！美甲物料宣传画册已推给备料室，点评引流专区即刻更新，曝光预计攀升 33% 🌟"
  },
  {
    type: "cold" as const,
    label: "冷门预警",
    title: "【款式滞销】国风渐变存量清理",
    brief: "连续14天无人问津，建议限时5折促销清退",
    detail: "🛍️ 【库存堆积与折旧风控】\n\n数据透视表明，‘复古国风渐变’系列耗料由于过季长时间闲置，面临老化折旧。目前用户试戴热力极低，建议迅速转换橱窗位。\n\n💡 AI 建议：\n- 开启限时 5 折特价拼团，清退国风在库耗材余料。\n- 将空出的推荐位，置换为高点击转化的‘冰透玫瑰粉’。",
    actionText: "一键5折秒退活动",
    successText: "🎉 5折国风清理特惠已极速挂牌！老旧物料已在系统中标记清仓，闲置前置推荐位也更新为高毛利‘冰透玫瑰粉’！✨"
  },
  {
    type: "risk" as const,
    label: "舆情风险",
    title: "【客情纠纷】莉莉安卸甲预警拦截",
    brief: "社群捕获莉莉安指甲磨损抱怨，建议致歉全免SPA挽回",
    detail: "🛡️ 【差评防火墙舆情闪电拦截】\n\n预警通报：社群监测发现新客‘莉莉安’抱怨昨日卸甲操作微热，并认为态度有些急躁。目前正值其考虑发表点评的危急窗口期。\n\n💡 AI 建议：\n- 派发专属温情电讯致歉礼遇。\n- 奉送一张免门槛‘128元极致精纯手手SPA自愈券’作为客情挽补。",
    actionText: "一键温情致歉回访",
    successText: "🎉 差评防火墙成功拦截！精美致歉问候语搭载原液手部SPA券已派送至莉莉安女士。对方回复表示感谢，并表示周末还会再次到店体验！🛡️"
  },
  {
    type: "slot" as const,
    label: "错峰排班",
    title: "【高峰满负荷】温妮排班弹性调协",
    brief: "傍晚18点静静工位约满排队，推荐柔性后错提供特茶",
    detail: "🎙️ 【运力缓冲与极速引流对齐】\n\n运力监测：今日傍晚 18:00 客流量爆满，常客温妮预约发生重叠，等待时间可能超15分钟，存在流失及低评分风险。\n\n💡 AI 建议：\n- 一键给温妮推送柔顺顺延15分钟电讯。\n- 自动赠送柠檬红茶及 10 元‘时光优雅红包’补偿，化抱怨为惊艳点评。",
    actionText: "一键柔错分配运力",
    successText: "🎉 排表极速重排妥当！温妮已欣然接受错峰调协。柠檬茶招待与10元优雅等待红包已推发其手机卡包！✨"
  }
];


function getDynamicQuickQuestions(
  context: { lastPage: string; lastAction: UserAction | null },
  recentMessages: Message[]
): string[] {
  const lastMessages = recentMessages.slice(-4);
  const messageTexts = lastMessages.map(m => m.text).join(" ").toLowerCase();

  // 1. Check Dialogue context
  // Topic A: Yesterday's orders & saturation (昨日预约量, 饱和, 错峰)
  const isYesterdayOrders = ["昨日预约", "预约饱和", "32单", "高峰期", "排会", "排队等待", "错峰"].some(k => messageTexts.includes(k));
  if (isYesterdayOrders) {
    return [
      "📅 闲时建议降多少",
      "👥 等位特饮自动发吗",
      "🎟️ 下周需加工位吗"
    ];
  }

  // Topic B: AR try-on (AR试戴, 2470, 试戴点击)
  const isARTryOn = ["ar试戴", "2,470", "2470", "试戴点击", "高意向熟客", "ar引流"].some(k => messageTexts.includes(k));
  if (isARTryOn) {
    return [
      "🎯 试戴怎么变到店",
      "💅 点评封面如何优化",
      "🛒 开启常客发券"
    ];
  }

  // Topic C: Meituan New guests (美团新客, 14人, 14位, 新客)
  const isNewGuests = ["美团新客", "14人", "14位", "问候并配置首评", "返券", "老客"].some(k => messageTexts.includes(k));
  if (isNewGuests) {
    return [
      "💬 晒图自动发红包吗",
      "🎁 老客推荐如何做",
      "👥 本周新客偏好"
    ];
  }

  // Topic D: Refund / complaints / Lilian (交易退单, 纠纷, 差评, 莉莉安, 客诉)
  const isCustomerComplaints = ["交易退单", "纠纷", "差评", "莉莉安", "客诉", "发烫", "闪电拦截", "致歉", "spa"].some(k => messageTexts.includes(k));
  if (isCustomerComplaints) {
    return [
      "🛡️ 系统如何记录补偿",
      "⚠️ 纠纷率严重吗",
      "📋 规范卸甲方案"
    ];
  }

  // Topic E: Opportunity / Discovery / Morandi (机会发现, 爆货, 莫兰迪, 猫眼)
  const isOppsDiscovery = ["机会发现", "爆款发现", "新品置顶", "拼单直降", "马卡龙猫眼", "猫眼", "莫兰迪"].some(k => messageTexts.includes(k));
  if (isOppsDiscovery) {
    return [
      "📈 首推高爆款猫眼",
      "🌟 商圈还有哪些红利",
      "🔥 周边社群如何引流"
    ];
  }

  // Topic F: Trend prediction / French style (趋势预测, 法式, 法式极光, 极光)
  const isTrendPrediction = ["趋势预测", "法式极光", "法式贴钻", "极光", "备货", "耗材"].some(k => messageTexts.includes(k));
  if (isTrendPrediction) {
    return [
      "🔮 极光备货建议",
      "📈 哪些滞销款下架",
      "🎟️ 晚高峰大促"
    ];
  }

  // Topic G: Diagnostics analysis / queuing (诊断分析, 人手延时, 错峰, 静静, 等候)
  const isDiagnostics = ["诊断分析", "人手延时", "等候防生怨", "错峰调协", "静静", "备用班表", "高峰运力"].some(k => messageTexts.includes(k));
  if (isDiagnostics) {
    return [
      "📊 娜娜顶班同步",
      "⏳ 系统如何推茶",
      "🍹 高峰等位主因"
    ];
  }

  // Topic H: Low conversion high try-on styles (高试戴低预约, 款式详情, 冰透裸粉)
  const isStyleDetail = ["高试戴", "低预约", "款式详情", "冰透裸粉", "显白", "深层机会"].some(k => messageTexts.includes(k));
  if (isStyleDetail) {
    return [
      "💅 点击高下单低怎么破",
      "🔍 拼团大促引流",
      "🎨 优化显白款式词"
    ];
  }

  // Topic I: Action Advice chosen (行动建议, 建议采纳)
  const isActionAdvice = ["意见采纳", "行动建议", "行动方案", "采纳", "促销及人效对齐"].some(k => messageTexts.includes(k));
  if (isActionAdvice) {
    return [
      "📊 方案采纳后效果",
      "💡 方案备料预测",
      "⏰ 高峰调度机制"
    ];
  }

  // Topic J: Operational Submodules: Data / Vacancies (数据分析, 营收, 空余运力, 非忙时, 8.2折)
  const isDataAnalysis = ["数据分析", "工空闲", "利用率", "空挡", "闲余运力", "8.2折", "营收", "利润", "客单价", "账"].some(k => messageTexts.includes(k));
  if (isDataAnalysis) {
    return [
      "🎟️ 派发闲时 8.2 折券",
      "📈 半年王牌排行",
      "⏳ 今日技师错峰占比"
    ];
  }

  // Topic K: Operational Submodules: Group Buy (团购促销, 拼团, 秒拼, 同行, 优惠促销)
  const isGroupBuy = ["团购", "秒拼", "双人同行", "同行", "拼单", "裂变"].some(k => messageTexts.includes(k));
  if (isGroupBuy) {
    return [
      "💅 上架三人拼单",
      "🏆 对比同圈优势",
      "🎟️ 周中限额抢购"
    ];
  }

  // Topic L: Operational Submodules: User operation (用户经营, 晒单, 留存, 老客, 回购)
  const isUserOp = ["用户经营", "晒单", "美誉度", "滋养", "回购", "晒图点评", "常客", "老客"].some(k => messageTexts.includes(k));
  if (isUserOp) {
    return [
      "💬 防恶意晒图刷单",
      "🎁 派常客体验券",
      "👥 老客占比分析"
    ];
  }

  // Topic M: Operational Submodules: Shift schedule / roster (排班管理, 排班, 班次, 班岗, 考勤)
  const isShiftSchedule = ["排班管理", "排班", "静静", "娜娜", "班次", "班岗", "工位", "冲突", "错峰"].some(k => messageTexts.includes(k));
  if (isShiftSchedule) {
    return [
      "📅 排班表怎么同步",
      "⏳ 迟到赠茶核销吗",
      "📋 预测明日预约"
    ];
  }

  // Topic N: Staffing: Add technician (添加技师, 我的-添加技师, 美甲顾问)
  const isAddTech = ["添加技师", "新店员", "美甲师", "考勤", "审批"].some(k => messageTexts.includes(k));
  if (isAddTech) {
    return [
      "📋 安排新员上班表",
      "💰 设置各技师提成",
      "📈 挂载美团店员"
    ];
  }

  // Topic O: Automation Setting (自动化设置, 托管, 阀值, 自动化)
  const isAutomation = ["自动化设置", "自动拦截", "托管", "免签", "免核签", "客诉自愈"].some(k => messageTexts.includes(k));
  if (isAutomation) {
    return [
      "⚙️ 开启限时托管服务",
      "🛡️ 设定卡券全免阈值",
      "📋 AI 巡回日志"
    ];
  }

  // Topic P: Promotion Design / push text (促销设计, 营销推文, 宣传, 文案, 种草)
  const isPushText = ["促销设计", "营销开单", "文案", "宣传", "种草", "推送"].some(k => messageTexts.includes(k));
  if (isPushText) {
    return [
      "🔥 导出朋友圈文案",
      "🛍️ 营销绑定团单吗",
      "💬 常客群发大促"
    ];
  }

  // -------------------------------------------------------------
  // 2. If no matching ongoing dialogue keyword, look at screen context
  // -------------------------------------------------------------
  const { lastPage, lastAction } = context;

  if (lastPage === "首页" || lastPage === "主页") {
    if (lastAction && lastAction.target.includes("指标:昨日预约量")) {
      return [
        "📅 分析昨日预约",
        "👥 临时调度技师",
        "🎟️ 派发闲时特惠"
      ];
    }
    if (lastAction && lastAction.target.includes("指标:AR试戴点击量")) {
      return [
        "🎯 提升 AR 转化",
        "💅 猫眼绑定首发",
        "🛍️ 优化低点击款"
      ];
    }
    if (lastAction && lastAction.target.includes("指标:美团新客")) {
      return [
        "👥 新客发召回券",
        "🎁 启动好评留客",
        "💬 指导温情互动"
      ];
    }
    if (lastAction && (lastAction.target.includes("指标:交易退单") || lastAction.target.includes("纠纷"))) {
      return [
        "⚠️ 莉莉安一键退歉",
        "🛡️ 1.2%纠纷成因",
        "📋 发128元理疗卡"
      ];
    }
    return [
      "📈 分析首页四项指标",
      "🔥 本周商圈热门推荐",
      "⏰ 晚峰运力错峰诊断"
    ];
  }

  if (lastPage === "款式") {
    if (lastAction && (lastAction.target.includes("高试戴") || lastAction.target.includes("低转化") || lastAction.target.includes("高点击"))) {
      return [
        "🔍 点击高下单低成因",
        "💡 优化此爆款详情",
        "🎯 新品预约直通车"
      ];
    }
    return [
      "💅 获取公域热搜词",
      "🛍️ 批量打上推荐标",
      "🔥 本周最热销款式"
    ];
  }

  if (lastPage === "运营") {
    return [
      "🎟️ 闲时8.5折特惠",
      "⏰ 诊断今日空闲时段",
      "🛠️ 下架低热耗材货品"
    ];
  }

  if (lastPage === "设置" || lastPage === "设置与管理" || lastPage === "店员" || lastPage === "我的") {
    return [
      "📋 排表同步管理",
      "⚙️ 调整防御拦截阈值",
      "👥 明星店员特遣设置"
    ];
  }

  // -------------------------------------------------------------
  // 3. Absolute Fallback when there is nothing else
  // -------------------------------------------------------------
  return [
    "🔥 推荐最佳猫眼",
    "⏰ 下下午闲时填充",
    "⚠️ 退款纠纷预警",
    "📊 本月营收诊断"
  ];
}

// React Custom Hook to fetch & refresh dynamic questions
export function useQuickQuestions(messages: Message[]) {
  const [questions, setQuestions] = React.useState<string[]>([]);
  const lastPage = useUserActionStore((state) => state.lastPage);
  const lastAction = useUserActionStore((state) => state.lastAction);
  const timestamp = useUserActionStore((state) => state.timestamp);

  const refresh = React.useCallback(() => {
    const context = { lastPage, lastAction };
    const dynamicQs = getDynamicQuickQuestions(context, messages);
    setQuestions(dynamicQs);
  }, [lastPage, lastAction, messages]);

  useEffect(() => {
    refresh();
  }, [lastPage, lastAction, timestamp, messages, refresh]);

  return { questions, refresh };
}

export const NailAIView: React.FC<NailAIViewProps> = ({ isOpen, onClose }) => {
  const [proactiveCards, setProactiveCards] = useState<any[]>([
    {
      id: "proactive-opp-trend",
      type: "trend",
      label: "爆款趋势",
      title: "【爆款趋势】晶石猫眼爆发",
      brief: "周边 500 米晶石猫眼搜索爆发超 180%，推荐拼团抢客",
      detail: "📊 【爆货透视与竞争策略】\n\n大盘定位监控表明，‘莫兰迪马卡龙晶石猫眼’在本区域美甲圈白领点击 and 预购深度指数急速攀升。目前周边仅有 1 家店备有特定现成耗材配石，是绝对的蓝海机遇！\n\n💡 AI 建议：\n- 立即挂钩门店点评首推词「晶石猫眼高奢上手」\n- 点评自动派放 15 元体验券以吸引黄金公域白领精准转化。",
      actionText: "一键挂载首推词并抢流",
      successText: "🎉 点评挂载升级成功！‘晶石猫眼’主题精选已关联至您的小程序推荐最前列，向周边写字楼意向熟客推发出的15元体验优惠券已在常客群完成精准派布！💅",
      resolved: false,
      postponed: false
    },
    {
      id: "proactive-risk-cold",
      type: "cold",
      label: "冷门预警",
      title: "【冷门预警】复古国风连续空仓",
      brief: "复古款已 14 天无人问津，建议5折清退或淘汰配品",
      detail: "🛍️ 【库存堆积与折旧风控】\n\n数据分析指出，‘复古国风渐变’耗料由于过季长时间闲置，面临胶水活性老化。试戴热力转化率降至 1.2% 的历史低位。\n\n💡 AI 建议：\n- 开启限时 5 折拼团消纳活动，迅速消化现有辅料库存；\n- 释放前推荐位，将其更新为更强势的‘冰透裸粉猫眼’。",
      actionText: "一键启动5折秒退活动",
      successText: "🎉 5折消存特惠方案上线！线上大众团购及美团线上特折专场已挂牌。技师工位闲置物料已达成100%全循环应用。🌟",
      resolved: false,
      postponed: false
    },
    {
      id: "proactive-risk-bad",
      type: "risk",
      label: "翻车风险",
      title: "【翻车风险】莉莉安卸甲余热抱怨",
      brief: "群聊发现卸甲烫手反馈，建议专属全免理疗券防差评",
      detail: "🛡️ 【差评闪电拦截闭环】\n\n监测到昨日来访的社群顾客‘莉莉安’在熟客交流群里提及‘卸甲有点热，过程有一点点急躁’。本阶段是顾客做出差评纠纷判断的危险窗口。\n\n💡 AI 建议：\n- 店家娜娜闪发专属温情致歉礼话电讯\n- 派送 1 张空挡全免‘手部深层修护 SPA 体验礼遇券’（全价值 ¥128）作为高尊红利补偿，一键化解摩擦。",
      actionText: "一键制导舆情回访",
      successText: "🎉 舆情防火墙拦截生效！搭载原液护理SPA的温润致歉短信已下发至莉莉安。对方群里大赞：‘店家效率态度直接拉满，周末必再去体验SPA！’🛡️",
      resolved: false,
      postponed: false
    },
    {
      id: "proactive-opp-slot",
      type: "slot",
      label: "空档填充",
      title: "【空档填充】今夜运力错峰建议",
      brief: "今夜 18:00 档技师娜娜预约冲突，建议秒推自动错峰",
      detail: "⏳ 【运力缓冲与白领优雅等待】\n\n今日傍晚 18:00 白领预约顾客温妮与前置卸甲的实操延时形成 15 分钟重合。传统强迫到店干等极易触发焦虑负评分。\n\n💡 AI 建议：\n- 协调备班技师分检，并一键发短信给温妮时间自动后错15分钟；\n- 同步奉送 10 元‘时光暖心体验红包’和一杯高阶柠檬红茶招待，变等待摩擦为口碑爆点。",
      actionText: "一键调遣并错峰弹性微调",
      successText: "🎉 时间极客排表自动顺应成功！温妮欣然接受微幅延后调整，并回馈好评：‘太精细了，第一次见到这么前置为顾客考虑等待期的店，直接五星！’✨",
      resolved: false,
      postponed: false
    }
  ]);

  const [selectedDetailCard, setSelectedDetailCard] = useState<any>(null);
  const lastPage = useUserActionStore((state) => state.lastPage);
  const lastAction = useUserActionStore((state) => state.lastAction);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "greet",
      sender: "ai",
      text: "👋 下午好，娜娜主理人！我是店内的 AI 智能经营伙伴「Nail AI」。今天全店营业指标稳健，‘晶石猫眼’和‘多巴胺马卡龙’的搜索热度触发新爆点！\n\n我已为您在顶部的智能诊断栏准备了 4 项核心利润增长策略，请滑动卡片进行一键决策采纳哦！✨",
      time: "15:23"
    }
  ]);

  // Method to insert a proactive diagnostic card at the head of the array (max 10 cards)
  const addCard = (cardData: {
    type: "trend" | "cold" | "risk" | "slot";
    label: string;
    title: string;
    brief: string;
    detail: string;
    actionText: string;
    successText: string;
  }) => {
    const cardId = `proactive-push-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const newCard = {
      ...cardData,
      id: cardId,
      resolved: false,
      postponed: false
    };

    setProactiveCards(prev => {
      // Deduplicate elements with identical title to avoid noise clutter
      const filtered = prev.filter(c => c.title !== newCard.title);
      return [newCard, ...filtered].slice(0, 10);
    });
  };

  const [inputText, setInputText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Speech Recognition States
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const recognitionRef = useRef<any>(null);

  // Dynamic Quick Suggestions using custom hook
  const { questions, refresh } = useQuickQuestions(messages);

  // 1. Initialize Speech Recognition API
  useEffect(() => {
    const SpeechLib = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechLib) {
      setSpeechSupported(false);
      return;
    }

    try {
      const rec = new SpeechLib();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "zh-CN";

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        if (event.results && event.results[0] && event.results[0][0]) {
          const text = event.results[0][0].transcript;
          if (text) {
            setInputText(prev => prev + text);
          }
        }
      };

      rec.onerror = (event: any) => {
        console.warn("Speech Recognition Error:", event);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    } catch (e) {
      console.error("Speech Init failed", e);
      setSpeechSupported(false);
    }
  }, []);

  // 2. Proactive stream pushing (Every 60 seconds rotate)
  useEffect(() => {
    if (!isOpen) return;

    let templateIndex = 0;

    const interval = setInterval(() => {
      const template = proactiveCardTemplates[templateIndex];
      
      // 1. Core push directly added as card to top list
      addCard(template);

      // 2. Add an elegant conversational summary bubble of a single sentence in the speech flow
      const cleanTitle = template.title.replace(/【.*?】/, "");
      const simpleMsg: Message = {
        id: `proactive-notify-${Date.now()}`,
        sender: "ai",
        text: `💡 AI 实时研报升级：我刚刚在顶层滑动栏为您剖析了最新的 **「${template.label} · ${cleanTitle}」** 研报，请直接点击该卡片进行智能采纳噢！`,
        time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
      };

      setMessages(prev => [...prev, simpleMsg]);

      // Highlight trigger index rotation
      templateIndex = (templateIndex + 1) % proactiveCardTemplates.length;
    }, 60000);

    return () => clearInterval(interval);
  }, [isOpen]);

  // 2.5 context sensing hook
  useEffect(() => {
    if (!isOpen) return;

    // Fetch latest context from our Zustand store
    const { lastPage, lastAction } = useUserActionStore.getState();

    let cleanText = "";
    let cardData: any = null;
    const currentTime = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });

    if (lastAction) {
      if (lastAction.target.includes("指标:昨日预约量")) {
        cardData = {
          type: "trend",
          label: "预约饱和",
          title: "【客流提效】昨日预约32单饱和调度",
          brief: "昨日预约32单到店率89.7%，建议微调高峰错峰防等位",
          detail: "📅 【预约时段错峰与饱和度控制】\n\n监控反馈：昨日新增预约32单，到店率89.7%。高峰期有短暂排队等待，容易引发评分摩擦。\n\n💡 AI 建议：\n- 开启‘非忙时分流补贴’，在前台自动将 14:00 及 16:00 两个中度空仓时段标价降 15 元；\n- 开启 AI 饱和预警，在今日大盘中对等位大于15分钟的高活常客奉送柠檬红茶及 10 元暖心礼遇。",
          actionText: "一键调配合理错峰",
          successText: "🎉 运力均衡策略已极速下发！闲散时段折流券已开始展现，今天下午的技师娜娜 and 备用班表已弹性舒畅地承接等位高峰！⚔️"
        };
        cleanText = "📅 主理人下午好，捕捉到您刚才在主页关注了「昨日预约量」关键指标。针对昨日 32 单预约表现与今日波峰运力，我已在顶层生成了【预约特配调谐】策略卡。面对高峰排队，我们要现在一键发布非忙时段折扣券从而缓解到店排队压力吗？✨";
      } else if (lastAction.target.includes("指标:AR试戴")) {
        cardData = {
          type: "trend",
          label: "点击锁仓",
          title: "【AR引流】试戴2,470次激发锁仓",
          brief: "2,470次点击热度空前，建议公域多渠道直降转换",
          detail: "🎯 【点击热力激发与直降预约】\n\n点击量分析：AR 试戴在白领客群中取得了 2,470 次火热尝试（大幅提升 35%），表明了对「莫兰迪晶石猫眼」等潮流极光的极强意愿。\n\n💡 AI 建议：\n- 自动将热搜度前 3 的爆款挂钩点评专属挂牌词「常客上皮无暗沉推荐」；\n- 对近期在周边写字楼发生过试戴点击的意向加购新老客自动发配 15 元大促直入券，以激发即时转化交易。",
          actionText: "一键启动公域锁仓",
          successText: "🎉 AR爆款裂变包极速挂载成功！周边高活跃潜客常在美团专区收到15元直推折券，线上曝光及锁单转换率预计提振42%以上！💅"
        };
        cleanText = "🎯 收到主理人！您刚才审阅了「AR 试戴点击量」重要运营指标。为了把 2,470 次极高试戴点击充分转化为在店实到业绩，我已经在顶部为您新增了【AR点击转化爆发】机会卡片。我们需要现在一键对这批写字楼高意向熟客派发推荐直降优惠券锁单吗？🛍️";
      } else if (lastAction.target.includes("指标:美团新客")) {
        cardData = {
          type: "trend",
          label: "新客留存",
          title: "【美团裂变】14人美团新客全线沉淀",
          brief: "本期美团新客带来数14人高涨22%，建议派布晒单体验返单",
          detail: "👥 【新客首单关存与裂变循环】\n\n数据透视：本期美团带来新客高达 14 人（逆势攀满22%），口碑和常客熟化率极有潜力。当前是趁热锁存、促进首评的黄金极段。\n\n💡 AI 建议：\n- 为这 14 位新客专有账户中智能下发‘晒图点评返全价值10元体验返单红包’；\n- 自动推发新店店庆精美无暇返图集，提升点评曝光星级。",
          actionText: "一键制导评价关怀",
          successText: "🎉 新客裂变政策推送成功！已定向为这14名本周新客奉发了点评高评分晒图抵扣红包，引导评价及二次复购转化率预计抬升35%! 👥"
        };
        cleanText = "👥 娜娜主理人下午好，监控到您刚才查阅了「美团新客带来数」指标。为了帮您完美留存和爆发这 14 位新客口碑，我已在顶层首张机会卡中追加了【新客首评复利】提效包。我们要不要智能下发问候并配置首评带图红包返券？💬";
      } else if (lastAction.target.includes("指标:交易退单") || lastAction.target.includes("纠纷")) {
        cardData = {
          type: "risk",
          label: "自愈防爆",
          title: "【差评拦截】1.2%纠纷客诉拦截自愈",
          brief: "当前交易纠纷率 1.2%，中差评有起伏，建议一键发放自愈SPA券",
          detail: "🛡️ 【差评与舆情拦截深度自愈】\n\n自愈预警：当前纠纷率为 1.2%，有极小幅度的手痒起翘投诉迹象。差评价可能引发美团大盘权重和到店转化率滑坡。\n\n💡 AI 建议：\n- 开启 Nail AI 差评智能拦截，由客服自动推发歉意问讯电讯；\n- 自动派送 [全值¥128深层精纯手部SPA体验券] 加快化解客诉摩擦，使差评消融在退换纠纷之前。",
          actionText: "一键启动纠纷全息自愈",
          successText: "🎉 客情高危红线拦截完成！问候短信伴随无门槛美手全奢SPA体验已自动飞至有退款折单意向的几位新客，危机顺利拆除在差评发表前！🛡️"
        };
        cleanText = "🛡️ 预警介入！我监测到您刚审视了「交易退单与纠纷率」指标。当前 1.2% 客诉起伏需要高度警惕。我已为您在顶置栏里放入了【交易中差评闪电自愈】闪瞬拦截机会卡。我们要现在即时启动自动拦截，向近期面临摩擦意向的高危客户派发128元极致精纯Spa尊享修补券吗？🛡️";
      } else if (lastAction.target.includes("首页-风险预警")) {
        cardData = {
          type: "risk",
          label: "舆情阻断",
          title: "【客情纠纷】客诉差评即时闪击化解",
          brief: "莉莉安女士抱怨卸甲过程微热，建议发放致歉理疗SPA券防差评",
          detail: "🛡️ 【舆情防火墙拦截】\n\n自愈预警：您刚刚触发了首页风险预警。核心隐患在于卸甲过程由于磨削阻击产生手部受热微词。\n\n💡 AI 建议：\n- 店家自动派送极致温润歉意电讯；\n- 一键派发 128 元深层精纯手部SPA礼遇抵用，变磨削生硬为口碑红利点。",
          actionText: "一键回访化解摩擦",
          successText: "🎉 舆情防火墙闭环生效！致歉礼遇已交接至莉莉安，危机顺利化解！🛡️"
        };
        cleanText = "🛡️ 主理人好！我注意到您刚刚正在查看首页的「风险预警」版面。由于卸甲轻微发烫，莉莉安女士(客诉纠纷1.2%)存在情绪积高差评的漏洞。我已为您定制了 [差评闪电拦截与致歉全免SPA] 卡片并置于顶部滑动栏中（可一键制导自动客情挽回）。我们要现在一键开启自愈派发，还是先为您查询莉莉安近期的多维历史消费档案？⚙️";
      } else if (lastAction.target.includes("首页-机会发现")) {
        cardData = {
          type: "trend",
          label: "爆货发现",
          title: "【爆款发现】晶石猫眼大白领客流机会",
          brief: "商圈热搜猛涨180%，推荐拼大牌团优惠直推锁屏",
          detail: "📈 【爆货热度爆破推荐】\n\n大盘监控：您刚才在主页开启了机会发现模块。本商圈周边‘马卡龙晶石猫眼’热度飞升，是首选引流利器。\n\n💡 AI 建议：\n- 立即挂钩门店点评首推词「上手巨显白精雕猫眼」；\n- 点评自动派放 15 元体验券抓住白领客群流量真空。",
          actionText: "一键抢挂推荐词引流",
          successText: "🎉 机会挂载成功！马卡龙猫眼系列已一秒追加到前橱，点评黄金大牌页已获得高敏搜索加权！🌟"
        };
        cleanText = "📈 娜娜主理人下午好！看到您刚才在探索首页的「机会发现」版面。大盘热力分析显示，商圈对‘莫兰迪马卡龙猫眼’与‘多巴胺碎钻’的搜购热度极为旺盛，这是千万级的新客增量入口。我已经把【新品置顶挂载首推】和【AR点击秒销高转化】卡片置顶准备妥当。我们需要立刻把这两个爆款一键挂载至点评首页橱窗去拉动千万级公域新客流量吗？✨";
      } else if (lastAction.target.includes("首页-趋势预测")) {
        cardData = {
          type: "trend",
          label: "趋势引流",
          title: "【趋势引流】法式极光贴水钻抢量周备货",
          brief: "商圈周末白领偏好重度攀升，建议一键启动抢发预备",
          detail: "🔮 【大盘偏爱度预备指南】\n\n趋势捕获：大盘测算下周‘法式极光贴钻’热度深度指数预计上昂52%↑。高阶客单利润爆发正在窗口期。\n\n💡 AI 建议：\n- 点评立即上挂「周五六夜间专享」贴钻体验优惠新品；\n- 开启 Nail AI 智能预采购补货。",
          actionText: "一键备料及挂牌秒拼",
          successText: "🎉 耗材补料清单采购任务下发成功，法式极光新品专属直降挂扣大众点评，转化预计提振 +45% 🔮"
        };
        cleanText = "🔮 您好主理人！我捕捉到您停留在「趋势预测」页面。根据目前周边写字楼的午休与夜间消费节拍，莫兰迪马卡龙猫眼及法式贴钻搜索热度高涨，大盘算力已经为咱们铺设好了【趋势爆款前置备货与挂牌】策略卡。您想深入了解并同步下架部分低热货品为法式贴钻腾退推荐位吗？🔮";
      } else if (lastAction.target.includes("首页-诊断分析")) {
        cardData = {
          type: "trend",
          label: "诊断增效",
          title: "【诊断推荐】预约重叠和等候防生怨缓冲",
          brief: "昨日饱和到店，人手延时重叠易生焦躁，建议微调班次调度",
          detail: "📊 【服务饱和度缓冲保障】\n\n瓶颈捕捉：昨日实到32单高饱和，服务用时由于顾客手部延时，产生短暂20分钟排队过道积压。\n\n💡 AI 建议：\n- 开启一键错峰派调方案；\n- 自动预留在下午18:00之后备用机动技师娜娜协助削峰。",
          actionText: "一键均衡班表并赠饮茶抵",
          successText: "🎉 均衡调度就绪！周五六晚班运载顺调拉宽15分钟，等候赠饮橙茶抵扣券下发完成，摩擦完美调谐！⚔️"
        };
        cleanText = "📊 主理人您好！您刚才对「诊断分析」进行了探查。综合我们 89.7% 的到店预约率和 1.2% 的退单纠纷率，整体表现处于良性，但在客流满载与技师等位等待的处理上还有优化的金矿。我已在顶层生成了【运力饱和错峰调协】的提升策略卡，一键即可合理分配忙闲工位！我们要不要现在开启？📊";
      } else if (lastAction.target.includes("高试戴低预约款式")) {
        cardData = {
          type: "trend",
          label: "转化破局",
          title: "【转化破局】高点击低转化冲量策略",
          brief: "‘高试戴低预约’货品点击旺盛但卡单，建议限时直降拼发引流",
          detail: "🎯 【转化率闭环提升】\n\n监测到您刚才在巡视款式阵列中‘高试戴、低预约’的分析四象限。针对点击旺盛但锁单薄弱的主打款式，极速打通漏斗是当前的黄金爆发点。\n\n💡 AI 建议：\n- 立即针对该象限货品定制专属‘限时直降50元’裂变拼团优惠；\n- 点评自动挂载周边常客公域黄金强推，预计锁单提振 +45%↑",
          actionText: "一键生成拼团特惠",
          successText: "专属降价50元的【特惠限时拼团礼包】已经极速上线并同步至运营推荐面板！周边2.5公里的潜在客群匹配优惠推送，曝光率预计上涨45%！💅"
        };
        cleanText = "💅 下午好！我捕捉到您刚才在款式页面深入查阅了「高试戴、低预约款式」的四象限面板。这批商品虽然人气火热，但成交漏斗被卡住了。主因是顾客对实际肤色显黑感到担忧。我已经为您在顶层备好了【上手显白破冰与直降预约】特惠包，我们要不要现在开启大白领拼单直降，打通成交链条？💅";
      } else if (lastAction.target.includes("款式详情")) {
        const styleName = lastAction.metadata?.styleName || "冰透裸粉";
        cardData = {
          type: "trend",
          label: "爆款趋势",
          title: `【上手破冰】${styleName} 转化升级`,
          brief: "本周该款点击较高但下单较慢，建议挂载上手显白主推标签",
          detail: `💅 【显白暗示与成交拉动】\n\n数据智能监测：款式‘${styleName}’近一周点击量极高达 340 次，但下单预约率低于日常转化指标。瓶颈在于顾客对實際上皮是否有‘偏黑、偏厚’暗沉的肤色隐忧。\n\n💡 AI 建议：\n- 一键上线挂连「手黑亲测巨显白」、「轻颜贴合」上手主推属性。\n- 结合向意向常客推送 15 元裂变立减新手券，快速破雪。`,
          actionText: "一键关联主推标签并下券",
          successText: `🎉 【上手巨显白】主推标签挂接成功！美团门店专区已自动向2公里近亲写字楼常客发配15元立减抵用，新客体验加推方案已全面并发！💎`
        };
        cleanText = `💅 您好主理人！看到您刚才在关注高级款式【${styleName}】的详细档案。根据后台算力监测，这个款式在白领中热度虽然高涨，但有部分新客因为实际上皮白皙度存疑而迟疑。我已经在顶部卡片里追加了【${styleName}上手显白机会研报】一键挂接属性和发券，我们要立刻启用该方案把人气转为实存业绩吗？✨`;
      } else if (lastAction.target.includes("首页-选择行动建议")) {
        const adviceName = lastAction.metadata?.adviceName || "行动建议";
        cardData = {
          type: "trend",
          label: "建议采纳",
          title: `【智能诊断】采纳 [${adviceName}] 方案`,
          brief: `已快速建立 ${adviceName} 行动闭环，建议一键发布促销挂树`,
          detail: `📈 【决策分析与执行建议】\n\n决策捕捉：您刚才在主页审阅并选择了‘${adviceName}’行动方案。该建议有望达成可观增长指标。\n\n💡 AI 建议：\n- 立即为该行动下发专配的点评引流套餐；\n- 调整前台技师娜娜周末备岗排工。`,
          actionText: "一键确认执行行动策略",
          successText: "🎉 行动建议大获成功！点评置顶引流与技师班岗顺畅错开，店铺日流水预期提振达30%！🌟"
        };
        cleanText = `⚡ 主理人好！我注意到您刚才在主页关注并选择了「首页-行动建议: ${adviceName}」。为了将该智慧落地、极佳化其经营复利，我已在顶层备好了【${adviceName}促销及人效对齐落地】机会卡，现在要不要一键同步至点评前台和常客沟通群中激活抢流？✨`;
      } else if (lastAction.target.includes("运营-数据分析子模块") || lastAction.target.includes("数据分析子模块")) {
        cardData = {
          type: "slot",
          label: "空档填充",
          title: "【运力填充】非忙时回温增益",
          brief: "今日下午部分工段存在极多余白运力，建议定发8.2折预约秒发",
          detail: "⏳ 【非忙时闲置产能填充】\n\n门店产能追踪：今日下午 15:30 - 17:30 主店仍留存约 24% 的技师机动等位工分，空档干耗较多。\n\n💡 AI 建议：\n- 一键派布‘非忙时专属 8.2 折空闲卡档限时特惠体验券’。\n- 点评后台自动捕捉近期周边有收藏加购行为的高活熟客发券填充，锁死闲白状态。",
          actionText: "一键发配置低谷体验券",
          successText: "🎉 闪瞬非忙专享8.2折预约券发布成功！已定向呼叫 15 位近期在店周边有收藏行为的高活跃常客。等您好消息！⏳"
        };
        cleanText = "⚖️ 检测到主理人刚才正在查看「运营 - 数据分析」子模块大盘。当前重点关注的是如何最大化时段荷载人效。因为 15:30 - 17:30 期间全店闲余运力达到了 24%，极不划算。我已经把对应的【非忙时客流大促秒杀】研报卡推到了顶层，我们要一键派布 8.2 折限时特惠，自动拦截写字楼常客收藏盘吗？🚀";
      } else if (lastAction.target.includes("运营-团购促销子模块") || lastAction.target.includes("团购促销子模块")) {
        cardData = {
          type: "trend",
          label: "团购增益",
          title: "【特色拼爆】美团爆款常客社交拼团",
          brief: "拼爆低谷猫眼款式，建议一键发布特邀专惠",
          detail: "💅 【拼爆活动与社交裂变】\n\n业务背景：您偏好进行特色团购。根据当下商圈，通过发布「限时特推双人同行拼单」可获得点评裂变增长。\n\n💡 AI 建议：\n- 上线莫兰迪马卡龙猫眼引流三人秒拼；\n- 设置点评常客积分翻倍红利。",
          actionText: "一键挂载美团拼单",
          successText: "🎉 拼团套餐已极速通过免签审核！周边1公里意向用户今日手机美团点评置顶区已开始展示“莫兰迪晶石引流秒杀拼团”，曝光飙绿！🛍️"
        };
        cleanText = "🎟️ 主理人下午好！您刚刚在查看「运营 - 团购促销」配置，这可是公域老客留存及新店大比拼的核心。针对猫眼及国风过季物料，我已为您在顶置推荐栏里铺设好了【限时常客双人同行秒拼自愈】策划研报，我们要现在一键采纳上推前台促销吗？🛍️";
      } else if (lastAction.target.includes("运营-用户经营子模块") || lastAction.target.includes("用户经营子模块")) {
        cardData = {
          type: "trend",
          label: "极致留存",
          title: "【新客维存】晒单得SPA抵免关怀卡",
          brief: "本周美团流入新客14人，建议指定五星带图回购奖励自愈",
          detail: "👥 【新客首单常客熟化闭环】\n\n新客分析：流入了14位高质量写字楼新客。引导首单产出带图真实好评将极大提振周边排名星级。\n\n💡 AI 建议：\n- 定向对新客手机卡发送首单温情问讯；\n- 补偿晒单优惠10元直降红包并附加极致SPA体验权。",
          actionText: "一键一秒派送新客大礼",
          successText: "🎉 晒图返红包礼包发送成功！本周新入14名新客人手一份回访通知与SPA代金返单卡，锁存成功率抬升35%! 👥"
        };
        cleanText = "👥 娜娜主理人下午好！看到您刚才深入阅览了「运营 - 用户经营」档案。本周流进的 14 位美团高品质新客是咱们店美誉度升级的核动力。我已经将这批意向常客的【晒图点评获十元返现与极致手手SPA】回馈提效包挂在滑动栏最前，我们要立刻一键采纳发送吗？💬";
      } else if (lastAction.target.includes("运营-排班管理子模块") || lastAction.target.includes("排班管理子模块")) {
        cardData = {
          type: "slot",
          label: "班表调协",
          title: "【饱和峰值】高峰运载重排及错峰抵扣券",
          brief: "傍晚18:00起排班延时超载，建议弹性特遣机动娜娜抢班",
          detail: "⏳ 【时段柔人效性调岗方案】\n\n排岗位核查：主技师静静18点预约严重扎堆。娜娜目前备用。强制让顾客等会损害店铺星评。\n\n💡 AI 建议：\n- AI 智能特指机动娜娜上机协助；\n- 自动发放10元‘优雅茶饮抵扣’抵消排队焦虑。",
          actionText: "一键特调度娜娜并直配红茶",
          successText: "🎉 弹性班表自动顺延完成！备用娜娜已被推至高峰，10元优雅柠檬茶红包已飞至预约常客温妮手中，等候摩擦完全消失！⏳"
        };
        cleanText = "📅 您好主理人！捕获到您刚刚审查了「运营 - 排班管理」班次大盘。为了在 18:00 晚高峰完美调和大师傅已被约满、常客原地干等易留中差评的尴尬局面，我已算好了娜娜技师机动顶班表。顶栏决策区已经生成对应的【高峰机动运力弹性班岗调对】提效卡，我们要一键秒遣并同步下发柠檬红茶补贴券给常客吗？⏳";
      } else if (lastAction.target.includes("运营-数据分析:筛选") || lastAction.target.includes("筛选今日") || lastAction.target.includes("筛选本周") || lastAction.target.includes("筛选本月")) {
        const timeRangeLabel = lastAction.metadata?.range === "today" ? "今日" : lastAction.metadata?.range === "week" ? "本周" : "本月";
        cardData = {
          type: "slot",
          label: "时间精算",
          title: `【数据透视】针对 ${timeRangeLabel} 指标之低谷自愈`,
          brief: `已捕获 ${timeRangeLabel} 运营中由于波动产生的空余运力，推荐一键自愈大促`,
          detail: `📅 【低谷溢余产能拦截】\n\n营业报告：监控表明 ${timeRangeLabel} 内咱们店营收偏良性，但波谷闲空干耗较多。\n\n💡 AI 建议：\n- 推出限时拼单折扣拦截周边写字楼熟客。`,
          actionText: `一键下发 ${timeRangeLabel} 特享直减秒券`,
          successText: `🎉 锁温精配成功！针对 ${timeRangeLabel} 阶段低谷的限时折扣已精准挂件并同步大白领，客单量预期攀升14.5% ! ⏰`
        };
        cleanText = `📅 收到！您刚刚细审了「运营 - 数据分析」大盘中针对【${timeRangeLabel}】段的数据。大算力捕捉到本周期常客到店漏斗顺滑，但技师非忙时段利用率存在优化的黄金缺口，我已把【${timeRangeLabel}波谷闲档一键特享】闪充包推到了顶层机会卡中，我们要现在布置派下吗？⏱️`;
      } else if (lastAction.target.includes("添加技师") || lastAction.target.includes("我的-添加技师")) {
        const techName = lastAction.metadata?.techName || "店员";
        cardData = {
          type: "slot",
          label: "班表批准",
          title: `【弹性排班】审批 ${techName} 班表方案`,
          brief: `已自动配置 ${techName} 周末备岗引流班表，推荐一键下达核准`,
          detail: `📋 【新顾问班岗极速分配】\n\n新入人员：顾问美甲师 ${techName}。入职初期为其排定周末错峰跟组，可无痛分流在店等位高峰。\n\n💡 AI 建议：\n- 将 ${techName} 调进非忙时段体验组，开启 Nail AI 自动饱和派料自愈策略。`,
          actionText: `一键审批 ${techName} 班岗策略`,
          successText: `🎉 排岗核准成功！${techName} 的工作排位已批量下挂，前台系统及班岗位即时同步，全周客源饱满承载度提振 14%！📋`
        };
        cleanText = `📋 主理人好！捕捉到您刚刚在「我的」面板为店铺新增了美甲顾问【${techName}】。新美甲师的到来能显著增加我们周末高峰的承载力。为了帮新顾问平滑获客、缩短工位虚空。我已在顶部滑动研报区生成了【${techName}周末错峰周班表平衡】方案，现在一键审批采纳吗？💖`;
      } else if (lastAction.target.includes("自动化设置") || lastAction.target.includes("我的-自动化设置")) {
        cardData = {
          type: "trend",
          label: "托管提效",
          title: "【AI托管】开启 Nail AI 免签自愈总管大班",
          brief: "智能大促及差评安全阀值拦截，一键托管省时省心",
          detail: "⚙️ 【主理人完全脑省心托管指南】\n\n权限变更：监测到您刚刚深入调试了 AI 自动化决策权限（促销自动调谐、高危差评免签闪电拦截）。\n\n💡 AI 建议：\n- 开启 Nail AI 深度自愈免签大班；\n- 客诉免审自动发放补偿理疗保障。",
          actionText: "一键启动托管平衡自愈",
          successText: "🎉 全自动托管罗盘成功起航！前台折扣派单和大中差评致歉阻火机制已完全免核签，店铺差评发生率预期能降低 35%↑ ⚙️"
        };
        cleanText = "⚙️ 主理人好！捕捉到您刚才细调了「我的」版面中的 [Nail AI 自动化设置（自动价格调优、客诉差评自愈拦截、款式审核免签）]。托管的微调标志着精细化人效步入免核签新航道。我已经为您在顶部第一位追加了【Nail AI 巡回自动免核签提升评估】，您要一键核下，让我正式托管在店空隙秒券的自动派发布局吗？⚙️";
      } else if (lastAction.target.includes("运营-促销设计") || lastAction.target.includes("运营-营销推文")) {
        const styleName = lastAction.metadata?.styleName || "指定款式";
        cardData = {
          type: "trend",
          label: "爆量种草",
          title: `【美团引流】款式 [${styleName}] 大促挂靠置顶`,
          brief: "营销促销与种草物料已生成，建议极速置顶推荐橱窗",
          detail: `💅 【新秀促销挂载与闭环引流】\n\n营销活动：您刚才为爆款款式 [${styleName}] 智能生成了美团大促方案或引流种草内容。\n\n💡 AI 建议：\n- 一键上线该优惠活动方案；\n- 智能推发送写字楼意向人群，打通两平方公里美甲大流量。`,
          actionText: "一键挂牌前台曝光",
          successText: `🎉 挂靠生效！[${styleName}] 拼团促销已完美发布，大文案及上手大赏内容已精准开始向收藏顾客派发布置！🔥`
        };
        cleanText = `🔥 主理人，看到您刚刚为时尚款式【${styleName}】智能设计并合成了美团大单特惠套餐或精美种草推文。配合这次出彩的客盘营销，我已在顶层推荐卡里算好了最新的【${styleName}美团大众常客锁仓抢量】策略。一秒极速挂牌推广，需要我们现在一键采纳上架并推送给周边收藏常客群吗？✨`;
      }
    }

    if (!cardData) {
      if (lastPage === "运营") {
        cardData = {
          type: "slot",
          label: "空档填充",
          title: "【运力填充】非忙时回温增益",
          brief: "今日下午部分工段存在极多余白运力，建议定发8.2折预约秒发",
          detail: "⏳ 【非忙时闲置产能填充】\n\n门店产能追踪：今日下午 15:30 - 17:30 主店仍留存约 24% 的技师机动等位工分，空档干耗较多。\n\n💡 AI 建议：\n- 一键派布‘非忙时专属 8.2 折空闲卡档限时特惠体验券’。\n- 点评后台自动捕捉近期周边有收藏加购行为的高活熟客发券填充，锁死闲白状态。",
          actionText: "一键发配置低谷体验券",
          successText: "🎉 闪瞬非忙专享8.2折预约券发布成功！已定向呼叫 15 位近期在店周边有收藏行为的高活跃常客。等您好消息！⏳"
        };
        cleanText = "⏳ 检测到主理人刚停留在「运营中心」大盘。为了缩减下午15:30-17:30期间 24% 的空余工位损耗，我已在顶层智能卡里放入了【非忙时特惠闲时抢占】方案，我们要现在一键采纳运作该活动吗？🚀";
      } else if (lastPage === "设置" || lastPage === "设置与管理" || lastPage === "店员" || lastPage === "我的") {
        cardData = {
          type: "slot",
          label: "空档填充",
          title: "【运力错峰】班岗班表弹性调遣",
          brief: "今夜高峰大师傅饱和，待机备岗娜娜可上岗，建议弹性对调",
          detail: "🛠️ 【成员班次临时柔性调度】\n\n运力监测：今日下午 18:00 晚高峰起美甲师静静和露露排岗由于延时发生严重超载，排队等等位易惹恼白领常客。备用美甲师娜娜目前处于待机待命状态。\n\n💡 AI 建议：\n- 开启 AI 峰值弹性班表转换，由备岗位娜娜直上替代接单。\n- 客服伴侣预警发信，并为顾客贴心奉赠柠檬红茶茶歇常客抵扣以防等候生怨。",
          actionText: "一键柔性微调运力班岗",
          successText: "🎉 错峰弹性工位调整完毕！娜娜技师已成功接班并通知等位顾客，完美拦截由于排队等位超时引发的顾客吐槽！⚔️"
        };
        cleanText = "⚙️ 主理人下午好，捕捉到您刚才在浏览「我的（技师排班与权限管理）」。为了平滑晚间 18:00 后高峰期排队摩擦，我已在顶部准备好了【高峰运力弹性对调与班岗调和】研报，建议您立即阅览并一键授权调班噢！🛡️";
      } else if (lastPage === "款式" || lastPage === "设计") {
        cardData = {
          type: "trend",
          label: "爆款趋势",
          title: "【公域爆量】款式大盘美团挂牌首首发",
          brief: "小主店新爆款人气十足，推荐一键上推美团/点评店庆置顶推荐",
          detail: "💅 【大白领精准全线拓客】\n\n点评监控数据表明：咱们店新品‘多巴胺星芒’点击搜购热度高涨，为捕实线下消费释放，宜即刻发力公域抓实常客转化率。\n\n💡 AI 建议：\n- 立即开启新品大赏联动，将爆款美甲一键申请点评公域黄金首发置顶，让门店新客流量爆发 +25% 起！",
          actionText: "一键申请美团首挂",
          successText: "🎉 一键首推词挂接成功！已被置顶至点评黄金推荐栏，客流量有望增势25%！💅"
        };
        cleanText = "💅 主理人您好，监控到您刚刚正在浏览款式设计视界。为了把大白领高频的试戴热度转化为真正的进店成交指标，我在顶部置顶了专门的【新品美团公域置顶首发】提效策略，需要现在一键开启推广并向周边老客挂牌推荐吗？✨";
      } else {
        cleanText = "👋 下午好，娜娜主理人！我是店内的 AI 智能经营伙伴「Nail AI」。根据您刚才漫游主站时在各板块的关注焦点，我已经将周全的 4 项诊断发现与爆量自愈研报，置顶在页面中段横向滑动卡片内，欢迎随时点击一键提效噢！👁️";
      }
    }

    if (cardData) {
      addCard(cardData);
    }

    const simpleMsg: Message = {
      id: `context-proactive-${Date.now()}`,
      sender: "ai",
      text: cleanText,
      time: currentTime
    };

    setMessages(prev => {
      // Exclude previous context proactive and greet messages to prevent duplicates
      const filtered = prev.filter(m => !m.id.startsWith("context-proactive") && m.id !== "greet");
      
      const greetMsg: Message = {
        id: "greet",
        sender: "ai",
        text: `👋 下午好，娜娜主理人！我是由大盘数据算力与全站足迹追踪赋能的「Nail AI」管家。经过全息环境感知，我捕捉到您刚刚在主站中精细阅读了「${lastPage}」版面。为了帮您实现极致流量转化与全流程经营自愈，我已对本次最新状态做好了深层分析！✨`,
        time: currentTime
      };

      return [greetMsg, ...filtered, simpleMsg];
    });

  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      setTimeout(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [isOpen]);

  const handleToggleSpeech = () => {
    if (!speechSupported || !recognitionRef.current) {
      alert("⚠️ 您的浏览器或运行环境不支持 SpeechRecognition 语音识别。推荐在移动端或 Chrome 等高版本浏览器中授权录音后进行体验！✨");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Mic start failed", e);
      }
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const res = await fetch("/api/chat/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: textToSend }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (data.success) {
        setTimeout(() => {
          const aiMsg: Message = {
            id: `ai-${Date.now()}`,
            sender: "ai",
            text: data.answer,
            time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
          };
          setMessages(prev => [...prev, aiMsg]);
          setLoading(false);
        }, 50);
        return;
      } else {
        throw new Error();
      }
    } catch {
      clearTimeout(timeoutId);
      // Clean, structured Keyword Fallback as requested
      setTimeout(() => {
        let fallbackText = "娜娜主理人，我收到您的询问了。✨ 针对您的店铺目前情况：\n\n1. **热搜款式**：‘冰透玫瑰粉渐变’点击狂飙 180%，推荐做成团购海报挂图；\n2. **库存风险**：‘多巴胺碎钻’目前好评率稳定在 97%，可以继续推进！\n\n让我们一秒精进服务质量！💅";
        
        const qUpper = textToSend.toUpperCase();
        if (qUpper.includes("爆款") || qUpper.includes("最佳") || qUpper.includes("最火") || qUpper.includes("趋势") || qUpper.includes("流行")) {
          fallbackText = "🔥 **【大盘爆热美甲推荐】**\n根据点评趋势，‘晶石猫眼’与‘多巴胺马卡龙渐变’搜爆率上涨最快！其中冷淡风‘冰透琥珀’和法式极光贴水钻在黄金熟客里留存率最好。推荐在咱们店铺的款式橱窗中最显眼的位置进行推荐，大步获取公域红利！✨";
        } else if (qUpper.includes("空档") || qUpper.includes("下午") || qUpper.includes("时间") || qUpper.includes("填充")) {
          fallbackText = "⏰ **【低谷空位填充行动】**\n检测到今日下午 15:00 - 17:00 娜娜技师和静静技师时间充沛。我已建议发布限时“非忙时空挡8.5折特邀券”推送。预计可拉升 30% 左右晚间排班量，极速自愈闲置状态！🛍️";
        } else if (qUpper.includes("风险") || qUpper.includes("差评") || qUpper.includes("投诉") || qUpper.includes("退单") || qUpper.includes("退款")) {
          fallbackText = "⚠️ **【质量差评管控自愈回执】**\n目前只有一款‘极光碎钻多巴胺蓝’需要注意哦，黄黑皮多起提及上手略微显沉闷，我们已对特定人群降低该单品推荐曝光。技师排班拥堵也通过错峰 15 分钟方案成功拦截！";
        } else if (qUpper.includes("营收") || qUpper.includes("钱") || qUpper.includes("业绩") || qUpper.includes("收入") || qUpper.includes("利润")) {
          fallbackText = "📊 **【本月经营营收透视】**\n娜娜主理人，本月平均客单价维持在 **¥188** 的健康高位。空档闪秒券和个性猫眼款式主推使得整体转化提升了 14.5%！保持当前高阶定制美甲的拼单推荐，店面收益将稳保上升曲线。📈";
        }

        const aiMsg: Message = {
          id: `ai-fallback-${Date.now()}`,
          sender: "ai",
          text: fallbackText,
          time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
        };
        setMessages(prev => [...prev, aiMsg]);
        setLoading(false);
      }, 50);
    }
  };

  const handleExecuteAction = (msgId: string, alertId: string, successText: string, actionName: string) => {
    // 1. Mark alert as resolved in current messages representation
    setMessages(prev => prev.map(msg => {
      if (msg.id === msgId && msg.alert && msg.alert.id === alertId) {
        return {
          ...msg,
          alert: { ...msg.alert, status: "resolved" }
        };
      }
      return msg;
    }));

    // 2. Add user feedback bubble
    const userTime = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    const userMsg: Message = {
      id: `user-act-${Date.now()}`,
      sender: "user",
      text: `🙋‍♂️ 我赞同！一键采纳：${actionName}`,
      time: userTime
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    // 3. Simulating friendly real-time system responses in 200ms
    setTimeout(() => {
      const aiTime = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
      const aiMsg: Message = {
        id: `ai-act-${Date.now()}`,
        sender: "ai",
        text: successText,
        time: aiTime
      };
      setMessages(prev => [...prev, aiMsg]);
      setLoading(false);
    }, 200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          className="absolute inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Close overlay on backdrop click */}
          <div className="absolute inset-0 -z-10" onClick={onClose} />

          {/* Draggable Drawer style layout */}
          <motion.div
            className="w-full bg-white rounded-t-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.08)] flex flex-col h-[91%] border-t border-[#EEEEEE] relative overflow-hidden"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
          >
            {/* Top Indicator Accent Bar */}
            <div className="w-full flex justify-center py-2 select-none">
              <div className="w-12 h-1 bg-[#EEEEEE] rounded-full" />
            </div>

            {/* Header: Warm styled iOS WeChat style heading */}
            <div className="px-5 pb-3.5 pt-1.5 flex justify-between items-center border-b border-[#EEEEEE] transition-colors select-none">
              <div className="flex items-center gap-3">
                <div className="w-9.5 h-9.5 rounded-[12px] bg-[#FFC20E] text-[#1A1A1A] flex items-center justify-center shadow-sm animate-pulse">
                  <Bot className="w-5.5 h-5.5 text-[#1A1A1A]" />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="font-semibold text-sm text-[#1A1A1A] flex items-center gap-1.5 font-sans">
                    Nail AI 智能运营伙伴
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <AIBadge />
                <button
                  id="close-nailai-popup-btn"
                  onClick={onClose}
                  className="p-1.5 rounded-full hover:bg-[#F7F7F7] text-[#999999] active:scale-95 transition-all cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Horizontal swiper for proactive cards */}
            <div className="bg-[#F7F7F7] border-b border-[#EEEEEE] flex flex-col gap-1 py-1.5 shrink-0 select-none">
              <div className="flex items-center justify-between px-5 pb-0.5">
                <div className="text-[11px] text-[#666666] font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF6A00] animate-pulse" />
                  <span>实时专项经营自愈</span>
                </div>
                <span className="text-[11px] bg-[#FFF9E6] text-[#FF6A00] px-2 py-0.5 rounded-full font-bold border border-[#FFEBA6]/50">
                  {proactiveCards.filter(c => !c.resolved && !c.postponed).length} 个待处理
                </span>
              </div>
              <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1 px-5 shrink-0 scroll-smooth">
                {[...proactiveCards]
                  .sort((a, b) => {
                    const scoreA = a.postponed ? 2 : (a.resolved ? 1 : 0);
                    const scoreB = b.postponed ? 2 : (b.resolved ? 1 : 0);
                    return scoreA - scoreB;
                  })
                  .map((card) => {
                    const resolved = card.resolved;
                    const postponed = card.postponed;
                    // Get beautiful colors based on state
                    let cardBg = "bg-white";
                    let cardBorder = "border-[#EEEEEE]";
                    let dotColor = "bg-[#FFC20E]";

                    if (resolved || postponed) {
                      cardBg = "bg-white/60 opacity-60";
                      cardBorder = "border-[#EEEEEE]";
                      dotColor = "bg-[#999999]";
                    } else if (card.type === "trend") {
                      cardBg = "bg-[#FFF9E6]";
                      cardBorder = "border-[#FFEFA6]";
                      dotColor = "bg-[#FFC20E]";
                    } else if (card.type === "cold") {
                      cardBg = "bg-white";
                      cardBorder = "border-[#FF6A00]/25";
                      dotColor = "bg-[#FF6A00]";
                    } else if (card.type === "risk") {
                      cardBg = "bg-[#FFF9E6]";
                      cardBorder = "border-[#FF6A00]/25";
                      dotColor = "bg-[#FF6A00]";
                    } else {
                      cardBg = "bg-white";
                      cardBorder = "border-[#EEEEEE]";
                      dotColor = "bg-[#FFC20E]";
                    }

                    const cleanTitle = card.title.replace(/【.*?】/, "");

                    return (
                      <div
                        key={card.id}
                        onClick={() => setSelectedDetailCard(card)}
                        className={`w-[136px] shrink-0 p-3 rounded-[16px] border transition-all text-left flex flex-col justify-between hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] active:scale-[0.98] cursor-pointer relative ${cardBg} ${cardBorder}`}
                      >
                        <div className="flex flex-col gap-1 w-full">
                          <div className="flex justify-between items-center w-full">
                            <span className="flex items-center gap-1">
                              <span className={`h-1.5 w-1.5 rounded-full ${dotColor} ${!resolved && !postponed ? "animate-pulse" : ""}`} />
                              <span className={`text-[11px] font-semibold ${resolved || postponed ? "text-[#999999]" : "text-[#666666]"}`}>
                                {card.label}
                              </span>
                            </span>
                            <div className="flex items-center gap-1">
                              {resolved ? (
                                <span className="text-[10px] font-semibold text-green-600 px-1.5 py-0.2 bg-green-50 rounded-full shrink-0">已采纳</span>
                              ) : postponed ? (
                                <span className="text-[10px] font-semibold text-[#999999] px-1.5 py-0.2 bg-[#F7F7F7] rounded-full shrink-0">暂不处理</span>
                              ) : (
                                <span className="text-[10px] text-[#FF6A00] font-semibold shrink-0">待决策</span>
                              )}
                              
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setProactiveCards(prev => prev.filter(c => c.id !== card.id));
                                }}
                                className="p-0.5 rounded-full text-[#999999] hover:text-rose-600 hover:bg-[#F7F7F7]/80 transition-colors ml-0.5 shrink-0 cursor-pointer flex items-center justify-center h-4 w-4"
                                title="删除"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          </div>
                          
                          <h4 className="text-[11px] font-bold text-[#1A1A1A] line-clamp-1 mt-1 tracking-tight font-sans">
                            {cleanTitle}
                          </h4>
                          <p className="text-[10px] text-[#666666] leading-normal line-clamp-1 mt-0.5">
                            {card.brief}
                          </p>
                        </div>

                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-[#EEEEEE] w-full text-[10px] font-bold text-[#FF6A00]">
                          <span>{resolved ? "查看配置" : "智能分析"}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#FF6A00] shrink-0 font-bold" />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Conversation list */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4 bg-[#F7F7F7] no-scrollbar select-text">
              {messages.map((msg) => {
                const isUser = msg.sender === "user";
                return (
                  <motion.div
                    key={msg.id}
                    className={`flex gap-3 max-w-[88%] ${isUser ? "self-end flex-row-reverse" : "self-start"}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Avatar Bubble */}
                    <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center shrink-0 shadow-sm border transition-all ${
                      isUser
                        ? "bg-[#FFEFA6] border-transparent text-[#1A1A1A]"
                        : "bg-white border-[#EEEEEE] text-[#FF6A00]"
                    }`}>
                      {isUser ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
                    </div>

                    {/* Speech Text Content */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div className={`rounded-[16px] p-3.5 text-[14px] leading-relaxed shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all ${
                        isUser
                          ? "bg-[#FFC20E] text-[#1A1A1A] rounded-tr-none font-medium"
                          : "bg-white rounded-tl-none border border-[#EEEEEE] text-[#1A1A1A] font-sans"
                      }`}>
                        <div className="whitespace-pre-wrap font-sans text-left">
                          {msg.text}
                        </div>

                        {/* Staged Alert action boxes */}
                        {!isUser && msg.alert && (
                          <div className="mt-3.5 pt-3 border-t border-dashed border-[#EEEEEE] flex flex-col gap-2.5 select-none text-[#1A1A1A]">
                            <div className="flex items-center justify-between gap-3 bg-[#FFF9E6] p-2.5 rounded-[12px] border border-[#FFEBA6]/50">
                              <div className="flex items-center gap-2">
                                {msg.alert.type === "opportunity" ? (
                                  <div className="bg-[#FFC20E]/20 p-1.5 rounded-[12px] shrink-0">
                                    <TrendingUp className="w-3.5 h-3.5 text-[#FF6A00]" />
                                  </div>
                                ) : (
                                  <div className="bg-rose-100/50 p-1.5 rounded-[12px] shrink-0">
                                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                                  </div>
                                )}
                                <span className="font-bold text-[11px] text-[#1A1A1A] text-left">
                                  {msg.alert.title}
                                </span>
                              </div>

                              {msg.alert.status === "resolved" ? (
                                <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-0.5 shrink-0 border border-green-150">
                                  <CheckCircle className="w-2.5 h-2.5" />
                                  已采纳运作
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-[#FF6A00] bg-[#FFF9E6] px-2 py-0.5 rounded-full shrink-0 border border-[#FFEBA6]/50">
                                  急需处理
                                </span>
                              )}
                            </div>

                            {/* Successful applied status block */}
                            {msg.alert.status === "resolved" ? (
                              <div className="text-[11px] text-green-700 bg-green-50/50 p-2.5 rounded-[12px] leading-relaxed border border-green-100/40 text-left">
                                <strong>自愈大管家指令成功：</strong> {msg.alert.successText}
                              </div>
                            ) : (
                              <div className="flex justify-end gap-1.5 mt-0.5">
                                <button
                                  onClick={() => {
                                    console.log("Nail AI Detail clicked for:", msg.alert);
                                    alert(`📊 【Nail AI 智能深度研报】\n\n项目: ${msg.alert?.title}\n实时状态: 精细发掘\n推荐概率: 97.4%\n\n正在调度大盘算力，此一键决策将对客群、备货及技师排表完成瞬时自愈对齐。推荐主理人立即点击「采纳生效」按钮！✨`);
                                  }}
                                  className="text-[11px] font-bold border border-[#EEEEEE] hover:bg-[#F7F7F7] px-3 py-1.5 rounded-[12px] cursor-pointer text-[#666666] transition-colors"
                                >
                                  查看详情
                                </button>
                                <button
                                  id={`chat-alert-action-${msg.alert.id}`}
                                  onClick={() => handleExecuteAction(msg.id, msg.alert!.id, msg.alert!.successText, msg.alert!.actionText)}
                                  className="text-[11px] font-bold bg-[#FF6A00] text-white hover:bg-[#FF8533] px-4 py-1.5 rounded-[12px] shadow-sm hover:scale-102 active:scale-95 transition-all cursor-pointer border-0"
                                >
                                  {msg.alert.actionText}
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        <span className={`text-[10px] text-right block mt-1.5 font-mono ${isUser ? "text-[#666666]" : "text-[#999999]"}`}>
                          {msg.time}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Loader with custom requested '正在输入...' */}
              {loading && (
                <div className="flex gap-3 max-w-[85%] self-start">
                  <div className="w-8.5 h-8.5 rounded-full bg-white border border-[#EEEEEE] flex items-center justify-center shrink-0 shadow-sm">
                    <Loader2 className="w-4 h-4 text-[#FF6A00] animate-spin" />
                  </div>
                  <div className="rounded-[16px] rounded-tl-none px-4 py-3 bg-white border border-[#EEEEEE] flex items-center gap-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.06)] select-none">
                    <span className="dot animate-bounce text-[#FF6A00] font-bold text-sm" style={{ animationDuration: '0.4s', animationDelay: '0s' }}>•</span>
                    <span className="dot animate-bounce text-[#FF6A00] font-bold text-sm" style={{ animationDuration: '0.4s', animationDelay: '0.08s' }}>•</span>
                    <span className="dot animate-bounce text-[#FF6A00] font-bold text-sm" style={{ animationDuration: '0.4s', animationDelay: '0.16s' }}>•</span>
                  </div>
                </div>
              )}
            </div>

            {/* Suggestions Quick Buttons */}
            <div className="px-5 py-2.5 bg-white border-t border-[#EEEEEE] flex flex-col shrink-0 select-none">
              <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5 animate-fade-in scroll-smooth">
                {questions.map((q, idx) => {
                  const cleanText = q.replace(/^[^a-zA-Z0-9\u4e00-\u9fa5]+/g, "");
                  return (
                    <button
                      key={idx}
                      id={`chat-suggest-${idx}`}
                      onClick={() => handleSendMessage(cleanText)}
                      className="text-[12px] font-medium px-3.5 py-1.5 bg-[#F7F7F7] hover:bg-[#EEEEEE] border border-[#EEEEEE] rounded-full text-[#666666] hover:text-[#FF6A00] hover:border-[#FFEBA6] transition-all font-sans whitespace-nowrap active:scale-95 cursor-pointer flex items-center gap-1"
                    >
                      {q}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Mic, Typing and Action Bar */}
            <div className="p-3.5 pb-5 bg-white border-t border-[#EEEEEE] flex gap-2 shrink-0 items-center justify-between select-none">
              
              {/* 1. Microphone Speech Recognition Button */}
              <button
                onClick={handleToggleSpeech}
                className={`w-9.5 h-9.5 rounded-[12px] flex items-center justify-center transition-all shrink-0 active:scale-90 cursor-pointer border ${
                  isListening
                    ? "bg-rose-500 text-white border-rose-500 animate-pulse shadow-sm"
                    : "bg-[#F7F7F7] text-[#666666] border-[#EEEEEE] hover:bg-[#EEEEEE]"
                }`}
                title={isListening ? "正在语音录入..." : "点击语音转文字"}
              >
                {isListening ? (
                  <MicOff className="w-4.5 h-4.5" />
                ) : (
                  <Mic className="w-4.5 h-4.5" />
                )}
              </button>

              <input
                id="nail-ai-popup-input"
                type="text"
                placeholder={isListening ? "请说，我正在聆听并将语音化为文字..." : "和 AI 运营伙伴聊聊爆款、空档、差评、营收..."}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendMessage(inputText);
                }}
                className={`flex-1 border rounded-[12px] px-3.5 py-2.2 text-[14px] text-[#1A1A1A] focus:outline-none font-sans transition-all ${
                  isListening 
                    ? "border-rose-400 bg-rose-50/10 placeholder-rose-400" 
                    : "border-[#EEEEEE] focus:border-[#FFC20E] bg-white placeholder-[#999999]"
                }`}
              />

              <button
                id="nail-ai-popup-send"
                onClick={() => handleSendMessage(inputText)}
                disabled={!inputText.trim()}
                className="w-9.5 h-9.5 rounded-[12px] bg-[#1A1A1A] hover:bg-[#FF6A00] disabled:opacity-35 text-white flex items-center justify-center transition-all shrink-0 active:scale-95 cursor-pointer shadow-sm border-0"
              >
                <Send className="w-4 h-4 fill-white" />
              </button>
            </div>

            {/* Premium Detail Overlay Modal for sliding proactive cards */}
            <AnimatePresence>
              {selectedDetailCard && (
                <motion.div
                  className="absolute inset-0 z-100 bg-black/50 backdrop-blur-xs flex items-center justify-center p-5 select-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Backdrop click dismisses */}
                  <div className="absolute inset-0" onClick={() => setSelectedDetailCard(null)} />

                  <motion.div
                    className="bg-white rounded-[16px] w-full max-w-sm border border-[#EEEEEE] shadow-[0_8px_24px_rgba(0,0,0,0.08)] p-6 relative flex flex-col gap-4 overflow-hidden"
                    initial={{ scale: 0.92, y: 15 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.92, y: 15 }}
                    transition={{ type: "spring", damping: 25, stiffness: 220 }}
                  >
                    {/* Background Soft Aesthetic Accents */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFC20E]/5 rounded-full blur-2xl -z-1" />

                    {/* Header bar decor */}
                    <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-3">
                      <div className="flex items-center gap-2">
                        <div className="bg-[#FFF9E6] text-[#FF6A00] p-1.5 rounded-[12px] border border-[#FFEBA6]/50">
                          <Sparkles className="w-4 h-4 text-[#FF6A00] animate-pulse" />
                        </div>
                        <span className="text-[12px] font-bold text-[#FF6A00]">
                          Nail AI 专项决策研报
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedDetailCard(null)}
                        className="p-1 rounded-full hover:bg-[#F7F7F7] text-[#999999] font-bold active:scale-90 transition-all cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Card Title & Content */}
                    <div className="flex flex-col gap-1.5 mt-1 text-left">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          selectedDetailCard.type === "trend"
                            ? "bg-[#FFF9E6] text-[#D49E00]"
                            : selectedDetailCard.type === "cold"
                            ? "bg-[#FFF9E6] text-[#FF6A00]"
                            : selectedDetailCard.type === "risk"
                            ? "bg-[#FFF9E6] text-[#FF6A00]"
                            : "bg-[#FFF9E6] text-[#D49E00]"
                        } border border-[#FFEBA6]/50`}>
                          {selectedDetailCard.label}
                        </span>
                        <span className="text-[16px] font-bold font-sans text-[#1A1A1A]">
                          {selectedDetailCard.title}
                        </span>
                      </div>
                      
                      <div className="text-[14px] text-[#666666] leading-relaxed font-sans mt-3 whitespace-pre-wrap bg-[#FFF9E6] p-4 border border-[#FFEBA6]/40 rounded-[12px] select-text max-h-[220px] overflow-y-auto no-scrollbar shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                        {selectedDetailCard.detail}
                      </div>
                    </div>

                    {/* Actions buttons */}
                    <div className="flex flex-col gap-2 mt-2 w-full">
                      {selectedDetailCard.resolved ? (
                        <div className="w-full text-center text-[12px] font-bold bg-green-50 text-green-800 py-3 rounded-[12px] border border-green-200/50 flex items-center justify-center gap-1.5 animate-pulse">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          该策略已经一键并入生产运作
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            // 1. Resolve this card
                            setProactiveCards(prev => prev.map(c => c.id === selectedDetailCard.id ? { ...c, resolved: true, postponed: false } : c));
                            // 2. Clear current modal details
                            setSelectedDetailCard(null);
                            // 3. Trigger simulation logging feedback
                            handleExecuteAction(
                              "proactive-card-" + selectedDetailCard.id, 
                              selectedDetailCard.id, 
                              selectedDetailCard.successText, 
                              selectedDetailCard.title
                            );
                          }}
                          className="w-full text-center text-[14px] font-bold bg-[#FF6A00] hover:bg-[#FF8533] active:scale-98 transition-all text-white py-3 rounded-[12px] cursor-pointer shadow-sm border-0"
                        >
                          {selectedDetailCard.actionText}
                        </button>
                      )}
                      
                      <button
                        type="button"
                        onClick={() => {
                          setProactiveCards(prev => prev.map(c => c.id === selectedDetailCard.id ? { ...c, postponed: true } : c));
                          setSelectedDetailCard(null);
                        }}
                        className="w-full text-center text-[14px] font-bold border border-[#EEEEEE] bg-white hover:bg-[#F7F7F7] active:scale-98 text-[#666666] hover:text-[#1A1A1A] py-2.5 rounded-[12px] transition-all cursor-pointer"
                      >
                        暂不处理
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
