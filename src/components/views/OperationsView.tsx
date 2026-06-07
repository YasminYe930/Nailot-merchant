import React, { useState } from "react";
import { Sparkles, Calendar, Zap, AlertTriangle, TrendingUp, CalendarDays, Rocket, RefreshCw, Send, CheckCircle, Shield, Sliders, Smartphone, Copy, Layout, Users, FileText, ChevronRight, UserCheck, Inbox, ArrowDown, HelpCircle, CornerDownRight, Percent, Flame, Share2, Plus, Trash2, Clock, Check, Gift, ArrowLeft, ArrowRight, UserPlus, MessageSquare, CreditCard } from "lucide-react";
import { StyleItem, GroupBuyDeal } from "../../types";
import { AIBadge, AILoadingOverlay } from "../AIElements";
import { useUserActionStore } from "../../stores/userActionStore";
import { AnalyticsView } from "./AnalyticsView";
import { AssetAndPromoSection } from "./AssetAndPromoSection";

interface OperationsViewProps {
  styles: StyleItem[];
  groupbuys: GroupBuyDeal[];
  loading: boolean;
  onGenerateGroupBuy: (styleId: string) => void;
  onRefreshGroupBuys: () => void;
}

export const OperationsView: React.FC<OperationsViewProps> = ({
  styles,
  groupbuys,
  loading,
  onGenerateGroupBuy,
  onRefreshGroupBuys
}) => {
  // 4 Primary Sub-tabs state
  const [activeSubTab, setActiveSubTab] = useState<"data" | "promo" | "customer" | "schedule">("data");
  
  // Custom Promo active section state: "menu" | "generator" | "engine" | "assets"
  const [activePromoSection, setActivePromoSection] = useState<"menu" | "generator" | "engine" | "assets">("menu");

  // Selection state for AI Pricing dropdown
  const [selectedStyleForGb, setSelectedStyleForGb] = useState<string>(styles[0]?.id || "");
  const [generatingGb, setGeneratingGb] = useState<boolean>(false);

  // Data ranges dropdown for Analytics
  const [timeRange, setTimeRange] = useState<"today" | "week" | "month">("today");

  // Marketing helper states
  const [selectedStyleForMarketing, setSelectedStyleForMarketing] = useState<string>(styles[0]?.id || "");
  const [copyOutput, setCopyOutput] = useState<string>("");
  const [loadingCopy, setLoadingCopy] = useState<boolean>(false);

  // Time Scheduler state
  const [scheduleStatus, setScheduleStatus] = useState<string>("今日预约密度：良好。16:30 波谷时段存在 2.5 小时空档。");
  const [smartSchedulerLoading, setSmartSchedulerLoading] = useState<boolean>(false);
  const [scheduleViewMode, setScheduleViewMode] = useState<"day" | "week" | "month">("week");

  // 促销活动引擎 states
  const [campaignType, setCampaignType] = useState<"coupon" | "seckill" | "group" | "fission">("seckill");
  const [compTime, setCompTime] = useState<string>("今日限时 14:00 - 18:00 (自适应波谷段)");
  const [compDiscount, setCompDiscount] = useState<string>("限时特惠 ¥68 (立减 ¥40)");
  const [compTargetUser, setCompTargetUser] = useState<"all" | "new" | "member">("all");
  const [compTargetItem, setCompTargetItem] = useState<string>(styles[0]?.name || "渐变冰透珊瑚睫毛拼单套餐");

  // Initial listing
  const [campaigns, setCampaigns] = useState<any[]>([
    {
      id: "camp-1",
      type: "seckill",
      typeName: "限时秒杀",
      rules: {
        time: "今日 14:00 - 18:00 (波谷档)",
        discount: "限时售价 ¥78 (直降 ¥40)",
        targetUser: "all",
        targetUserName: "所有用户"
      },
      targetItemName: "渐变冰透珊瑚睫毛拼单套餐",
      status: "active",
      stats: { clicks: 142, orders: 12 }
    },
    {
      id: "camp-2",
      type: "coupon",
      typeName: "优惠券",
      rules: {
        time: "2026-06-07 至 2026-06-20",
        discount: "满 ¥199 减 ¥45 (新客专享红包立减)",
        targetUser: "new",
        targetUserName: "仅限新客"
      },
      targetItemName: "极光亮钻猫眼精致美甲套餐",
      status: "active",
      stats: { clicks: 295, orders: 19 }
    }
  ]);

  const handleSelectCampaignType = (type: "coupon" | "seckill" | "group" | "fission") => {
    setCampaignType(type);
    if (type === "coupon") {
      setCompTime("2026-06-07 至 2026-06-25");
      setCompDiscount("满 ¥150 减 ¥30 (专属全品类代金券)");
    } else if (type === "seckill") {
      setCompTime("今日限时 14:00 - 18:00 (自适应波谷时段)");
      setCompDiscount("极速秒杀 ¥49 (限量 20 份、直降 ¥50)");
    } else if (type === "group") {
      setCompTime("2026-06-07 至 2026-06-30");
      setCompDiscount("三人凑成团 享 ¥39.9 精雕美睫体验");
    } else if (type === "fission") {
      setCompTime("2026-06-07 至 2026-07-15");
      setCompDiscount("好友助力砍价：成功分享 3 人最低 ¥19.9 特惠上色");
    }
  };

  // CRM / Customer Management Automation states
  const [isCRMAutoManaged, setIsCRMAutoManaged] = useState<boolean>(true);
  const [lastNotification, setLastNotification] = useState<string | null>(null);
  const [activeRules, setActiveRules] = useState<Record<string, boolean>>({
    rule1: true,
    rule2: true,
    rule3: true,
    rule4: true,
    rule5: true,
    rule6: true,
    rule7: true,
    rule8: true,
    rule9: true,
  });

  const [customerLogList, setCustomerLogList] = useState<Array<{id: string, time: string, target: string, event: string, status: string, detail: string}>>([
    { id: "log-1", time: "10:15", target: "客户 琪琪", event: "首次消费后第3天", status: "已发送", detail: "发送回访问候 + 护理效果提醒" },
    { id: "log-2", time: "09:30", target: "客户 媛媛", event: "客户生日日前7天", status: "已发送", detail: "自动发送生日祝福 + 优惠券 (满¥150减¥50)" },
    { id: "log-3", time: "昨日 18:20", target: "客户 阿雅", event: "会员卡余额/次数不足", status: "已发送", detail: "自动推送续卡/充值提醒 (卡结余￥12, 派返￥20加赠)" },
    { id: "log-4", time: "昨日 14:00", target: "客户 丽丽", event: "首次消费后第30天", status: "已发送", detail: "自动发送“卸甲/换款提醒” + 新款AR试戴链接 【PRD 第7.11】" },
    { id: "log-5", time: "前日 11:45", target: "客户 小兰", event: "团购核销后24小时", status: "已发送", detail: "自动发送“评价有礼”邀请，引导好评积累口碑" }
  ]);

  const [selectedRfmSegment, setSelectedRfmSegment] = useState<string>("all");
  const [expandedCustomerView, setExpandedCustomerView] = useState<"none" | "rfm" | "crm">("none");

  const handleSimulateCRMTrigger = () => {
    const clientNames = ["小芳", "美美", "思思", "晓婉", "梦蝶", "若涵", "琳达"];
    const randomName = clientNames[Math.floor(Math.random() * clientNames.length)];
    
    const triggerCases = [
      {
        ruleId: "rule1",
        event: "首次消费后第3天",
        detail: "自动发送回访问候 + 护理效果提醒",
        actionText: `【AI自动回访】“您好 ${randomName}，距离您上次在美团体验晶亮猫眼已经3天啦。指缘是否平滑？美甲有无碰伤起翘？店内提供7天免费微雕呵护，随时可一键返店打磨哦～”`
      },
      {
        ruleId: "rule2",
        event: "首次消费后第7天",
        detail: "发送“老客专享”套餐加购邀请",
        actionText: `【AI二次引流】“老客专宠！${randomName}，美团智能管家查账为您定制了专属老客返购大券，本周末体验新色‘马卡龙多巴胺’立减 ¥50 元限时早鸟！”`
      },
      {
        ruleId: "rule3",
        event: "首次消费后第30天",
        detail: "发送“您的美甲需要卸甲/换款提醒” + 新款试戴链接 【PRD 第7.11】",
        actionText: `【AI卸甲安全自愈】“亲爱 ${randomName}，款式上甲已超30天了，为防止受潮藏灰诱发伤甲，请及时进店安全卸除哦。美睫师为您准备了3D AR试戴新色尝鲜：t.dp.com/ar3d 并一键领取卸甲换新抵用金 ¥30 ！”`
      },
      {
        ruleId: "rule4",
        event: "距离上次到店45天",
        detail: "自动发送关怀信息 + 简单邀约",
        actionText: `【AI暖心复燃】“好久没见啦 ${randomName}！系统捕捉到您是咱们家的冷白皮高潜力玩彩粉，现在新上挂了美睫微雕套餐与莫兰迪新肤色胶，今日时段免排队极速预约，店长专属通道为您开启！”`
      },
      {
        ruleId: "rule5",
        event: "距离上次到店90天",
        detail: "基于精准客群肤色标签，自动推送专属唤醒券 + 新品推荐",
        actionText: `【AI沉睡极速自愈唤醒】“期待重逢 ${randomName}！时光荏苒，店里已经上新了当季最热的透光晶石猫眼。我们特意在您的点评账户偷偷塞了一张￥128大额唤醒券，期待本周末重温指尖奇迹哦～”`
      },
      {
        ruleId: "rule6",
        event: "客户生日日前7天",
        detail: "自动发送生日祝福 + 优惠券",
        actionText: `【AI温情生日关怀】“✨ 生日快乐，亲爱的 ${randomName}！愿您新的一岁永远闪耀。我们为您定制了专属生日专享券 [手部温润亮皙奢华精美SPA免费领 + ¥50美甲代金券]，已静静为您入袋！”`
      },
      {
        ruleId: "rule7",
        event: "会员卡余额/次数不足",
        detail: "自动推送续卡/充值提醒",
        actionText: `【AI专属卡自愈】“续充礼遇！检测到您的次券仅剩 1 次，系统已为您自动锁定了大众点评平台‘限时加赠 ¥80 元耗材原钻’的专属续充通道，限时续卡享受九折！”`
      },
      {
        ruleId: "rule8",
        event: "新客户团购核销后24小时",
        detail: "自动发送“评价有礼”邀请，引导好评积累口碑",
        actionText: `【AI口碑自愈爆料】“核销感谢！亲爱的 ${randomName}，希望您对这次的贴贴手艺感到满意！现在点评上传真实秀图撰写五星好评，系统将在 2 分钟内自动派赠价值 ¥30 元防裂营养油体验券，期待您的五星绝美美照！”`
      },
      {
        ruleId: "rule9",
        event: "特定节日/大促销节点",
        detail: "系统预设节日模板（618、双11、春节），一键启用营销方案",
        actionText: `【AI大促销一键引爆】“618倾情巨制，${randomName} 殿下！狂欢盛典即刻打响，咱们美团店已为您一键解锁大联盟异业合作卡——下单即送隔壁精品咖啡特饮券，快和好集美一键拼单吧！”`
      }
    ];

    const activeRuleIds = Object.keys(activeRules).filter(k => activeRules[k]);
    if (activeRuleIds.length === 0) {
      alert("⚠️ 当前未开启任何自动化托管规则，请先激活至少一项策略开关！");
      return;
    }
    const randomRuleKey = activeRuleIds[Math.floor(Math.random() * activeRuleIds.length)];
    const ruleCase = triggerCases.find(tc => tc.ruleId === randomRuleKey) || triggerCases[0];

    const newLog = {
      id: `log-${Date.now()}`,
      time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
      target: `客户 ${randomName}`,
      event: ruleCase.event,
      status: "已发送",
      detail: ruleCase.detail
    };

    setCustomerLogList(prev => [newLog, ...prev.slice(0, 5)]);
    setLastNotification(`已为您模拟 AI 自动托管在后台执行的自动运营任务：\n\n【触发源】${newLog.target} (${newLog.event})\n【执行动作】${newLog.detail}\n\n📨 自动发送消息详情：\n${ruleCase.actionText}`);
  };

  const handleCreateCampaign = () => {
    let typeName = "限时秒杀";
    if (campaignType === "coupon") typeName = "优惠券";
    else if (campaignType === "group") typeName = "好友拼团";
    else if (campaignType === "fission") typeName = "裂变优惠";

    let targetUserName = "所有用户";
    if (compTargetUser === "new") targetUserName = "仅限新客";
    else if (compTargetUser === "member") targetUserName = "会员专享";

    const newItem = {
      id: `camp-${Date.now()}`,
      type: campaignType,
      typeName,
      rules: {
        time: compTime,
        discount: compDiscount,
        targetUser: compTargetUser,
        targetUserName
      },
      targetItemName: compTargetItem,
      status: "active",
      stats: { clicks: 0, orders: 0 }
    };

    setCampaigns([newItem, ...campaigns]);
    alert(`🎉 恭喜！促销活动引擎已成功点火并上线「${typeName}」！活动项 “${compTargetItem}” 已通过前台分发至广大点评及美团公域，获客阀门正式开启！`);

    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-促销引擎: 成功创建「${typeName}」活动并同步美团`,
      metadata: { type: campaignType, discount: compDiscount, item: compTargetItem }
    });
  };

  const handleToggleCampaignStatus = (id: string, name: string) => {
    setCampaigns(prev => prev.map(c => c.id === id ? { ...c, status: c.status === "active" ? "ended" : "active" } : c));
  };

  const handleDeleteCampaign = (id: string, typeName: string) => {
    setCampaigns(prev => prev.filter(c => c.id !== id));
    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-促销引擎: 删除/暂停「${typeName}」活动`
    });
  };

  // ==========================================
  // AI 智能团购生成器 CORE ENGINE
  // ==========================================
  const [activePresetIndex, setActivePresetIndex] = useState<number>(0);
  const [intelGbInput, setIntelGbInput] = useState<string>("针对学生党，推一个低门槛的引流款");
  const [intelGbGenerating, setIntelGbGenerating] = useState<boolean>(false);
  const [generatorDetailTab, setGeneratorDetailTab] = useState<"packages" | "deals">("packages");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [selectedPackageTierTab, setSelectedPackageTierTab] = useState<number>(0);
  
  const presetResultsList = [
    {
      prompt: "针对学生党，推一个低门槛的引流款",
      packages: [
        {
          tier: "引流款 (Traffic Driver)",
          ratio: "3.2折 极其吸睛",
          name: "【青春引流】简约凝胶纯色美甲/睫毛体验套餐",
          origPrice: 120,
          suggPrice: 39,
          cost: 12,
          marketPrice: 98,
          margin: "69%",
          pricingReason: "大学城商圈竞品中位价 ¥98，定价设定为 ¥39 (约3.2折) 能在公域极大化卡位搜索权重，激发大学生消费冲动。由于安排在学生常态空闲排班时段服务，净毛利达 69.2%。",
          optimizedTitle: "【高校特惠/限时秒杀】夏日气色纯色凝胶美甲 (经典50色全选+指尖精细修护)",
          sellingPoints: [
            "采用日系树脂底胶，温和不伤甲，防翘期超 25 天",
            "提供双人同行裂变折扣，送纯手工精美甲部贴纸",
            "本单包含：死皮精美修护剪 + 甲部多肽强韧底液"
          ],
          skinAdapt: {
            fair: "首推温和蜜桃粉、透亮金砂，营造指尖干净冷白的高级感",
            yellow: "专属配比脏橘棕拉线或者豆沙红，让黄冷皮、提白去暗黄"
          },
          compliance: {
            status: "pass",
            msg: "已排查敏感违规词。修正项：已安全将原案「全网最低价」修改为「高校学生限定特惠款」"
          }
        },
        {
          tier: "利润款 (Profit Maker)",
          ratio: "4.8折 锁客支柱",
          name: "【招牌爆款】日系极光碎钻冰透猫眼套餐",
          origPrice: 198,
          suggPrice: 88,
          cost: 25,
          marketPrice: 168,
          margin: "71%",
          pricingReason: "商圈猫眼均价在 ¥150-¥180 之间。¥88 的定价击穿竞品底线，同时对常态客群起到了很好的消费升级锚定，71.5% 的高毛利能迅速赚回高质耗材成本。",
          optimizedTitle: "【美团公域热卖】日系冰透细碎流光强磁猫眼美甲+指缘深护 (不限指款)",
          sellingPoints: [
            "进口高感光磁粉，强性磁力球调整，折光纯透无死角",
            "配制‘防刮硬质封层’，不易磨损、亮度持久稳定",
            "赠送店内招牌指缘燕麦油护养（防毛刺裂纹）"
          ],
          skinAdapt: {
            fair: "极光玫瑰粉/碎钻晶莹猫眼，折射日光闪动出清凉纯幼感",
            yellow: "焦糖琥珀猫眼、幻彩晨砂棕，暖光折射极大弱化黄皮暗沉"
          },
          compliance: {
            status: "pass",
            msg: "已排查敏感违规词。修正项：已转换「最强持久」为「长效定型高稳固配方」"
          }
        },
        {
          tier: "高端款 (High-end Anchor)",
          ratio: "4.9折 提升客单",
          name: "【尊奢双拼】法式原木慵懒仙女羽睫 + 贵妇手部精护",
          origPrice: 320,
          suggPrice: 158,
          cost: 45,
          marketPrice: 280,
          margin: "71%",
          pricingReason: "打造服务品质分水岭。利用 ¥158 (约4.9折) 价格将目标转移至有更高品质偏好、更看重技师资历的高校高年级或初入职场白领群，直接抬高单客价。",
          optimizedTitle: "【轻奢进阶/定制专享】抗菌仿生仙女睫毛拼单嫁接 + 奢华手部胶原蛋白SPA",
          sellingPoints: [
            "0.05mm 极柔抗菌软羽丝，无重力不累双眸，持久度满分",
            "1对1资深技师量眼定制，眼部舒适无痛、美观高挑",
            "全套手部精护：深层去死皮 + 燕麦胶原膜 + 暖敷指压舒缓"
          ],
          skinAdapt: {
            fair: "极黑亮绒羽睫，凸显双瞳清凉澄澈，衬出白皮天生纯净感",
            yellow: "焦糖浅朱古力棕美睫，极度温和降低眉眼凌厉感，显面部柔润白皙"
          },
          compliance: {
            status: "pass",
            msg: "检查通过。无任何违禁词，符合消费者权益保护法广告法规。"
          }
        }
      ]
    },
    {
      prompt: "针对周边写字楼高净值白领，定制周末放松的高客单价尊享活动",
      packages: [
        {
          tier: "引流款 (Traffic Driver)",
          ratio: "4.5折 尊享低门槛",
          name: "【午后小憩】手部深层乳酸去角质多肽润手 + 极致纯色凝胶美甲",
          origPrice: 150,
          suggPrice: 68,
          cost: 15,
          marketPrice: 130,
          margin: "77%",
          pricingReason: "白领群体更关注‘放松’与‘服务仪式感’而非解压价格。设定 ¥68 包含手部精细SPA，性价比突出，适合作为周末及午后写字楼群体的初尝引流器。",
          optimizedTitle: "【金领解压专属】深度手部死皮多肽润养滋润 + 气色凝胶美甲 (一杯下午茶的疗愈时间)",
          sellingPoints: [
            "使用温和乳酸舒缓手部，多肽导入指尖丰盈柔亮",
            "配比经典环保凝胶无味果冻色，日常优雅、极其适合精细敲击键盘",
            "附赠独立密封灭菌套包，符合都市高阶卫生与服务要求"
          ],
          skinAdapt: {
            fair: "冰茶裸透、肉桂玫瑰色，完美融合职场日常，优雅得体",
            yellow: "摩卡奶棕、焦糖海盐红，知性冷感，大幅提白手指气色"
          },
          compliance: {
            status: "pass",
            msg: "已通过合规核查。已过滤原稿中「最好滋润」等医疗宣称词，已修正为「深度润手滋养」"
          }
        },
        {
          tier: "利润款 (Profit Maker)",
          ratio: "5.3折 精雕艺术",
          name: "【法式优雅】极简线条/巴蕾拉丝极光微雕手绘套餐",
          origPrice: 240,
          suggPrice: 128,
          cost: 30,
          marketPrice: 210,
          margin: "76%",
          pricingReason: "法式手绘和微雕极具品质溢价空间。比照写字楼竞品 ¥210 均价定价 ¥128 拥有超凡优势，兼顾 76.5% 的行业头部毛利率。",
          optimizedTitle: "【名媛白领热评】定制法式金边手绘 / 经典芭蕾珍珠长效晶莹指绘套餐",
          sellingPoints: [
            "纯手工点拉高精度金线，匠心巴洛克，精致到每一个微像素",
            "提供特制蛋白加固底胶，保护指甲不受频繁操作电脑打字磨损",
            "专享单人美学贵宾躺椅，咖啡/气泡水任选，品质极致"
          ],
          skinAdapt: {
            fair: "白色晶莹微笑线配珍珠贝光，温和细腻，散发高管高冷知性",
            yellow: "琥珀拉边配暖铜手绘，提亮焦黄，指尖高光，大气温润"
          },
          compliance: {
            status: "pass",
            msg: "已排查敏感违规词。修正项：已安全将「全同城最佳手绘」替换为「大师美学技师手工精雕细刻」"
          }
        },
        {
          tier: "高端款 (High-end Anchor)",
          ratio: "5.4折 终极解压",
          name: "【私享舒溢】意式极奢手绘甲面+日本仿真空气睫毛+燕麦手SPA",
          origPrice: 420,
          suggPrice: 228,
          cost: 55,
          marketPrice: 380,
          margin: "75%",
          pricingReason: "高端全项套餐组合，提供长达 2 小时的整套关怀服务，极大满足周末享受与放松冲动。通过 ¥228 定价将单次客单做足，是中高端获利的秘密武器。",
          optimizedTitle: "【美团白金专享】意式深层甲面焕活 + 仿生超柔浓密睫毛拼单 + 奢华全手胶原焕白按摩SPA",
          sellingPoints: [
            "引进日本超微零触感空气面羽丝，轻柔无痕，眼神灵耀如星光",
            "大牌温贴敷膜，肘部至指缘全息滋润按摩，精修美腿指尖常备",
            "送次日美团公域特权反馈权益，极速售后，100% 满意度"
          ],
          skinAdapt: {
            fair: "奢金微光手绘伴极轻柔羽翼睫毛，全线衬托名媛清高气场",
            yellow: "巧克力茶深咖美睫配暖金渐变美甲，去黄去面部焦虑，白皙度爆满"
          },
          compliance: {
            status: "pass",
            msg: "合规状态极优。已通过机器审核，无极限词宣称，100%过审无忧。"
          }
        }
      ]
    },
    {
      prompt: "夏季特惠，想推一款显白吸睛的猫眼美甲组合",
      packages: [
        {
          tier: "引流款 (Traffic Driver)",
          ratio: "4.0折 碎闪尝鲜",
          name: "【初夏碎闪】冰透猫眼双指闪烁碎钻体验款",
          origPrice: 120,
          suggPrice: 49,
          cost: 14,
          marketPrice: 100,
          margin: "71%",
          pricingReason: "猫眼因视觉炫丽极受欢迎。该引流方案仅指定双指猫眼，极大地缩短了制作周期，以 ¥49 极强卡位点击，既控制了工时成本，又实现了超高客流周转。",
          optimizedTitle: "【夏日极光体验】初夏剔透流光猫眼（局部精配）+ 简约全手机械死皮精剪",
          sellingPoints: [
            "使用日本进口强感光晶莹磁粉，在自然日光与海滩折射下呈绚丽星河",
            "赠送专属防刮擦超亮封层、极光闪动、夏日不退色",
            "此单可享受 49 元低价拼单试戴体验，支持全城连锁预约"
          ],
          skinAdapt: {
            fair: "晨曦极光粉猫眼、海盐碎钻，衬托白皮剔透灵性",
            yellow: "摩卡香槟、金铜强磁砂盘，完美提亮暖黄指甲"
          },
          compliance: {
            status: "pass",
            msg: "通过校准。已过滤「最好看去黑」用词，优化为「显白亮手，抗黄变流光」"
          }
        },
        {
          tier: "利润款 (Profit Maker)",
          ratio: "4.9折 晶莹主打",
          name: "【同城热评】全手深海晨星剔透晶莹强磁猫眼",
          origPrice: 198,
          suggPrice: 98,
          cost: 24,
          marketPrice: 178,
          margin: "75%",
          pricingReason: "全手覆盖流光猫眼美甲。定准 ¥98 特惠大关，直接在点评美团「猫眼美甲排行」常驻搜索热词获得曝光推荐。75%的高毛利实现绝佳的利税循环。",
          optimizedTitle: "【星空折光热荐】日系深海晶莹3D宽频极光猫眼套餐 (夏季显白当家主推)",
          sellingPoints: [
            "极致流光感，特供五阶超密浮光粉，全方向折射无死角",
            "不限底油选择，可配比今年最火奶茶色/浆果果冻色，气质高雅",
            "加固加亮持久封层，持久光亮度拉满超 30 天"
          ],
          skinAdapt: {
            fair: "冰川晨星蓝，仙气冷冽，夏季首选冷淡高白风",
            yellow: "晶透金玫瑰、暖槟金猫眼，自带暖调珍珠光泽，无敌显手白"
          },
          compliance: {
            status: "pass",
            msg: "已排查敏感违规词。修正项：已安全将「全网最闪」优化成「流光璀璨碎闪极光星河」"
          }
        },
        {
          tier: "高端款 (High-end Anchor)",
          ratio: "5.3折 高定奢品",
          name: "【殿堂美学】星海奇缘：手绘艺术璀璨碎钻高定猫眼",
          origPrice: 350,
          suggPrice: 188,
          cost: 50,
          marketPrice: 310,
          margin: "73%",
          pricingReason: "将手绘珠宝感碎钻和折光猫眼艺术结合，服务耗时虽长但格调与美誉度极高。以 ¥188 的高端拼单套餐，占领追求精致备婚或海滩度假白领的核心智选。",
          optimizedTitle: "【艺术家限定定制】璀璨手工描线 + 冰透星河全息极光猫眼特惠套餐",
          sellingPoints: [
            "手部尊享鱼子酱敷膜润泽、燕麦全套手油去刺SPA",
            "多色猫眼任意拼接，大师技师手绘金丝勾边，璀璨奢华",
            "送次日AR大盘多色美搭配评测及持久指盖全护保险一份"
          ],
          skinAdapt: {
            fair: "蓝紫极光渐变猫眼搭闪银珍珠手绘，妥妥人鱼公主高定视感",
            yellow: "暖郁琥珀茶猫眼搭配黄金流沙，提亮美白气手无敌，奢华又日常"
          },
          compliance: {
            status: "pass",
            msg: "检查通过。符合广告法规各项指令规范，无需调整。"
          }
        }
      ]
    }
  ];

  const [intelGbResult, setIntelGbResult] = useState<any>(presetResultsList[0]);
  const [localGroupBuysList, setLocalGroupBuysList] = useState<GroupBuyDeal[]>(groupbuys);

  React.useEffect(() => {
    if (groupbuys && groupbuys.length > 0) {
      setLocalGroupBuysList(groupbuys);
    }
  }, [groupbuys]);

  const handleSelectPresetPrompt = (index: number) => {
    setActivePresetIndex(index);
    setIntelGbInput(presetResultsList[index].prompt);
  };

  const handleIntelGbSearch = () => {
    setIntelGbGenerating(true);
    useUserActionStore.getState().recordAction({
      type: "click",
      target: "运营-AI智能团购生成器: 执行大盘智算定价与三板斧方案生产",
      metadata: { prompt: intelGbInput }
    });
    setTimeout(() => {
      let matched = presetResultsList[activePresetIndex];
      if (intelGbInput !== matched.prompt) {
        matched = {
          ...presetResultsList[0],
          prompt: intelGbInput,
          packages: presetResultsList[0].packages.map(p => ({
            ...p,
            name: p.name.replace("简约凝胶纯色", intelGbInput.slice(0, 8)),
            optimizedTitle: `【AI定制/${intelGbInput.slice(0, 6)}】` + p.optimizedTitle.slice(6)
          }))
        };
      }
      setIntelGbResult(matched);
      setIntelGbGenerating(false);
      setSelectedPackageTierTab(0); // Reset package tier tab to first item
      
      // Auto open detailed pop-up
      setGeneratorDetailTab("packages");
      setIsDetailModalOpen(true);
    }, 1200);
  };

  const handleAdoptAndSyncPackage = (pkg: any) => {
    const isExist = localGroupBuysList.some(deal => deal.name === pkg.name || deal.name === pkg.optimizedTitle);
    if (isExist) {
      alert(`💡 方案 “${pkg.optimizedTitle}” 已经是活跃推广草案，切勿重复上线。`);
      return;
    }

    const newDeal: GroupBuyDeal = {
      id: `intel-gb-${Date.now()}`,
      name: pkg.name,
      origPrice: pkg.origPrice,
      suggPrice: pkg.suggPrice,
      reason: `【AI智能精算定价】商圈竞品均价 ¥${pkg.marketPrice} | 耗材成本 ¥${pkg.cost} (毛利率高达 ${pkg.margin})。主打: ${pkg.optimizedTitle}`
    };

    setLocalGroupBuysList([newDeal, ...localGroupBuysList]);
    alert(`🎉 成功采纳AI智能生成结果！\n\n“${pkg.name}”已通过商盟系统同步，发布到您的大众点评及美团线上店，进入实时流量拉新获客状态！`);
    
    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-AI智能团购：采纳并线上发布「${pkg.tier}」`,
      metadata: { name: pkg.name, price: pkg.suggPrice }
    });
  };

  // Demo scheduler slots
  const [slots, setSlots] = useState([
    { id: "slot-10", time: "10:00", tech: "娜娜 (资深顾问)", status: "已预约", client: "小兰" },
    { id: "slot-12", time: "12:00", tech: "娜娜 (资深顾问)", status: "已预约", client: "丽丽" },
    { id: "slot-14", time: "14:00", tech: "小雪 (高级顾问)", status: "空闲", client: "-" },
    { id: "slot-16", time: "16:00", tech: "小雪 (高级顾问)", status: "已预约", client: "阿雅" },
    { id: "slot-18", time: "18:00", tech: "娜娜 / 小雪", status: "空闲", client: "-" },
    { id: "slot-20", time: "20:00", tech: "娜娜 (资深顾问)", status: "已预约", client: "文静" }
  ]);

  // Demo metrics data
  const rangeMetrics = {
    today: { PV: 3200, clicks: 640, tryon: 480, orders: 42, rate: "82%", income: "¥8,640" },
    week: { PV: 21800, clicks: 4320, tryon: 3120, orders: 288, rate: "79%", income: "¥58,240" },
    month: { PV: 89000, clicks: 17800, tryon: 12400, orders: 1140, rate: "81%", income: "¥244,900" }
  };

  const handleGenerateCopy = () => {
    const styleObj = styles.find(s => s.id === selectedStyleForMarketing);
    if (!styleObj) return;
    setLoadingCopy(true);
    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-营销推文:为款式[${styleObj.name}]生成种草文案和预约链接`,
      metadata: { styleName: styleObj.name, styleId: styleObj.id }
    });
    setTimeout(() => {
      setCopyOutput(`✨【公域种草爆配】大众点评美睫美甲夏日臻选：\n💎 款式：${styleObj.name}\n💅 风格：轻奢晶莹${styleObj.styleStyle}，温润冷皮显手长白皙，店内当家首选！\n🔥 AR试戴大热反馈！现在在点评下单，预约技师排班立享限时九折宠粉秒杀！让我们一起期待专属指画高光✨`);
      setLoadingCopy(false);
    }, 600);
  };

  const handleTriggerGbGeneration = async () => {
    if (!selectedStyleForGb) return;
    setGeneratingGb(true);
    const targetStyle = styles.find(s => s.id === selectedStyleForGb);
    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-促销设计:为款式[${targetStyle?.name || "指定款"}]智能生成特优点评团购大促`,
      metadata: { styleId: selectedStyleForGb, styleName: targetStyle?.name }
    });
    try {
      await onGenerateGroupBuy(selectedStyleForGb);
      alert("✨ AI 团购生成器构思完成！一款迎合年轻力、定价极度优化的营销套餐已生成，并自动收录到下面的‘特惠团购草案’中。");
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingGb(false);
    }
  };

  const handleTriggerAutoSchedule = () => {
    setSmartSchedulerLoading(true);
    useUserActionStore.getState().recordAction({
      type: "click",
      target: "运营-智能排班:执行周末或波谷时段引流削峰优惠策略"
    });
    setTimeout(() => {
      setSmartSchedulerLoading(false);
      setScheduleStatus("✅ 平衡大获成功！已针对 16:30 波谷时段在前台自动发布 20 元时段拼团抵扣券，娜娜下午档已填满预定量。");
      setSlots(prev => prev.map(s => s.time === "18:00" ? { ...s, status: "已预约", client: "AI专属拼单客" } : s));
      alert("🎉 智能排班调优大获成功！在前台美团网店自动开启特定闲散时段秒杀抵扣，空档已秒速填补！");
    }, 1200);
  };

  const formattedDate = new Date().toLocaleDateString("zh-CN", {
    month: "long",
    day: "numeric"
  });

  return (
    <div className="flex-1 flex flex-col min-h-0 relative w-full h-full bg-[#F7F7F7]">
      <div className="flex-1 overflow-y-auto px-1 pt-1 pb-24 flex flex-col gap-5 no-scrollbar">
        
        {/* 🧭 Sliding Segments / Tab Pill Headers */}
        <div className="grid grid-cols-4 p-1 bg-white border border-[#EEEEEE] rounded-[16px] shrink-0 font-sans shadow-sm">
          <button
            onClick={() => {
              setActiveSubTab("data");
              useUserActionStore.getState().recordAction({
                type: "view",
                target: "运营-数据分析子模块"
              });
            }}
            className={`py-2 text-[11.5px] font-bold rounded-[12px] transition-all cursor-pointer ${
              activeSubTab === "data" ? "bg-[#FFC20E] text-[#1A1A1A] shadow-sm" : "text-[#666666] hover:bg-[#F7F7F7]"
            }`}
          >
            数据分析
          </button>
          <button
            onClick={() => {
              setActiveSubTab("promo");
              useUserActionStore.getState().recordAction({
                type: "view",
                target: "运营-团购促销子模块"
              });
            }}
            className={`py-2 text-[11.5px] font-bold rounded-[12px] transition-all cursor-pointer ${
              activeSubTab === "promo" ? "bg-[#FFC20E] text-[#1A1A1A] shadow-sm" : "text-[#666666] hover:bg-[#F7F7F7]"
            }`}
          >
            团购促销
          </button>
          <button
            onClick={() => {
              setActiveSubTab("customer");
              useUserActionStore.getState().recordAction({
                type: "view",
                target: "运营-用户经营子模块"
              });
            }}
            className={`py-2 text-[11.5px] font-bold rounded-[12px] transition-all cursor-pointer ${
              activeSubTab === "customer" ? "bg-[#FFC20E] text-[#1A1A1A] shadow-sm" : "text-[#666666] hover:bg-[#F7F7F7]"
            }`}
          >
            用户经营
          </button>
          <button
            onClick={() => {
              setActiveSubTab("schedule");
              useUserActionStore.getState().recordAction({
                type: "view",
                target: "运营-排班管理子模块"
              });
            }}
            className={`py-2 text-[11.5px] font-bold rounded-[12px] transition-all cursor-pointer ${
              activeSubTab === "schedule" ? "bg-[#FFC20E] text-[#1A1A1A] shadow-sm" : "text-[#666666] hover:bg-[#F7F7F7]"
            }`}
          >
            排班管理
          </button>
        </div>

        {/* ========================================================== */}
        {/* SECTION 1: 数据分析 DATA ANALYTICS */}
        {/* ========================================================== */}
        {activeSubTab === "data" && (
          <AnalyticsView styles={styles} loading={loading} />
        )}

        {/* ========================================================== */}
        {/* SECTION 2: 团购促销 GROUPBUY & MARKETING */}
        {/* ========================================================== */}
        {activeSubTab === "promo" && (
          <div className="flex flex-col gap-4 font-sans page-enter">
            {activePromoSection === "menu" ? (
              <div className="space-y-4 animate-enter">

                {/* Clear grid with elegant trigger button/cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Card 1: AI 智能团购生成器 */}
                  <button
                    onClick={() => {
                      setActivePromoSection("generator");
                      useUserActionStore.getState().recordAction({
                        type: "click",
                        target: "运营-团购促销: 点击「AI智能团购生成器」按钮"
                      });
                    }}
                    className="group text-left bg-white hover:bg-neutral-50/50 border border-neutral-200/80 hover:border-brand-orange hover:shadow-xs p-5 rounded-2xl transition-all cursor-pointer flex flex-col justify-between gap-6 relative overflow-hidden focus:outline-none"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="p-2 bg-orange-50 text-brand-orange rounded-xl group-hover:bg-brand-orange group-hover:text-white transition-all font-sans">
                          <Sparkles className="w-4.5 h-4.5 shrink-0" />
                        </div>
                        <span className="text-[9px] bg-orange-100 text-brand-orange px-2 py-0.5 rounded font-black">AI 智能配比</span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xs font-black text-text-primary group-hover:text-brand-orange transition-colors">AI 智能团购生成器</h3>
                        <p className="text-[11px] text-text-secondary leading-relaxed">
                          根据特定客群需求（学生党、白领、老客）一键算法定价，智能产出高转化卖点文案，并完成防封合规预审。
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10.5px] font-black text-brand-orange">
                      <span>开启生成器</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>

                  {/* Card 2: 智能促销活动引擎 */}
                  <button
                    onClick={() => {
                      setActivePromoSection("engine");
                      useUserActionStore.getState().recordAction({
                        type: "click",
                        target: "运营-团购促销: 点击「智能促销活动引擎」按钮"
                      });
                    }}
                    className="group text-left bg-white hover:bg-neutral-50/50 border border-neutral-200/80 hover:border-emerald-700 hover:shadow-xs p-5 rounded-2xl transition-all cursor-pointer flex flex-col justify-between gap-6 relative overflow-hidden focus:outline-none"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-all">
                          <Gift className="w-4.5 h-4.5 shrink-0" />
                        </div>
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-black">活动引爆</span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xs font-black text-text-primary group-hover:text-emerald-700 transition-colors">智能促销活动引擎</h3>
                        <p className="text-[11px] text-text-secondary leading-relaxed">
                          极速配置拼团、秒杀、代金通用券、新客立减券和裂变营销砍价活动，自适应波谷时间排班优化引流。
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10.5px] font-black text-emerald-700 font-sans">
                      <span>配置活动引擎</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>

                  {/* Card 3: 素材与异业推广闭环 */}
                  <button
                    onClick={() => {
                      setActivePromoSection("assets");
                      useUserActionStore.getState().recordAction({
                        type: "click",
                        target: "运营-团购促销: 点击「素材与异业推广闭环」按钮"
                      });
                    }}
                    className="group text-left bg-white hover:bg-neutral-50/50 border border-neutral-200/80 hover:border-blue-700 hover:shadow-xs p-5 rounded-2xl transition-all cursor-pointer flex flex-col justify-between gap-6 relative overflow-hidden focus:outline-none"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <TrendingUp className="w-4.5 h-4.5 shrink-0" />
                        </div>
                        <span className="text-[9px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-black">多元融合生态</span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xs font-black text-text-primary group-hover:text-blue-700 transition-colors">素材与异业推广闭环</h3>
                        <p className="text-[11px] text-text-secondary leading-relaxed">
                          为导购一键生成专属分销二维码海报，进行美团详情页付费曝光，并配合核销小票扫码返金实现评价闭环及异业联营。
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10.5px] font-black text-blue-700 font-sans">
                      <span>打开管理大盘</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Secondary navigation bar to switch between modules and go back */}
                <div className="flex flex-row items-center justify-between pb-3 border-b border-dashed border-neutral-200 gap-2 font-sans">
                  <button
                    type="button"
                    onClick={() => setActivePromoSection("menu")}
                    className="py-1 px-2.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-[10px] font-bold text-text-secondary flex items-center gap-1 cursor-pointer transition-all hover:shadow-4xs shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>返回工具列表</span>
                  </button>
                </div>

                {/* 🏷️ AI 智能团购生成器 */}
                {activePromoSection === "generator" && (
                  <div id="ai-smart-groupbuy-generator-card" className="bg-white rounded-3xl p-5 border border-border-light shadow-sm flex flex-col gap-5">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-orange animate-pulse" />
                  <div className="flex flex-col">
                    <span className="text-[13px] font-black text-text-primary">输入/选择您的策划客群需求</span>
                    <span className="text-[10px] text-text-placeholder">商家的“智能营销副手” ➔ 科学定价、一键内容、合规预审</span>
                  </div>
                </div>
                <AIBadge />
              </div>

              {/* Natural Language Prompt Selection & Interaction */}
              <div className="space-y-3 font-sans">
                <label className="text-xs font-black text-text-secondary block font-sans">
                  💡 选择您的精准客群策划或在下方增添/自定义输入：
                </label>

                {/* Preset Scenarios Buttons */}
                <div className="flex flex-col gap-1.5 sm:flex-row sm:gap-2">
                  {presetResultsList.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPresetPrompt(idx)}
                      className={`text-left px-3 py-2 rounded-2xl text-[10.5px] font-bold border transition-all cursor-pointer ${
                        activePresetIndex === idx
                          ? "bg-neutral-900 border-neutral-900 text-white shadow-3xs"
                          : "bg-neutral-50/50 border-neutral-200 text-text-secondary hover:bg-neutral-100"
                      }`}
                    >
                      方案 {idx + 1}: {preset.prompt.replace("针对", "").replace("，", "·")}
                    </button>
                  ))}
                </div>

                {/* Custom User Prompt Input */}
                <div className="flex flex-col sm:flex-row gap-3 items-stretch">
                  <div className="flex-1 bg-neutral-50 rounded-2xl border border-neutral-200/80 p-1 flex items-center shadow-3xs focus-within:border-brand-orange/50 transition-all">
                    <input
                      type="text"
                      value={intelGbInput}
                      onChange={(e) => setIntelGbInput(e.target.value)}
                      placeholder="输入您想获客引流或促活的任意需求（如针对学生党，推一个低门槛引流款）"
                      className="flex-1 bg-transparent px-3 py-2.5 text-xs text-text-primary focus:outline-none placeholder:text-text-placeholder font-medium"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleIntelGbSearch}
                    disabled={intelGbGenerating}
                    className="h-10 sm:h-auto px-6 py-2.5 bg-brand-orange hover:bg-neutral-900 text-white font-black text-xs rounded-2xl transition-all active:scale-95 disabled:opacity-55 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-3xs"
                  >
                    {intelGbGenerating ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>正在智算中...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI 智算定价生成</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* AI Think Loop Loading Overlay Effect */}
              {intelGbGenerating && (
                <div className="bg-orange-50/20 p-4 border border-dashed border-brand-orange/40 rounded-2xl flex flex-col gap-2.5 font-sans animate-pulse">
                  <span className="text-xs font-black text-brand-orange flex items-center gap-1.5">
                    <RefreshCw className="w-4 h-4 animate-spin text-brand-orange" />
                    营销副手正在高速拼配中...
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-text-secondary">
                    <div className="flex items-center gap-1">🟢 1. 分析商圈竞品大盘数据中</div>
                    <div className="flex items-center gap-1">🟢 2. 测算款式最优毛利率区间</div>
                    <div className="flex items-center gap-1">⏰ 3. 执行广告文案合规性过滤</div>
                    <div className="flex items-center gap-1">⏰ 4. 配准不同肤色人群专属卖点</div>
                  </div>
                </div>
              )}

              {/* Dynamic Interactive Generator Outputs */}
              {!intelGbGenerating && (
                <div className="mt-6 pt-5 border-t border-dashed border-neutral-200 space-y-4">
                  <div className="flex flex-col gap-1 text-left">
                    <span className="text-[11px] font-black text-text-placeholder uppercase tracking-wider block font-sans">
                      💡 智能销售引擎方案库
                    </span>
                  </div>

                  {/* 简略按钮: 点评公域草案库 */}
                  <button
                    type="button"
                    onClick={() => {
                      setGeneratorDetailTab("deals");
                      setIsDetailModalOpen(true);
                      useUserActionStore.getState().recordAction({
                        type: "click",
                        target: "运营-AI智能团购: 简写按钮-点击查看公域团购特惠草案库（新界面）"
                      });
                    }}
                    className={`group text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 relative overflow-hidden focus:outline-none bg-white border-neutral-200/80 hover:bg-neutral-50/50 hover:border-brand-orange/40 text-text-secondary w-full ${
                      isDetailModalOpen && generatorDetailTab === "deals" ? "ring-2 ring-brand-orange/10" : ""
                    }`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex justify-between items-center w-full font-sans">
                        <div className="flex items-center gap-2">
                          <Layout className={`w-4 h-4 ${generatorDetailTab === "deals" ? "text-brand-orange" : "text-text-placeholder"}`} />
                          <span className="text-xs font-black text-text-primary group-hover:text-brand-orange transition-colors font-sans font-black">
                            美团/大众点评公域团购特惠草案库
                          </span>
                        </div>
                        <span className="text-[9.5px] bg-emerald-50 border border-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-black font-sans">
                          {localGroupBuysList.length} 个活跃
                        </span>
                      </div>

                      <p className="text-[10px] text-text-secondary leading-relaxed font-sans mt-0.5">
                        常驻线上网店店面的公域核销大促包，正在进行实时评价引流考核与高转化运行监控。
                      </p>
                    </div>

                    <div className="text-[9.5px] font-black text-brand-orange flex items-center gap-0.5 self-end mt-4 font-sans group-hover:translate-x-0.5 transition-all">
                      <span>查看常驻草案库 ({localGroupBuysList.length})</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

            {/* ⚡ 促销活动引擎: 拼团、秒杀、优惠券、裂变优惠 */}
            {activePromoSection === "engine" && (
              <div id="promo-campaign-engine-card" className="bg-white rounded-2xl p-4 border border-border-light shadow-sm flex flex-col gap-4 animate-enter">
              <div className="flex items-center justify-between pb-1 border-b border-neutral-100/60">
                <div className="flex items-center gap-1.5">
                  <Gift className="w-4.5 h-4.5 text-brand-orange animate-pulse" />
                  <span className="text-xs font-black text-text-primary">新店引爆器：智能促销活动引擎</span>
                </div>
                <AIBadge />
              </div>

              <div className="space-y-4 font-sans">
                {/* Intro description */}
                <p className="text-xs text-text-secondary leading-relaxed">
                  模块化的营销工具（如拼团、秒杀、优惠券、裂变优惠）是商家灵活获客、拉新、促活的增长引擎。此模块支持优惠券（建立减/代金/新客专享/会员券等）、限时秒杀、好友拼团及裂变优惠。创建流程简化为“三板斧”：
                </p>

                {/* --- Step 1: 选类型 --- */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-brand-orange text-white text-[10px] font-black flex items-center justify-center shrink-0">1</span>
                    <span className="text-xs font-bold text-text-primary">选类型</span>
                    <span className="text-[10px] text-text-placeholder">(极速引流裂变获客)</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectCampaignType("seckill")}
                      className={`text-left p-2.5 rounded-xl border transition-all flex flex-col justify-between gap-1.5 cursor-pointer ${
                        campaignType === "seckill"
                          ? "border-brand-orange bg-orange-50/10 shadow-3xs"
                          : "border-border-light hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Flame className={`w-3.5 h-3.5 ${campaignType === "seckill" ? "text-brand-orange fill-brand-orange" : "text-text-placeholder"}`} />
                        <span className="text-[11.5px] font-bold text-text-primary">限时秒杀</span>
                      </div>
                      <span className="text-[10px] text-text-secondary leading-snug">在特定时段以极低价格限量销售，快速引爆商铺。</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectCampaignType("coupon")}
                      className={`text-left p-2.5 rounded-xl border transition-all flex flex-col justify-between gap-1.5 cursor-pointer ${
                        campaignType === "coupon"
                          ? "border-brand-orange bg-orange-50/10 shadow-3xs"
                          : "border-border-light hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Percent className={`w-3.5 h-3.5 ${campaignType === "coupon" ? "text-brand-orange" : "text-text-placeholder"}`} />
                        <span className="text-[11.5px] font-bold text-text-primary">优惠券</span>
                      </div>
                      <span className="text-[10px] text-text-secondary leading-snug">创建满减券/代金券；支持新客立减、会员专享券等。</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectCampaignType("group")}
                      className={`text-left p-2.5 rounded-xl border transition-all flex flex-col justify-between gap-1.5 cursor-pointer ${
                        campaignType === "group"
                          ? "border-brand-orange bg-orange-50/10 shadow-3xs"
                          : "border-border-light hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Users className={`w-3.5 h-3.5 ${campaignType === "group" ? "text-brand-orange" : "text-text-placeholder"}`} />
                        <span className="text-[11.5px] font-bold text-text-primary">好友拼团</span>
                      </div>
                      <span className="text-[10px] text-text-secondary leading-snug">设置“2人成团”或“老带新团”，社交裂变高效拉新。</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectCampaignType("fission")}
                      className={`text-left p-2.5 rounded-xl border transition-all flex flex-col justify-between gap-1.5 cursor-pointer ${
                        campaignType === "fission"
                          ? "border-brand-orange bg-orange-50/10 shadow-3xs"
                          : "border-border-light hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Share2 className={`w-3.5 h-3.5 ${campaignType === "fission" ? "text-brand-orange" : "text-text-placeholder"}`} />
                        <span className="text-[11.5px] font-bold text-text-primary">裂变优惠</span>
                      </div>
                      <span className="text-[10px] text-text-secondary leading-snug">设置“砍价”裂变分享活动，引导老客带新。</span>
                    </button>
                  </div>
                </div>

                {/* --- Step 2: 配规则 --- */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-brand-orange text-white text-[10px] font-black flex items-center justify-center shrink-0">2</span>
                    <span className="text-xs font-bold text-text-primary">配规则</span>
                    <span className="text-[10px] text-text-placeholder">(自定优惠与时效)</span>
                  </div>

                  <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100/50 space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-text-secondary flex items-center gap-1">
                          <Clock className="w-3 h-3 text-text-placeholder" /> 有效时间
                        </label>
                        <input
                          type="text"
                          value={compTime}
                          onChange={(e) => setCompTime(e.target.value)}
                          className="border border-border-light bg-white rounded-lg px-2.5 py-1 text-[11px] text-text-primary font-sans focus:outline-none focus:border-brand-orange"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-text-secondary flex items-center gap-1">
                          <Percent className="w-3 h-3 text-text-placeholder" /> 优惠规则/折扣金额
                        </label>
                        <input
                          type="text"
                          value={compDiscount}
                          onChange={(e) => setCompDiscount(e.target.value)}
                          className="border border-border-light bg-white rounded-lg px-2.5 py-1 text-[11px] text-text-primary font-sans focus:outline-none focus:border-brand-orange"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 pt-1 border-t border-dashed border-neutral-200/50">
                      <span className="text-[10px] font-bold text-text-secondary">匹配适用客群</span>
                      <div className="flex gap-2.5 flex-wrap">
                        {[
                          { id: "all", label: "所有用户" },
                          { id: "new", label: "仅限新客" },
                          { id: "member", label: "会员专享" }
                        ].map((target) => (
                          <label key={target.id} className="flex items-center gap-1.5 text-[11px] font-medium text-text-primary cursor-pointer">
                            <input
                              type="radio"
                              name="compTargetUser"
                              checked={compTargetUser === target.id}
                              onChange={() => setCompTargetUser(target.id as any)}
                              className="accent-brand-orange"
                            />
                            <span>{target.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* --- Step 3: 定商品 --- */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-brand-orange text-white text-[10px] font-black flex items-center justify-center shrink-0">3</span>
                    <span className="text-xs font-bold text-text-primary">定商品</span>
                    <span className="text-[10px] text-text-placeholder">(关联本店已有商品库)</span>
                  </div>

                  <div className="flex gap-2">
                    <select
                      value={compTargetItem}
                      onChange={(e) => setCompTargetItem(e.target.value)}
                      className="flex-1 border border-border-light rounded-xl px-3 py-2 text-xs text-text-primary bg-white focus:outline-none focus:border-brand-orange font-sans shadow-3xs"
                    >
                      {styles.map(s => (
                        <option key={s.id} value={s.name}>
                          {s.name} (原价 ¥{s.price})
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleCreateCampaign}
                      className="px-5 bg-neutral-900 text-white hover:bg-brand-orange hover:text-white font-black text-xs rounded-xl transition-all shadow-3xs flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>点火加入</span>
                    </button>
                  </div>
                </div>

                {/* Active Dynamic Campaigns List */}
                <div className="pt-4 border-t border-dashed border-border-light space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-black text-text-secondary uppercase tracking-wider">
                      当前已启用的促销活动引擎 ({campaigns.length} 项)
                    </span>
                    <span className="text-[10px] text-[#059669] bg-emerald-50 px-2 py-0.5 rounded-full font-bold">在线监控就绪</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {campaigns.map((camp) => (
                      <div
                        key={camp.id}
                        className={`border rounded-xl p-3 flex flex-col gap-2 transition-all duration-300 relative ${
                          camp.status === "active"
                            ? "bg-slate-50/25 border-border-light shadow-3xs"
                            : "bg-neutral-50/50 border-neutral-200 opacity-60"
                        }`}
                      >
                        {/* Title Row */}
                        <div className="flex justify-between items-start gap-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-black shrink-0 ${
                              camp.type === "seckill"
                                ? "bg-rose-50 text-brand-error border border-rose-100"
                                : camp.type === "coupon"
                                ? "bg-amber-50 text-brand-orange border border-amber-100"
                                : camp.type === "group"
                                ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                                : "bg-purple-50 text-purple-700 border border-purple-100"
                            }`}>
                              {camp.typeName}
                            </span>
                            <span className="text-xs font-black text-text-primary truncate">{camp.targetItemName}</span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`w-1.5 h-1.5 rounded-full ${camp.status === "active" ? "bg-[#10B981] animate-ping" : "bg-neutral-400"}`} />
                            <span className="text-[10px] text-text-placeholder font-semibold">
                              {camp.status === "active" ? "运行中" : "已暂停"}
                            </span>
                          </div>
                        </div>

                        {/* Middle Info Block */}
                        <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-2 border border-neutral-100/55 rounded-xl shadow-3xs">
                          <div>
                            <span className="text-text-placeholder block text-[9px] font-bold">配置规则</span>
                            <span className="text-text-primary font-bold truncate block mt-0.5">{camp.rules.discount}</span>
                          </div>
                          <div>
                            <span className="text-text-placeholder block text-[9px] font-bold">时间与受众</span>
                            <span className="text-text-primary text-[10px] font-semibold truncate block mt-0.5">{camp.rules.targetUserName} ｜ {camp.rules.time}</span>
                          </div>
                        </div>

                        {/* Bottom Row */}
                        <div className="flex justify-between items-center mt-1 pt-2 border-t border-dashed border-neutral-100/50">
                          {/* Live counters */}
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-text-secondary font-medium">
                              触达曝光数: <strong className="font-mono text-text-primary text-[11px] font-black">{camp.stats.clicks}</strong>
                            </span>
                            <span className="text-[10px] text-text-secondary font-medium">
                              带来订单预约: <strong className="font-mono text-emerald-700 text-[11px] font-black">{camp.stats.orders}</strong>
                            </span>
                          </div>

                          {/* Quick Actions */}
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleCampaignStatus(camp.id, camp.targetItemName)}
                              className="p-1 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
                            >
                              {camp.status === "active" ? (
                                <span className="text-[10px] text-amber-600 font-extrabold px-1.5 py-0.5 bg-amber-50 rounded-lg">暂停</span>
                              ) : (
                                <span className="text-[10px] text-emerald-605 font-extrabold px-1.5 py-0.5 bg-emerald-50 rounded-lg">启动</span>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCampaign(camp.id, camp.typeName)}
                              className="p-1 rounded-lg text-text-placeholder hover:text-brand-error hover:bg-rose-50 transition-colors cursor-pointer"
                              title="下线活动"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-505" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
            )}

            {/* 🏷️ 素材与推广管理: 营销素材库、推广工具、数据闭环、异业联盟 */}
            {activePromoSection === "assets" && (
              <AssetAndPromoSection styles={styles} groupbuys={localGroupBuysList} />
            )}

          </div>
        )}

          </div>
        )}

        {/* ========================================================== */}
        {/* SECTION 3: 用户经营 CUSTOMER OPERATIONS */}
        {/* ========================================================== */}
        {activeSubTab === "customer" && (
          <div className="flex flex-col gap-5 font-sans page-enter">
            
            {/* 顶部指标卡：总客户数、本月新增客户、重点回访客户、卡余额不足/卡余次不足客户 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              {/* Card 1 */}
              <div className="bg-white p-4.5 rounded-[16px] border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between h-24 font-sans">
                <div className="flex justify-between items-center text-[#999999]">
                  <span className="text-[11px] font-bold">总客户数</span>
                  <div className="p-1.5 bg-[#F7F7F7] text-[#666666] rounded-[10px] shrink-0">
                    <Users className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#1A1A1A] tracking-tight">4,852人</div>
                  <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 mt-1">
                    <span>较上月 +12.3%</span>
                    <span>↑</span>
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white p-4.5 rounded-[16px] border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between h-24 font-sans">
                <div className="flex justify-between items-center text-[#999999]">
                  <span className="text-[11px] font-bold">本月新增客户</span>
                  <div className="p-1.5 bg-[#FFF9E6] text-[#FF6A00] rounded-[10px] shrink-0">
                    <UserPlus className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#1A1A1A] tracking-tight">218人</div>
                  <div className="text-[10px] text-[#FF6A00] font-bold flex items-center gap-0.5 mt-1">
                    <span>目标完成率 109%</span>
                    <span>★</span>
                  </div>
                </div>
              </div>

              {/* Card 3 (Originally 4) */}
              <div className="bg-white p-4.5 rounded-[16px] border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between h-24 font-sans">
                <div className="flex justify-between items-center text-[#999999]">
                  <span className="text-[11px] font-bold">重点回访客户</span>
                  <div className="p-1.5 bg-blue-50 text-blue-600 rounded-[10px] shrink-0">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#1A1A1A] tracking-tight">32人</div>
                  <div className="text-[10px] text-blue-600 font-bold flex items-center gap-0.5 mt-1">
                    <span>今天待自动维护 8人</span>
                  </div>
                </div>
              </div>

              {/* Card 4 (Originally 5) */}
              <div className="bg-white p-4.5 rounded-[16px] border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between h-24 font-sans">
                <div className="flex justify-between items-center text-[#999999]">
                  <span className="text-[11px] font-bold">卡余量/余次不足</span>
                  <div className="p-1.5 bg-rose-50 text-rose-600 rounded-[10px] shrink-0">
                    <CreditCard className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#1A1A1A] tracking-tight">18人</div>
                  <div className="text-[10px] text-rose-600 font-bold flex items-center gap-0.5 mt-1">
                    <span>预估邀约续充 ¥9.5k</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 客群 RFM 分层看板与自动化全托管运营 - 简要按钮及展开配置视图 */}
            {expandedCustomerView === "none" && (
              <div className="flex flex-col gap-4.5 page-enter">
                {/* 2个精简的大脑功能块卡片入口 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* RFM 简要板块入口 */}
                  <div className="bg-white rounded-[16px] p-5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:border-[#FFC20E] transition-all flex flex-col justify-between">
                    <div className="flex flex-col gap-2.5 font-sans">
                      <div className="flex items-center justify-between pb-2 border-b border-[#EEEEEE]">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 bg-[#FFF9E6] text-[#FF6A00] rounded-[10px]">
                            <Sliders className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-[#1A1A1A]">RFM 顾客价值多维分层</span>
                        </div>
                        <span className="text-[10px] font-bold text-[#FF6A00] bg-[#FFF9E6] px-2 py-0.5 rounded-full">数据画像已就绪</span>
                      </div>
                      <p className="text-[11.5px] text-[#666666] leading-relaxed">
                        全方位洞悉全店 <strong>4,852</strong> 名常客属性。通过消费频度与客单价科学划设 👑 Core VIP、💎 发展客等 5 大忠诚价值群组，并自动同步至个性款式推荐与触达策略。
                      </p>
                      
                      <div className="grid grid-cols-3 gap-2 mt-1 text-center font-sans">
                        <div className="bg-[#F7F7F7] p-2 rounded-[12px] border border-[#EEEEEE]">
                          <div className="text-[9px] text-[#999999] font-bold">👑 Core VIP</div>
                          <div className="text-xs font-bold text-[#FF6A00] font-mono mt-0.5">842人</div>
                        </div>
                        <div className="bg-[#F7F7F7] p-2 rounded-[12px] border border-[#EEEEEE]">
                          <div className="text-[9px] text-[#999999] font-bold">💎 潜力发展客</div>
                          <div className="text-xs font-bold text-[#1A1A1A] font-mono mt-0.5">1,205人</div>
                        </div>
                        <div className="bg-[#F7F7F7] p-2 rounded-[12px] border border-[#EEEEEE]">
                          <div className="text-[9px] text-[#999999] font-bold">⚠️ 流失预警</div>
                          <div className="text-xs font-bold text-[#FF6A00] font-mono mt-0.5">248人</div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setExpandedCustomerView("rfm");
                        useUserActionStore.getState().recordAction({ type: "click", target: "运营-用户经营: 点击进入完整 RFM 看板" });
                      }}
                      className="mt-4 w-full py-2.5 bg-[#1A1A1A] hover:bg-[#333333] text-white font-bold text-[11.5px] rounded-[12px] flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-98 border-0"
                    >
                      <span>打开完整 RFM 会员价值分层看板</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* CRM 简要板块入口 */}
                  <div className="bg-white rounded-[16px] p-5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:border-[#FFC20E] transition-all flex flex-col justify-between">
                    <div className="flex flex-col gap-2.5 font-sans">
                      <div className="flex items-center justify-between pb-2 border-b border-[#EEEEEE]">
                        <div className="flex items-center gap-2 font-sans">
                          <div className="p-1.5 bg-[#FFF9E6] text-[#FF6A00] rounded-[10px]">
                            <Sparkles className="w-4 h-4 font-black" />
                          </div>
                          <span className="text-xs font-bold text-[#1A1A1A]">全周期 AI 托管触达闭环</span>
                        </div>
                        <div className="flex items-center gap-1 font-sans">
                          <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full animate-ping shrink-0" />
                          <span className="text-[10px] font-bold text-emerald-700">系统全代管中</span>
                        </div>
                      </div>
                      <p className="text-[11.5px] text-[#666666] leading-relaxed font-sans">
                        基于常客生命周期节点（包含首次到店第3天、生日特惠、储值卡余额不足、核销24小时等）自动触发 <strong>9 大触达动作</strong>，支持商户自适应柔型消息推送。
                      </p>

                      <div className="flex flex-col gap-1.5 mt-1 font-sans">
                        <div className="flex items-center justify-between text-[10.5px] text-[#666666] bg-[#F7F7F7] p-1.5 px-2.5 rounded-[10px] border border-[#EEEEEE]">
                          <span className="font-bold">今日已维护完:</span>
                          <span className="font-bold text-[#FF6A00] font-mono">8 人 (微信/短信/App端)</span>
                        </div>
                        <div className="flex items-center justify-between text-[10.5px] text-[#666666] bg-[#F7F7F7] p-1.5 px-2.5 rounded-[10px] border border-[#EEEEEE]">
                          <span className="font-bold">运作状态:</span>
                          <span className="font-bold text-[#FF6A00] font-mono">● 9个细项规则已全对齐启用</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setExpandedCustomerView("crm");
                        useUserActionStore.getState().recordAction({ type: "click", target: "运营-用户经营: 点击进入完整 AI 周期闭环" });
                      }}
                      className="mt-4 w-full py-2.5 bg-[#1A1A1A] hover:bg-[#333333] text-white font-bold text-[11.5px] rounded-[12px] flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-98 border-0"
                    >
                      <span>打开完整全周期 AI 托管配置中心</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 优化布局：今日自动运营效能大盘  */}
                <div className="bg-white rounded-[16px] p-4.5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col gap-3 font-sans">
                  <div className="flex justify-between items-center pb-2 border-b border-[#EEEEEE] font-sans">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#FF6A00]" />
                      <span className="text-xs font-bold text-[#1A1A1A]">今日自动运营触达历史底单</span>
                    </div>
                    <span className="text-[10px] text-[#FF6A00] font-bold animate-pulse bg-[#FFF9E6] px-2 py-0.5 rounded-[8px]">
                      ● 24h 云代理在线高频自检中
                    </span>
                  </div>

                  <p className="text-[11px] text-[#666666] leading-normal font-sans">
                    系统在适应当天客户习惯偏好、阅读率波峰期内，代本 studio 自动分流发送微信公众号/商家通/备用短信：
                  </p>

                  <div className="space-y-2 mt-1">
                    {customerLogList.slice(0, 5).map((log) => (
                      <div key={log.id} className="bg-[#F7F7F7] p-2.5 rounded-[12px] border border-[#EEEEEE] flex items-center justify-between text-[10.5px] hover:bg-neutral-50 transition-colors">
                        <div className="flex items-center gap-2.5 min-w-0 font-sans">
                          <span className="text-[#999999] font-mono whitespace-nowrap">{log.time}</span>
                          <span className="font-bold text-[#1A1A1A] whitespace-nowrap text-[11px] font-sans">{log.target}</span>
                          <span className="text-[9.5px] bg-[#FFF9E6] text-[#FF6A00] border border-[#FFEBA6]/60 px-1.5 py-0.5 rounded-[6px] font-bold whitespace-nowrap shrink-0">{log.event}</span>
                          <span className="text-[#666666] truncate font-sans">{log.detail}</span>
                        </div>
                        <span className="text-[#137333] font-bold shrink-0 ml-2 whitespace-nowrap flex items-center gap-1">
                          <Check className="w-3 h-3 text-[#137333]" />
                          已派发到达
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {expandedCustomerView !== "none" && (
              <div className="flex flex-col gap-5 page-enter font-sans">
                <div className="bg-white p-4.5 rounded-[16px] border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex items-center justify-between flex-wrap gap-2">
                  <button
                    onClick={() => setExpandedCustomerView("none")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F7F7F7] hover:bg-[#EEEEEE] text-xs font-bold text-[#1A1A1A] rounded-[10px] transition-all cursor-pointer border border-[#EEEEEE]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>返回极简主盘</span>
                  </button>
                  <span className="text-xs font-bold text-[#1A1A1A] flex items-center gap-1">
                    {expandedCustomerView === "rfm" ? "📊 RFM 顾客精细化价值漏斗" : "⚡ 全周期自动运营托管端"}
                  </span>
                  <AIBadge />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                  <div className={expandedCustomerView === "rfm" ? "lg:col-span-5 bg-white rounded-[16px] p-4.5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col gap-4 font-sans" : "hidden"}>
                <div className="flex items-center justify-between pb-2 border-b border-[#EEEEEE]">
                  <div className="flex items-center gap-1.5">
                    <Sliders className="w-4.5 h-4.5 text-[#FF6A00]" />
                    <h3 className="text-xs font-bold text-[#1A1A1A]">RFM 会员价值分层看板</h3>
                  </div>
                  <span className="text-[10px] text-[#666666]">颜色代表客户价值深度</span>
                </div>

                <p className="text-[11px] text-text-secondary leading-normal">
                  系统每日清算高频高客单流失风险，呈现不同价值梯度的核心漏斗，点击对应层级可实时调看关联忠诚档案：
                </p>

                {/* RFM 颜色深浅客群分布 */}
                <div className="flex flex-col gap-2.5">
                  {/* Layer 1: 高频高价值忠诚客 */}
                  <button
                    onClick={() => {
                      setSelectedRfmSegment("loyal");
                      useUserActionStore.getState().recordAction({ type: "click", target: "运营-RFM: 筛选高频高价值忠诚客" });
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer border flex flex-col gap-1 focus:outline-none ${
                      selectedRfmSegment === "loyal"
                        ? "bg-emerald-800 text-white border-emerald-900 shadow-xs scale-[1.01]"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border-emerald-150"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-black">
                      <span>👑 高频高价值忠诚客 (Core VIP)</span>
                      <span>842人 (17.4%)</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] opacity-85">
                      <span>指标条件: 频次≥3次/月，客单价≥350元</span>
                      <span className="font-bold">较上月 +1.8% ↑</span>
                    </div>
                  </button>

                  {/* Layer 2: 中频高价值发展客 */}
                  <button
                    onClick={() => {
                      setSelectedRfmSegment("active");
                      useUserActionStore.getState().recordAction({ type: "click", target: "运营-RFM: 筛选中频高价值发展客" });
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer border flex flex-col gap-1 focus:outline-none ${
                      selectedRfmSegment === "active"
                        ? "bg-emerald-600 text-white border-emerald-700 shadow-xs scale-[1.01]"
                        : "bg-emerald-100/50 hover:bg-emerald-100 text-emerald-900 border-emerald-150"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-black">
                      <span>💎 中频高价值发展客 (Gold Members)</span>
                      <span>1,205人 (24.8%)</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] opacity-85">
                      <span>指标条件: 频次1-2次/月，客单价较高</span>
                      <span className="font-bold">较上月 +2.1% ↑</span>
                    </div>
                  </button>

                  {/* Layer 3: 新进低频高潜力客 */}
                  <button
                    onClick={() => {
                      setSelectedRfmSegment("potential");
                      useUserActionStore.getState().recordAction({ type: "click", target: "运营-RFM: 筛选新进低频高潜力客" });
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer border flex flex-col gap-1 focus:outline-none ${
                      selectedRfmSegment === "potential"
                        ? "bg-teal-200 text-teal-950 border-teal-300 shadow-xs scale-[1.01]"
                        : "bg-teal-50 hover:bg-teal-100 text-teal-900 border-teal-100"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-black">
                      <span>🌱 新进低频高潜力客 (Potential Fans)</span>
                      <span>582人 (12.0%)</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] opacity-85">
                      <span>指标条件: 首次消费美誉高，易群发邀请</span>
                      <span className="font-bold">较上月 +0.5% ↑</span>
                    </div>
                  </button>

                  {/* Layer 4: 近期未到店流失客 */}
                  <button
                    onClick={() => {
                      setSelectedRfmSegment("churn");
                      useUserActionStore.getState().recordAction({ type: "click", target: "运营-RFM: 筛选近期未到店流失客" });
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer border flex flex-col gap-1 focus:outline-none ${
                      selectedRfmSegment === "churn"
                        ? "bg-amber-500 text-white border-amber-600 shadow-xs scale-[1.01]"
                        : "bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-100"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-black">
                      <span>⚠️ 近期未到店流失客 (Churn Warning)</span>
                      <span>248人 (5.1%)</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] opacity-85">
                      <span>指标条件: 到店超45天，防翘卸甲黄金期</span>
                      <span className="font-bold text-amber-950">较上月 -1.2% ↓</span>
                    </div>
                  </button>

                  {/* Layer 5: 低频低价值沉睡客 */}
                  <button
                    onClick={() => {
                      setSelectedRfmSegment("dormant");
                      useUserActionStore.getState().recordAction({ type: "click", target: "运营-RFM: 筛选低频低价值沉睡客" });
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer border flex flex-col gap-1 focus:outline-none ${
                      selectedRfmSegment === "dormant"
                        ? "bg-neutral-500 text-white border-neutral-600 shadow-xs scale-[1.01]"
                        : "bg-neutral-100 hover:bg-neutral-150 text-neutral-600 border-neutral-200"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-black">
                      <span>💤 低频低价值沉睡客 (Dormant Sleeping)</span>
                      <span>1,975人 (40.7%)</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] opacity-85">
                      <span>指标条件: 超过180天未到店需自动强唤醒</span>
                      <span className="font-bold">较上月 -3.2% ↓</span>
                    </div>
                  </button>
                </div>

                {/* Selected Segment Customer Table */}
                <div className="mt-1 p-3 bg-neutral-50 rounded-xl border border-neutral-150">
                  <div className="flex justify-between items-center pb-1.5 border-b border-neutral-200">
                    <span className="text-[10px] font-black text-text-primary">
                      📋 会员子集调阅: {
                        selectedRfmSegment === "loyal" ? "👑 Core VIP 忠诚客" :
                        selectedRfmSegment === "active" ? "💎 Gold 发展客" :
                        selectedRfmSegment === "potential" ? "🌱 Potential 潜力客" :
                        selectedRfmSegment === "churn" ? "⚠️ Churn 流失预警客" :
                        selectedRfmSegment === "dormant" ? "💤 Dormant 深度沉睡客" : "全部优质会员档案"
                      } (展示前3位)
                    </span>
                    <button
                      onClick={() => setSelectedRfmSegment("all")}
                      className="text-[9px] text-brand-orange font-bold hover:underline"
                    >
                      查看全部
                    </button>
                  </div>

                  <div className="divide-y divide-neutral-150 text-[10px]">
                    {(selectedRfmSegment === "loyal" || selectedRfmSegment === "all") && (
                      <div className="py-2 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-text-primary">媛媛 (139****8821)</p>
                          <p className="text-[9px] text-text-secondary">上次到店: 2天前 | 肤色: 冷白皮</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-black text-emerald-800">消费12次</p>
                          <p className="text-[9px] text-text-secondary">累计: ¥4,350</p>
                        </div>
                      </div>
                    )}
                    {(selectedRfmSegment === "active" || selectedRfmSegment === "all") && (
                      <div className="py-2 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-text-primary">茜茜 (150****8831)</p>
                          <p className="text-[9px] text-text-secondary">上次到店: 8天前 | 偏好: 亮晶猫眼</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-black text-text-primary">消费5次</p>
                          <p className="text-[9px] text-text-secondary">累计: ¥1,420</p>
                        </div>
                      </div>
                    )}
                    {(selectedRfmSegment === "potential" || selectedRfmSegment === "all") && (
                      <div className="py-2 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-text-primary">婷婷 (131****4432)</p>
                          <p className="text-[9px] text-text-secondary">上次到店: 15天前 | 消费次数: 1次</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-black text-text-primary">消费1次</p>
                          <p className="text-[9px] text-text-secondary">累计: ¥280</p>
                        </div>
                      </div>
                    )}
                    {(selectedRfmSegment === "churn" || selectedRfmSegment === "all") && (
                      <div className="py-2 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-text-primary">丹丹 (133****1154)</p>
                          <p className="text-[9px] text-text-secondary">上次到店: 48天前 | 警告期: 防脱剥损</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-black text-amber-800">消费3次</p>
                          <p className="text-[9px] text-text-secondary">累计: ¥840</p>
                        </div>
                      </div>
                    )}
                    {(selectedRfmSegment === "dormant" || selectedRfmSegment === "all") && (
                      <div className="py-2 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-text-primary">莉莉 (186****3321)</p>
                          <p className="text-[9px] text-text-secondary">上次到店: 95天前 | 状态: 深度沉睡</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-black text-text-placeholder">消费2次</p>
                          <p className="text-[9px] text-text-secondary">累计: ¥380</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* CRM 自动化托管大静脉 */}
              <div className={expandedCustomerView === "crm" ? "lg:col-span-5 bg-white rounded-[16px] p-4.5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col gap-4 font-sans animate-enter" : "hidden"}>
                <div className="flex justify-between items-center pb-2 border-b border-[#EEEEEE]">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-[#FF6A00] animate-pulse" />
                    <h3 className="text-xs font-bold text-[#1A1A1A]">AI 托管全周期自动运营闭环</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isCRMAutoManaged ? "bg-[#FFF9E6] text-[#FF6A00] animate-pulse" : "bg-[#F7F7F7] text-[#999999]"
                    }`}>
                      ● {isCRMAutoManaged ? "AI 全托管守护中" : "托管已暂停"}
                    </span>
                    <button
                      onClick={() => {
                        setIsCRMAutoManaged(!isCRMAutoManaged);
                        useUserActionStore.getState().recordAction({
                          type: "click",
                          target: `运营-用户自动维护: 切换托管开关至 ${!isCRMAutoManaged}`
                        });
                      }}
                      className={`w-9 h-5 rounded-full relative cursor-pointer transition-all duration-300 focus:outline-none ${
                        isCRMAutoManaged ? "bg-[#FF6A00]" : "bg-[#EEEEEE]"
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-[3px] transition-all duration-300 ${
                        isCRMAutoManaged ? "left-[18px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>
                </div>

                <div className="bg-[#F7F7F7] border border-[#EEEEEE] p-3 rounded-[12px] flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[#1A1A1A]">系统自动调度，无需店长每天手动发送</div>
                    <div className="text-[10.5px] text-[#666666] leading-normal font-sans">
                      美团 AI 智能引擎会根据设定的触发条件精准配准客户，并在其最易读微信、短信的时间自适应推送文案，实现无感留存提升。
                    </div>
                  </div>
                  <button
                    onClick={handleSimulateCRMTrigger}
                    className="py-2 px-3.5 bg-[#FF6A00] hover:bg-[#FF6A00]/85 text-white font-bold text-[10.5px] rounded-[10px] flex items-center gap-1 cursor-pointer transition-all shrink-0 shadow-sm focus:outline-none border-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>模拟AI自动调度</span>
                  </button>
                </div>

                {/* Interactive simulate toast overlay if triggered */}
                {lastNotification && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-950 font-sans space-y-2 relative animate-enter">
                    <button
                      onClick={() => setLastNotification(null)}
                      className="absolute top-2 right-2 text-amber-500 hover:text-amber-700 font-bold text-xs"
                    >
                      ×
                    </button>
                    <div className="font-bold flex items-center gap-1.5 text-amber-900">
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      已经成功代替人工自动维护！发送成功详情：
                    </div>
                    <p className="whitespace-pre-line text-xs font-serif italic text-neutral-800 bg-white p-2.5 rounded border border-neutral-150">
                      {lastNotification}
                    </p>
                    <div className="text-[9.5px] text-text-placeholder leading-normal text-right">
                      已自动适配微信公众号消息与本地手机商户通短信大流量备用通道
                    </div>
                  </div>
                )}

                {/* Specific Rule Configurations from PRD Image Table */}
                <div className="space-y-2 overflow-y-auto max-h-[300px] pr-1.5 no-scrollbar">
                  <span className="text-[10.5px] font-black text-text-primary block">⚙️ 触发条件与自动动作 (可自定义开关)</span>
                  
                  {/* Row 1 */}
                  <div className="bg-white hover:bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-150 flex items-center justify-between gap-4 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                        <span>首次消费后第3天</span>
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 rounded-sm">黄金回访</span>
                      </div>
                      <div className="text-[10.5px] text-text-secondary">
                        自动动作：发送回访问候 + 护理效果提醒
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveRules({ ...activeRules, rule1: !activeRules.rule1 })}
                      className={`w-7 h-4 rounded-full relative cursor-pointer shrink-0 transition-colors ${
                        activeRules.rule1 ? "bg-emerald-600" : "bg-neutral-200"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-[3px] transition-all ${
                        activeRules.rule1 ? "left-[14px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>

                  {/* Row 2 */}
                  <div className="bg-white hover:bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-150 flex items-center justify-between gap-4 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                        <span>首次消费后第7天</span>
                        <span className="text-[9px] bg-teal-100 text-teal-800 px-1 rounded-sm">二次转化</span>
                      </div>
                      <div className="text-[10.5px] text-text-secondary">
                        自动动作：针对高黏性项目发送“老客专享”套餐加购邀请
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveRules({ ...activeRules, rule2: !activeRules.rule2 })}
                      className={`w-7 h-4 rounded-full relative cursor-pointer shrink-0 transition-colors ${
                        activeRules.rule2 ? "bg-emerald-600" : "bg-neutral-200"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-[3px] transition-all ${
                        activeRules.rule2 ? "left-[14px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>

                  {/* Row 3 */}
                  <div className="bg-white hover:bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-150 flex items-center justify-between gap-4 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                        <span>首次消费后第30天</span>
                        <span className="text-[9px] bg-blue-100 text-blue-800 px-1 rounded-sm">卸甲保护</span>
                      </div>
                      <div className="text-[10.5px] text-text-secondary">
                        自动动作：发送“您的美甲需要卸甲/换款提醒” + 新款3D AR试戴链接 【PRD 第7.11】
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveRules({ ...activeRules, rule3: !activeRules.rule3 })}
                      className={`w-7 h-4 rounded-full relative cursor-pointer shrink-0 transition-colors ${
                        activeRules.rule3 ? "bg-emerald-600" : "bg-neutral-200"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-[3px] transition-all ${
                        activeRules.rule3 ? "left-[14px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>

                  {/* Row 4 */}
                  <div className="bg-white hover:bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-150 flex items-center justify-between gap-4 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                        <span>距离上次到店45天</span>
                        <span className="text-[9px] bg-rose-100 text-rose-800 px-1 rounded-sm">流失纠偏</span>
                      </div>
                      <div className="text-[10.5px] text-text-secondary">
                        自动动作：自动发送温柔定期维护关怀 + 错峰到店简单邀约
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveRules({ ...activeRules, rule4: !activeRules.rule4 })}
                      className={`w-7 h-4 rounded-full relative cursor-pointer shrink-0 transition-colors ${
                        activeRules.rule4 ? "bg-emerald-600" : "bg-neutral-200"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-[3px] transition-all ${
                        activeRules.rule4 ? "left-[14px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>

                  {/* Row 5 */}
                  <div className="bg-white hover:bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-150 flex items-center justify-between gap-4 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                        <span>距离上次到店90天</span>
                        <span className="text-[9px] bg-amber-100 text-amber-800 px-1 rounded-sm">唤醒自愈</span>
                      </div>
                      <div className="text-[10.5px] text-text-secondary">
                        自动动作：基于美团客群偏好标签，自动精准推送深度专属回归唤醒券 + 新品推荐
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveRules({ ...activeRules, rule5: !activeRules.rule5 })}
                      className={`w-7 h-4 rounded-full relative cursor-pointer shrink-0 transition-colors ${
                        activeRules.rule5 ? "bg-emerald-600" : "bg-neutral-200"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-[3px] transition-all ${
                        activeRules.rule5 ? "left-[14px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>

                  {/* Row 6 */}
                  <div className="bg-white hover:bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-150 flex items-center justify-between gap-4 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                        <span>客户生日日前7天</span>
                        <span className="text-[9px] bg-purple-100 text-purple-800 px-1 rounded-sm">生日福利</span>
                      </div>
                      <div className="text-[10.5px] text-text-secondary">
                        自动动作：自动提早发送生日真挚祝福并配赠会员生日专属卡券
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveRules({ ...activeRules, rule6: !activeRules.rule6 })}
                      className={`w-7 h-4 rounded-full relative cursor-pointer shrink-0 transition-colors ${
                        activeRules.rule6 ? "bg-emerald-600" : "bg-neutral-200"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-[3px] transition-all ${
                        activeRules.rule6 ? "left-[14px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>

                  {/* Row 7 */}
                  <div className="bg-white hover:bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-150 flex items-center justify-between gap-4 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                        <span>会员卡余额/次数不足</span>
                        <span className="text-[9px] bg-orange-100 text-orange-800 px-1 rounded-sm">储值保护</span>
                      </div>
                      <div className="text-[10.5px] text-text-secondary">
                        自动动作：自动推送续卡/充值温和到期提醒 + 自适应续充加赠特权
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveRules({ ...activeRules, rule7: !activeRules.rule7 })}
                      className={`w-7 h-4 rounded-full relative cursor-pointer shrink-0 transition-colors ${
                        activeRules.rule7 ? "bg-emerald-600" : "bg-neutral-200"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-[3px] transition-all ${
                        activeRules.rule7 ? "left-[14px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>

                  {/* Row 8 */}
                  <div className="bg-white hover:bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-150 flex items-center justify-between gap-4 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                        <span>新客户团购核销后24小时</span>
                        <span className="text-[9px] bg-yellow-105 text-yellow-850 px-1 rounded-sm font-black">好评口碑</span>
                      </div>
                      <div className="text-[10.5px] text-text-secondary">
                        自动动作：自动推送“评价有礼”分享邀请，高转化引导好评积累与美誉爆流
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveRules({ ...activeRules, rule8: !activeRules.rule8 })}
                      className={`w-7 h-4 rounded-full relative cursor-pointer shrink-0 transition-colors ${
                        activeRules.rule8 ? "bg-emerald-600" : "bg-neutral-200"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-[3px] transition-all ${
                        activeRules.rule8 ? "left-[14px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>

                  {/* Row 9 */}
                  <div className="bg-white hover:bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-150 flex items-center justify-between gap-4 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-emerald-900 flex items-center gap-1">
                        <span>特定节日/大促销节点</span>
                        <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1 rounded-sm">联盟引爆</span>
                      </div>
                      <div className="text-[10.5px] text-text-secondary">
                        自动动作：自动调用系统内置特定节日全触达营销模板（618、双11、大拜年等全网狂欢）
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveRules({ ...activeRules, rule9: !activeRules.rule9 })}
                      className={`w-7 h-4 rounded-full relative cursor-pointer shrink-0 transition-colors ${
                        activeRules.rule9 ? "bg-emerald-600" : "bg-neutral-200"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-[3px] transition-all ${
                        activeRules.rule9 ? "left-[14px]" : "left-[3px]"
                      }`} />
                    </button>
                  </div>

                </div>

                {/* Automation dispatch run-logs */}
                <div className="p-3.5 rounded-xl bg-neutral-55 border border-dashed border-neutral-200">
                  <div className="flex justify-between items-center pb-1 border-b border-neutral-200 mb-2">
                    <span className="text-[10px] font-black text-text-primary flex items-center gap-1.5 font-sans">
                      <Clock className="w-3.5 h-3.5 text-text-secondary shrink-0" />
                      🕛 AI 代理自动触发历史审计日志
                    </span>
                    <span className="text-[8.5px] text-emerald-605 font-semibold font-mono animate-pulse">全托管后台实时监测中</span>
                  </div>

                  <div className="space-y-2">
                    {customerLogList.map((log) => (
                      <div key={log.id} className="flex justify-between items-start text-[10px] leading-relaxed">
                        <div className="flex items-start gap-1.5">
                          <span className="text-text-placeholder font-mono whitespace-nowrap">{log.time}</span>
                          <span className="font-bold text-text-primary whitespace-nowrap">{log.target}</span>
                          <span className="text-[9.5px] bg-neutral-100 px-1 text-text-secondary rounded shrink-0">{log.event}</span>
                          <span className="text-text-secondary">{log.detail}</span>
                        </div>
                        <span className="text-emerald-700 font-bold shrink-0">已送达</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
            
          </div>
        )}

          </div>
        )}

        {/* ========================================================== */}
        {/* SECTION 4: 排班管理 SCHEDULING OPERATIONS */}
        {/* ========================================================== */}
        {activeSubTab === "schedule" && (
          <div className="flex flex-col gap-5 font-sans page-enter">
            
            {/* 顶部指标卡(4个) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* Card 1 */}
              <div className="bg-white p-4.5 rounded-[16px] border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between h-24 font-sans">
                <div className="flex justify-between items-center text-[#999999]">
                  <span className="text-[11px] font-bold">今日技师总工时</span>
                  <div className="p-1 bg-[#F7F7F7] text-[#666666] rounded-[6px]">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <div className="text-base font-bold text-[#1A1A1A] font-mono">36.5 小时</div>
                  <div className="text-[9px] text-[#137333] font-bold mt-0.5">
                    ● 较预排偏好增加 2.5h
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white p-4.5 rounded-[16px] border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between h-24 font-sans">
                <div className="flex justify-between items-center text-[#999999]">
                  <span className="text-[11px] font-bold">已完成/待服务订单</span>
                  <div className="p-1 bg-[#F7F7F7] text-[#666666] rounded-[6px]">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <div className="text-base font-bold text-[#1A1A1A] font-mono">12 已完 / 8 待</div>
                  <div className="text-[9px] text-[#999999] mt-0.5 font-bold">
                    全部预约订单共计 20 单
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-white p-4.5 rounded-[16px] border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between h-24 font-sans">
                <div className="flex justify-between items-center text-[#999999]">
                  <span className="text-[11px] font-bold">当前空闲技师数</span>
                  <div className="p-1 bg-[#FFF9E6] text-[#FF6A00] rounded-[6px]">
                    <UserCheck className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <div className="text-base font-bold text-emerald-700 font-mono">2 名空闲</div>
                  <div className="text-[9px] text-[#666666] mt-0.5 font-bold">
                    琪琪、阿美随时待命
                  </div>
                </div>
              </div>

              {/* Card 4 */}
              <div className="bg-white p-4.5 rounded-[16px] border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col justify-between h-24 font-sans">
                <div className="flex justify-between items-center text-[#999999]">
                  <span className="text-[11px] font-bold">今日预约饱和度</span>
                  <div className="p-1 bg-[#FFF9E6] text-[#FF6A00] rounded-[6px]">
                    <Flame className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div>
                  <div className="text-base font-bold text-brand-orange font-mono">85.0%</div>
                  <div className="text-[9px] text-brand-orange font-bold mt-0.5">
                    ● 淡闲时段波谷填仓中
                  </div>
                </div>
              </div>
            </div>

            {/* 排班快捷控制中心 */}
            <div className="mt-2 pt-1 font-sans">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                onClick={() => {
                  useUserActionStore.getState().recordAction({ type: "click", target: "智能排班-快捷入口: 一键发布错峰套餐" });
                  alert("🎉 价格下调触达！已成功在美团与点评店铺全渠道推出【14:00 - 16:00 错峰低价体验包】(比如 ¥68 珊瑚亮眼睫)，吸引空仓用户。");
                }}
                className="flex items-center gap-2 px-3 py-2.5 bg-white hover:bg-[#F7F7F7] font-bold text-xs text-[#1A1A1A] border border-[#EEEEEE] rounded-[12px] transition-all cursor-pointer hover:shadow-xs active:scale-98"
              >
                <Percent className="w-3.5 h-3.5 text-brand-orange" />
                <span>一键发布错峰套餐</span>
              </button>

              <button
                onClick={() => {
                  useUserActionStore.getState().recordAction({ type: "click", target: "智能排班-快捷入口: 一键触发空档促销" });
                  alert("⚡ 智能空挡引流大成：雷达测算当前 16:30 后有 2 小时空档。已精准发送【空档限时秒杀折扣券】至周边 3km 范围内高意向用户！");
                }}
                className="flex items-center gap-2 px-3 py-2.5 bg-white hover:bg-[#F7F7F7] font-bold text-xs text-[#1A1A1A] border border-[#EEEEEE] rounded-[12px] transition-all cursor-pointer hover:shadow-xs active:scale-98"
              >
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500/10" />
                <span>一键触发空档促销</span>
              </button>

              <button
                onClick={() => {
                  useUserActionStore.getState().recordAction({ type: "click", target: "智能排班-快捷入口: 批量复制上周排班" });
                  alert("📋 排期对齐成功！系统已完美拉取上周 (05/25 - 05/31) 全体4名技师的人力排班与公休日设置，已一键应用到本周班表！");
                }}
                className="flex items-center gap-2 px-3 py-2.5 bg-white hover:bg-[#F7F7F7] font-bold text-xs text-[#1A1A1A] border border-[#EEEEEE] rounded-[12px] transition-all cursor-pointer hover:shadow-xs active:scale-98"
              >
                <Copy className="w-3.5 h-3.5 text-blue-500" />
                <span>批量复制上周排班</span>
              </button>

              <button
                onClick={() => {
                  useUserActionStore.getState().recordAction({ type: "click", target: "智能排班-快捷入口: 通知技师查看排班" });
                  alert("📢 派发成功！本周排班班表改动已即刻推送至“美团商户通”技师APP端，并通过微信公众号服务模板通知了 娜娜、小雪、琪琪、阿美。");
                }}
                className="flex items-center gap-2 px-3 py-2.5 bg-white hover:bg-[#F7F7F7] font-bold text-xs text-[#1A1A1A] border border-[#EEEEEE] rounded-[12px] transition-all cursor-pointer hover:shadow-xs active:scale-98"
              >
                <Send className="w-3.5 h-3.5 text-[#137333]" />
                <span>通知技师查看排班</span>
              </button>
            </div>
            </div>

            {/* 日历主排班看板 (日历模式切换 + 日历网格) */}
            <div className="bg-white rounded-2xl p-4.5 border border-neutral-150 shadow-3xs flex flex-col gap-4 mt-2">
              
              {/* 日历模式切换 */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-rose-50 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4.5 h-4.5 text-brand-orange" />
                  <span className="text-xs font-black text-text-primary">
                    商户排班大盘: {scheduleViewMode === "day" ? "今日单日精细班表" : scheduleViewMode === "month" ? "六月份宏观排期调配" : "2026年6月第1周 (06/01 - 06/07)"}
                  </span>
                </div>

                {/* 视图切换按钮，特别突出“周视图”作为主场景 */}
                <div className="bg-neutral-100 p-1 rounded-xl flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => {
                      setScheduleViewMode("day");
                      useUserActionStore.getState().recordAction({ type: "click", target: "排班切换-日视图" });
                    }}
                    className={`px-3 py-1.5 text-[11px] font-black rounded-lg transition-all focus:outline-none cursor-pointer ${
                      scheduleViewMode === "day" ? "bg-white text-text-primary shadow-3xs" : "text-text-placeholder hover:text-text-secondary"
                    }`}
                  >
                    日视图 (精细)
                  </button>

                  <button
                    onClick={() => {
                      setScheduleViewMode("week");
                      useUserActionStore.getState().recordAction({ type: "click", target: "排班切换-周视图" });
                    }}
                    className={`px-3.5 py-1.5 text-[11.5px] font-black rounded-lg transition-all flex items-center gap-1 focus:outline-none cursor-pointer ${
                      scheduleViewMode === "week"
                        ? "bg-gradient-to-r from-brand-orange to-amber-500 text-white shadow-3xs scale-102"
                        : "bg-amber-50 text-brand-orange hover:bg-amber-100/70 border border-dashed border-brand-orange/30"
                    }`}
                  >
                    <span>🌟 周视图 (主排班场景)</span>
                  </button>

                  <button
                    onClick={() => {
                      setScheduleViewMode("month");
                      useUserActionStore.getState().recordAction({ type: "click", target: "排班切换-月视图" });
                    }}
                    className={`px-3 py-1.5 text-[11px] font-black rounded-lg transition-all focus:outline-none cursor-pointer ${
                      scheduleViewMode === "month" ? "bg-white text-text-primary shadow-3xs" : "text-text-placeholder hover:text-text-secondary"
                    }`}
                  >
                    月视图 (宏观)
                  </button>
                </div>
              </div>

              {/* View Rendering */}
              
              {/* 1. WEEK VIEW (Primary scene) */}
              {scheduleViewMode === "week" && (
                <div className="flex flex-col gap-3">
                  <div className="bg-amber-50 border border-amber-150 p-3 rounded-xl flex items-center justify-between gap-3 text-[11px] text-amber-950">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-brand-orange animate-pulse" />
                      <div>
                        <span className="font-extrabold text-brand-orange block">🎯 周排班全息管理场景</span>
                        <span>已置为【主排班工作流】。可在左侧查核技师出勤及负载，单击单元格便能微调排班，方便一次性统筹整周人力容量！</span>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto select-none no-scrollbar rounded-xl border border-neutral-150">
                    <table className="min-w-full divide-y divide-neutral-200 text-left text-xs font-sans">
                      <colgroup>
                        <col style={{ width: 144, minWidth: 144 }} />
                        <col style={{ width: 124, minWidth: 124 }} />
                        <col style={{ width: 124, minWidth: 124 }} />
                        <col style={{ width: 124, minWidth: 124 }} />
                        <col style={{ width: 124, minWidth: 124 }} />
                        <col style={{ width: 124, minWidth: 124 }} />
                        <col style={{ width: 124, minWidth: 124 }} />
                        <col style={{ width: 124, minWidth: 124 }} />
                      </colgroup>
                      <thead className="bg-neutral-50 text-text-secondary font-black">
                        <tr>
                          <th className="px-4 py-3 bg-neutral-100 text-text-primary sticky left-0 z-10 border-r border-neutral-150 min-w-[144px]">技师 / 星期</th>
                          <th className="px-3.5 py-3 min-w-[124px]">周一 (6/1)</th>
                          <th className="px-3.5 py-3 min-w-[124px]">周二 (6/2)</th>
                          <th className="px-3.5 py-3 min-w-[124px]">周三 (6/3)</th>
                          <th className="px-3.5 py-3 min-w-[124px]">周四 (6/4)</th>
                          <th className="px-3.5 py-3 font-bold text-brand-orange min-w-[124px]">周五 (6/5)</th>
                          <th className="px-3.5 py-3 font-bold text-brand-orange min-w-[124px]">周六 (6/6)</th>
                          <th className="px-3.5 py-3 font-bold text-brand-orange min-w-[124px]">周日 (6/7)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-150 bg-white font-medium text-text-primary">
                        {/* Row 1: 娜娜 */}
                        <tr className="hover:bg-neutral-50/50 transition-colors">
                          <td className="px-3.5 py-3 bg-neutral-50 font-black text-xs text-text-primary sticky left-0 border-r border-neutral-150">
                            <div>娜娜</div>
                            <div className="text-[9.5px] text-text-placeholder font-normal">店长级 (38h/周)</div>
                          </td>
                          <td className="px-2 py-3">
                            <button
                              onClick={() => alert("💅 已快速微调 娜娜 周一 班表为 晚班。")}
                              className="w-full text-center p-1.5 rounded-lg bg-emerald-50 text-[#137333] hover:bg-emerald-100 border border-emerald-150 text-[10px] font-bold block cursor-pointer"
                            >
                              早班 (10-19)
                            </button>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-emerald-50 text-[#137333] border border-emerald-150 text-[10px] font-bold block">
                              早班 (10-19)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-emerald-50 text-[#137333] border border-emerald-150 text-[10px] font-bold block">
                              早班 (10-19)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <button
                              onClick={() => alert("🎉 已将 娜娜 周五 班型切换为 [休息]，已向全体店员通告。")}
                              className="w-full text-center p-1.5 rounded-lg bg-neutral-100 text-text-placeholder border border-neutral-200 text-[10px] font-bold block cursor-pointer"
                            >
                              休 息 💤
                            </button>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold tracking-tight block">
                              晚班 [满负合]
                            </span>
                          </td>
                        </tr>

                        {/* Row 2: 小雪 */}
                        <tr className="hover:bg-neutral-50/50 transition-colors">
                          <td className="px-3.5 py-3 bg-neutral-50 font-black text-xs text-text-primary sticky left-0 border-r border-neutral-150">
                            <div>小雪</div>
                            <div className="text-[9.5px] text-text-placeholder font-normal">高级美睫 (35h/周)</div>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-neutral-100 text-text-placeholder border border-neutral-200 text-[10px] font-bold block">
                              休 息 💤
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-neutral-100 text-text-placeholder border border-neutral-200 text-[10px] font-bold block">
                              休 息 💤
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-emerald-50 text-[#137333] border border-emerald-150 text-[10px] font-bold block">
                              早班 (10-19)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                        </tr>

                        {/* Row 3: 琪琪 */}
                        <tr className="hover:bg-neutral-50/50 transition-colors">
                          <td className="px-3.5 py-3 bg-neutral-50 font-black text-xs text-text-primary sticky left-0 border-r border-neutral-150">
                            <div>琪琪</div>
                            <div className="text-[9.5px] text-text-placeholder font-normal">艺术总监 (36h/周)</div>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-emerald-50 text-[#137333] border border-emerald-150 text-[10px] font-bold block">
                              早班 (10-19)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-neutral-100 text-text-placeholder border border-neutral-200 text-[10px] font-bold block">
                              休 息 💤
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-emerald-50 text-[#137333] border border-emerald-150 text-[10px] font-bold block">
                              早班 (10-19)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-emerald-50 text-[#137333] border border-emerald-150 text-[10px] font-bold block">
                              早班 (10-19)
                            </span>
                          </td>
                        </tr>

                        {/* Row 4: 阿美 */}
                        <tr className="hover:bg-neutral-50/50 transition-colors">
                          <td className="px-3.5 py-3 bg-neutral-50 font-black text-xs text-text-primary sticky left-0 border-r border-neutral-150">
                            <div>阿美</div>
                            <div className="text-[9.5px] text-text-placeholder font-normal">工学技师 (24h/周)</div>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-emerald-50 text-[#137333] border border-emerald-150 text-[10px] font-bold block">
                              早班 (10-19)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-neutral-100 text-text-placeholder border border-neutral-200 text-[10px] font-bold block">
                              休 息 💤
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-emerald-50 text-[#137333] border border-emerald-150 text-[10px] font-bold block">
                              早班 (10-19)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold block">
                              晚班 (12-21)
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-neutral-100 text-text-placeholder border border-neutral-200 text-[10px] font-bold block">
                              休 息 💤
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            <span className="w-full text-center p-1.5 rounded-lg bg-neutral-100 text-text-placeholder border border-neutral-200 text-[10px] font-bold block">
                              休 息 💤
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-between items-center text-[10.5px] text-text-placeholder pt-1 leading-normal">
                    <span>* 单击排班班型即可触发快速微调，同时自动同步微信及APP通知到技师。</span>
                    <span className="font-bold text-brand-orange text-right">已满足全周共 132 小时最大运力储备</span>
                  </div>
                </div>
              )}

              {/* 2. DAY VIEW */}
              {scheduleViewMode === "day" && (
                <div className="flex flex-col gap-3">
                  <div className="bg-neutral-50 border border-neutral-200 p-3 rounded-xl">
                    <p className="font-medium text-[11px] text-text-secondary leading-normal">
                      📅 <strong>今日单日精细班表（按小时排）</strong>：实时查看今日在店技师的小时服务档期。点击可快捷补充非预约散客。
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {slots.map((s) => (
                      <div key={s.id} className="p-3 rounded-xl border border-neutral-150 flex flex-col justify-between gap-1.5 text-xs bg-neutral-50/50 hover:bg-neutral-50 transition-all">
                        <div className="flex justify-between items-center bg-white p-1 px-2 rounded-lg border border-neutral-150">
                          <span className="font-extrabold text-text-primary font-mono text-[11px] flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-neutral-400" />
                            {s.time}
                          </span>
                          <span className={`text-[9px] px-2 py-0.5 rounded font-black ${
                            s.status === "已预约" ? "bg-amber-100 text-brand-orange" : "bg-emerald-100 text-[#137333]"
                          }`}>
                            {s.status}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1 mt-1 text-[11px]">
                          <span className="text-text-secondary">负责技师: <strong className="text-text-primary">{s.tech}</strong></span>
                          <span className="text-text-placeholder">分配顾客: <span className="font-mono">{s.client}</span></span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. MONTH VIEW */}
              {scheduleViewMode === "month" && (
                <div className="space-y-3">
                  <div className="bg-neutral-50 p-3 rounded-xl text-[11px] text-text-secondary border border-neutral-200">
                     💡 <strong>六月份宏观排期调配（休假与宏观排期）</strong>：全局统筹六月份出勤、休假、端午长假轮休计划与特惠日客流量预估。
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="p-3 bg-white hover:bg-neutral-50 border border-neutral-150 rounded-xl space-y-1.5 transition-colors">
                      <div className="flex justify-between items-center text-[10px] font-black border-b border-neutral-100 pb-1">
                        <span>第 1 周 (6.01 - 6.07)</span>
                        <span className="text-emerald-700">常规运行</span>
                      </div>
                      <p className="text-[11.5px] font-black text-text-primary font-mono">排班工时: 140h</p>
                      <p className="text-[10px] text-text-secondary">总计：美睫师 3 名，美甲手 1 名</p>
                    </div>

                    <div className="p-3 bg-white hover:bg-neutral-50 border border-neutral-150 rounded-xl space-y-1.5 transition-colors">
                      <div className="flex justify-between items-center text-[10px] font-black border-b border-neutral-100 pb-1">
                        <span>第 2 周 (6.08 - 6.14)</span>
                        <span className="text-amber-600 font-bold">⚠️ 琪琪调休预警</span>
                      </div>
                      <p className="text-[11.5px] font-black text-text-primary font-mono font-bold">排班工时: 122h</p>
                      <p className="text-[10px] text-text-secondary">琪琪 06/10 调休探亲，建议调排娜娜延至晚班</p>
                    </div>

                    <div className="p-3 bg-white hover:bg-neutral-50 border border-neutral-150 rounded-xl space-y-1.5 transition-colors">
                      <div className="flex justify-between items-center text-[10px] font-black border-b border-neutral-100 pb-1">
                        <span>第 3 周 (6.15 - 6.21)</span>
                        <span className="text-blue-600 font-bold">🎏 端午节大流量备战</span>
                      </div>
                      <p className="text-[11.5px] font-black text-text-primary font-mono">排班工时: 160h</p>
                      <p className="text-[10px] text-text-secondary">端午小长假，全院取消大休，备发补贴方案</p>
                    </div>

                    <div className="p-3 bg-white hover:bg-neutral-50 border border-neutral-150 rounded-xl space-y-1.5 transition-colors">
                      <div className="flex justify-between items-center text-[10px] font-black border-b border-neutral-100 pb-1">
                        <span>第 4 周 (6.22 - 6.28)</span>
                        <span className="text-emerald-700">平稳恢复</span>
                      </div>
                      <p className="text-[11.5px] font-black text-text-primary font-mono">排班工时: 135h</p>
                      <p className="text-[10px] text-text-secondary">店休 1 日（全店团建、美学技能特训）</p>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        )}



      </div>

      {isDetailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-neutral-950/65 backdrop-blur-xs transition-opacity"
            onClick={() => setIsDetailModalOpen(false)}
          />
          
          {/* Modal Container */}
          <div className="relative bg-white rounded-3xl w-full max-w-4xl max-h-[80vh] overflow-hidden shadow-2xl border border-neutral-150 flex flex-col page-enter">
            {/* Header */}
            <div className="p-5 border-b border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-neutral-50/50">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsDetailModalOpen(false)}
                  className="p-2 rounded-xl bg-white border border-neutral-200 text-text-secondary hover:bg-neutral-50 hover:text-text-primary transition-all cursor-pointer shadow-3xs"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex flex-col font-sans">
                  <span className="text-sm font-black text-text-primary flex items-center gap-1.5 text-left">
                    {generatorDetailTab === "packages" ? (
                      <>
                        <Sparkles className="w-4 h-4 text-brand-orange animate-pulse" />
                        <span>AI 智能定价定制方案</span>
                      </>
                    ) : (
                      <>
                        <Layout className="w-4 h-4 text-[#10B981]" />
                        <span>大众点评/美团公域特惠草案库</span>
                      </>
                    )}
                  </span>
                  <span className="text-[10px] text-text-placeholder text-left mt-0.5">
                    {generatorDetailTab === "packages" 
                      ? "智能精算利润空间 & 自动化适配多光谱视觉和广告法预审" 
                      : "常驻展示店铺，科学流量捕集监控中"}
                  </span>
                </div>
              </div>
            </div>

            {/* Scrollable Content Workspace */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Sub-view: Packages details with Category toggler buttons */}
              {intelGbResult && generatorDetailTab === "packages" && (
                <div className="space-y-6 page-enter font-sans text-left">
                  <div className="bg-emerald-50 text-emerald-850 border border-emerald-200/60 p-4 rounded-2xl flex items-start gap-2.5">
                    <CheckCircle className="w-4.5 h-4.5 text-[#10B981] mt-0.5 shrink-0" />
                    <div className="text-[11px] leading-relaxed font-sans">
                      <strong className="text-emerald-900 block text-xs mb-0.5 font-black font-sans font-black">✨ AI 已成功采用商圈溢价大数据为您拼配好大促三箭齐发：</strong>
                      包含客流卡位的<strong>引流款</strong>、利润托底的<strong>利润款</strong>及拉升品牌价值的<strong>高端款</strong>套餐。通过下方配置按键可在各层级之间秒级切换查看，省去臃肿长排版！
                    </div>
                  </div>

                  {/* 👑 CATEGORY SELECTION BUTTONS */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-text-placeholder uppercase tracking-wider block text-left font-sans">
                      🎯 切换促销定位款式（选择下方卡片查看对应深度详情）：
                    </span>
                    <div className="flex bg-neutral-100 p-1 rounded-xl border border-neutral-200/50 gap-1 sm:max-w-md font-sans">
                      {intelGbResult.packages.map((pkg: any, idx: number) => {
                        const isActive = selectedPackageTierTab === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setSelectedPackageTierTab(idx);
                              useUserActionStore.getState().recordAction({
                                type: "click",
                                target: `新界面-快速查看套餐「${pkg.tier}」`
                              });
                            }}
                            className={`flex-1 py-1.5 px-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 focus:outline-none border border-transparent ${
                              isActive
                                ? "bg-white text-brand-orange shadow-4xs border-neutral-250/30"
                                : "text-text-placeholder hover:text-text-secondary"
                            }`}
                          >
                            <span className="text-[9px] font-bold">
                              {pkg.tier.split(" ")[0]}
                            </span>
                            <span className="text-[10px] font-mono font-black">
                              ¥{pkg.suggPrice}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* ACTIVE TIER DETAILS WORKSPACE CARD */}
                  {(() => {
                    const pkg = intelGbResult.packages[selectedPackageTierTab];
                    if (!pkg) return null;
                    return (
                      <div className="bg-neutral-50 border border-neutral-200/60 rounded-2xl p-5 flex flex-col gap-5 page-enter font-sans text-left">
                        {/* Details Title Banner */}
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-200/60">
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black ${
                              selectedPackageTierTab === 0
                                ? "bg-rose-50 text-rose-700 border border-rose-150"
                                : selectedPackageTierTab === 1
                                ? "bg-amber-50 text-brand-orange border border-amber-150"
                                : "bg-purple-50 text-purple-700 border border-purple-150"
                            }`}>
                              {pkg.tier}
                            </span>
                            <span className="text-xs font-black text-text-primary font-sans font-bold">{pkg.name}</span>
                          </div>
                          <span className="text-[10px] text-[#059669] bg-emerald-50 border border-emerald-100 font-extrabold px-2 py-0.5 rounded font-sans font-bold">
                            预期流量转化系数：{pkg.ratio}
                          </span>
                        </div>

                        {/* Financials & Copywriting Double Column Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {/* Left: Financial pricing formula */}
                          <div className="space-y-4">
                            <div className="bg-white p-4 rounded-xl border border-neutral-150 space-y-3 shadow-3xs text-left font-sans">
                              <span className="text-[9.5px] font-black text-text-placeholder flex items-center gap-1 uppercase tracking-wider font-sans font-black">
                                <Percent className="w-3.5 h-3.5 text-brand-orange animate-pulse" /> 
                                智能精算数理定价逻辑
                              </span>
                              
                              <div className="flex justify-between items-baseline bg-neutral-50 p-2.5 rounded-xl border border-neutral-100 font-sans">
                                <div>
                                  <span className="text-[9.5px] text-text-placeholder block font-sans font-bold">建议核销价</span>
                                  <span className="text-lg font-black text-brand-orange font-mono font-bold">¥{pkg.suggPrice}</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[9.5px] text-text-placeholder block font-sans font-bold">门市标价</span>
                                  <span className="text-xs text-text-placeholder line-through font-mono text-neutral-400">¥{pkg.origPrice}</span>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-[10.5px] text-text-secondary pt-1 font-medium font-sans border-b border-dashed border-neutral-100 pb-1.5">
                                <div className="bg-neutral-50 p-2 rounded-lg border border-neutral-100/60">
                                  成本系数: <strong className="text-text-primary font-mono block text-xs mt-0.5">¥{pkg.cost}</strong>
                                </div>
                                <div className="bg-neutral-50 p-2 rounded-lg border border-neutral-100/60">
                                  竞品均值: <strong className="text-text-primary font-mono block text-xs mt-0.5 font-bold">¥{pkg.marketPrice}</strong>
                                </div>
                                <div className="col-span-2 bg-[#E1F5FE] text-blue-900 p-2.5 rounded-xl border border-blue-100/50 font-black flex justify-between items-center mt-1">
                                  <span>该大促层级毛利率估值:</span>
                                  <span className="font-mono text-xs text-blue-700 bg-white px-2 py-0.5 rounded-lg border border-blue-200">{pkg.margin}</span>
                                </div>
                              </div>

                              <p className="text-[10px] text-text-secondary leading-relaxed bg-neutral-50/50 p-2.5 rounded-lg text-justify border border-neutral-50 font-medium font-sans">
                                💡 <strong>智能核销研判：</strong>{pkg.pricingReason}
                              </p>
                            </div>

                            {/* Compliance block */}
                            <div className="bg-emerald-50/50 p-3 rounded-xl text-[9.5px] border border-emerald-100 flex items-start gap-1.5 text-left font-sans animate-fade">
                              <Shield className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                              <span className="text-emerald-800 leading-normal font-medium font-sans">
                                <strong>公域广告合规自动化预审结果：</strong><br />
                                <span>{pkg.compliance.msg}</span>
                              </span>
                            </div>
                          </div>

                          {/* Right: Copywriting content adaptions */}
                          <div className="bg-white p-4 rounded-xl border border-neutral-150 flex flex-col justify-between gap-4 shadow-3xs text-left font-sans">
                            <div className="space-y-4">
                              <span className="text-[9.5px] font-black text-text-placeholder block uppercase tracking-wider font-sans font-black">
                                ✍️ 店伴一键文案 & 多客群卖点模型
                              </span>

                              {/* Optimized title card */}
                              <div className="p-3 bg-neutral-50 rounded-xl text-[10.5px] text-text-primary leading-relaxed break-all border border-neutral-100 font-medium font-sans">
                                <strong className="block text-[8.5px] text-[#059669] font-black mb-1 uppercase font-sans">🔥 美团卡位抓取高权重展现标题</strong>
                                {pkg.optimizedTitle}
                              </div>

                              {/* Selling points */}
                              <div className="space-y-1.5 text-[10.5px] text-text-secondary font-medium font-sans">
                                <strong className="block text-[8.5px] text-brand-orange font-black uppercase font-sans font-black">🎯 核心公域获客展现卖点</strong>
                                {pkg.sellingPoints.map((pt: string, pIdx: number) => (
                                  <div key={pIdx} className="flex items-start gap-1">
                                    <span className="text-brand-orange shrink-0 leading-tight">•</span>
                                    <span className="leading-snug">{pt}</span>
                                  </div>
                                ))}
                              </div>

                              {/* Under-skin visual variations */}
                              <div className="space-y-1.5 text-[10.5px] border-t border-dashed border-neutral-100 pt-3 font-medium font-sans">
                                <strong className="block text-[8.5px] text-text-placeholder font-black uppercase font-sans font-black">🎨 不同客群精细方案匹配</strong>
                                <div className="text-[10px] leading-relaxed text-text-secondary font-sans font-medium">
                                  <span className="text-emerald-700 font-bold">亮白调方案配合:</span> {pkg.skinAdapt.fair}
                                </div>
                                <div className="text-[10px] leading-relaxed text-text-secondary font-sans font-medium">
                                  <span className="text-amber-800 font-bold">暖黄调方案配合:</span> {pkg.skinAdapt.yellow}
                                </div>
                              </div>
                            </div>

                            {/* Adopt and deploy button */}
                            <button
                              type="button"
                              onClick={() => handleAdoptAndSyncPackage(pkg)}
                              className="w-full py-2 bg-neutral-900 border border-neutral-900 text-white font-black hover:bg-brand-orange hover:border-brand-orange hover:text-white text-xs rounded-xl transition-all shadow-3xs flex items-center justify-center gap-1.5 cursor-pointer font-sans font-black"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>一键采纳并线上发布</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Sub-view: Active Deals Draft Library */}
              {generatorDetailTab === "deals" && (
                <div className="flex flex-col gap-4 font-sans page-enter text-left">
                  <div className="flex justify-between items-center bg-emerald-50 border border-emerald-100 p-3.5 rounded-2xl text-left font-sans">
                    <div className="flex items-center gap-2">
                      <Layout className="w-4.5 h-4.5 text-[#10B981] animate-pulse shrink-0" />
                      <div className="flex flex-col font-sans">
                        <span className="text-xs font-black text-emerald-900 font-sans font-black">
                          美团点评公域活跃草案全大盘监测
                        </span>
                        <span className="text-[9.5px] text-emerald-850 font-sans mt-0.5">
                          支持同城热度侦测、美团一键核销对账、店铺转化走势动态跟踪。
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] bg-white border border-emerald-200 text-[#059669] font-black px-2.5 py-1 rounded-full shrink-0 font-mono font-bold animate-pulse">
                      ONLINE 连接就绪
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {localGroupBuysList.map((deal) => (
                      <div key={deal.id} className="bg-amber-50/15 border border-brand-yellow/30 rounded-2xl p-4 flex flex-col justify-between gap-4 relative shadow-3xs hover:border-brand-orange/40 transition-all text-left font-sans font-medium">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex flex-col min-w-0">
                            <span className="text-xs font-black text-text-primary line-clamp-1">{deal.name}</span>
                            <span className="text-[9px] text-[#059669] bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5 mt-1.5 self-start font-bold">已通过美团商户通校验并常驻</span>
                          </div>
                          <div className="flex flex-col items-end shrink-0 font-sans text-right">
                            <span className="text-xs font-black text-brand-orange font-mono font-bold">¥{deal.suggPrice}</span>
                            <span className="text-[9px] text-text-placeholder line-through font-mono text-neutral-400">原价 ¥{deal.origPrice}</span>
                          </div>
                        </div>

                        <div className="text-[10px] text-text-secondary leading-relaxed bg-white p-3 rounded-xl border border-neutral-100 break-all font-sans font-medium">
                          <strong>AI 定价依据与适配:</strong> {deal.reason}
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-dashed border-neutral-150 font-semibold font-sans">
                          <button
                            type="button"
                            onClick={() => {
                              setLocalGroupBuysList(prev => prev.filter(d => d.id !== deal.id));
                              alert("草案已被成功撤回并从点评前台同步下架清退。");
                            }}
                            className="text-[10px] font-bold border border-neutral-200 bg-white hover:bg-neutral-100 transition-all text-text-secondary px-3 py-1.5 rounded-xl cursor-pointer"
                          >
                            下架撤回
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              alert(`🎉 营销核销反馈：该方案在线运行状态优、转化健康，目前已被 148 位同城顾客放入美团购物车准备体验！`);
                            }}
                            className="text-[10px] font-black bg-neutral-900 border border-neutral-900 text-white px-3.5 py-1.5 rounded-xl hover:bg-brand-orange hover:border-brand-orange hover:text-white transition-all shadow-3xs"
                          >
                            运行监控中
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-neutral-100 flex justify-end bg-neutral-50/30 gap-2 font-bold font-sans">
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="px-5 py-2.5 bg-neutral-900 hover:bg-brand-orange hover:text-white text-white font-black text-xs rounded-xl transition-all cursor-pointer shadow-3xs"
              >
                已阅读，返回营销大盘
              </button>
            </div>
          </div>
        </div>
      )}

      {generatingGb && <AILoadingOverlay message="AI 特定价位测估并整构特惠团购草案中..." />}
    </div>
  );
};
