import React, { useState } from "react";
import {
  Sparkles,
  Calendar,
  TrendingUp,
  CheckCircle,
  RefreshCw,
  ChevronRight,
  Eye,
  ClipboardList,
  UserCheck,
  ArrowDown,
  HelpCircle,
  Share2,
  X,
  AlertTriangle,
  TrendingDown,
  Info,
  Clock,
  ArrowUpRight,
  Check,
  Edit2,
  ThumbsUp,
  Plus,
  Play,
  Heart,
  UserPlus,
  Compass,
  FileText
} from "lucide-react";
import { StyleItem, DashboardData } from "../../types";
import { AIBadge, AILoadingOverlay } from "../AIElements";
import { useUserActionStore } from "../../stores/userActionStore";

interface HomeViewProps {
  data: DashboardData | null;
  loading: boolean;
  onRefresh: () => void;
  onNavigateToTab: (tabIndex: number) => void;
  onSelectStyle: (style: StyleItem) => void;
  onResolveTodo: (id: string) => void;
  onOpenAiAssistant: () => void;
}

interface DiagnosticCard {
  id: string;
  problem: string;
  aiAnalysis: string;
  advice: string;
  impact: string;
}

interface OpportunityCard {
  id: string;
  opportunity: string;
  rating: number; // Stars out of 5
  expectedGain: string;
  aiAdvice: string;
}

interface RiskCard {
  id: string;
  type: string;
  title: string;
  reason: string;
  consequences: string;
  background: string;
  iconColor: string;
}

interface ActionAdvice {
  id: string;
  name: string;
  reason: string;
  gain: string;
  risk: string;
  price: string;
  period: string;
  target: string;
  basis: string;
}

interface TaskItem {
  id: string;
  name: string;
  benefit: string;
  status: "todo" | "doing" | "done";
}

export const HomeView: React.FC<HomeViewProps> = ({
  data,
  loading,
  onRefresh,
  onNavigateToTab,
  onSelectStyle,
  onResolveTodo,
  onOpenAiAssistant
}) => {
  // State for sub-pages and modal overlays
  const [activeModalSubpage, setActiveModalSubpage] = useState<"diagnose" | "opportunity" | "risk" | "trend" | null>(null);
  const [showWorkbenchModal, setShowWorkbenchModal] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [shareMetric, setShareMetric] = useState<{ title: string; value: string | number } | null>(null);
  const [selectedDiagnose, setSelectedDiagnose] = useState<DiagnosticCard | null>(null);
  const [selectedOpportunity, setSelectedOpportunity] = useState<OpportunityCard | null>(null);
  const [selectedRiskAlert, setSelectedRiskAlert] = useState<RiskCard | null>(null);
  const [showFullSummaryReport, setShowFullSummaryReport] = useState<boolean>(false);
  const [showTasksModal, setShowTasksModal] = useState<boolean>(false);
  
  // Human-in-the-Loop Workbench States
  const [selectedAdvice, setSelectedAdvice] = useState<ActionAdvice>({
    id: "adv-1",
    name: "婚礼季法式美甲套餐",
    reason: "同城婚礼甲搜索量持续攀升28%，裸色与水钻贴法大热",
    gain: "+ 1200 元",
    risk: "极低风险",
    price: "168",
    period: "周五至周日 (特定大热班期)",
    target: "25 ~ 35岁高品质女性、备婚客群",
    basis: "近7天大众点评同城备婚美甲搜索增长28% ｜ AR虚拟试戴转化率高达18%"
  });

  const [workbenchActivityName, setWorkbenchActivityName] = useState<string>("婚礼季法式美甲套餐");
  const [workbenchPrice, setWorkbenchPrice] = useState<string>("168");
  const [workbenchPeriod, setWorkbenchPeriod] = useState<string>("周五至周日（特定大热班期）");
  const [workbenchTarget, setWorkbenchTarget] = useState<string>("25 ~ 35岁高质备婚女性群");
  const [isEditingWorkbench, setIsEditingWorkbench] = useState<boolean>(false);
  
  // Interactive checklist state
  const [tasks, setTasks] = useState<TaskItem[]>([
    { id: "task-1", name: "上线婚礼法式定制套餐（大众点评同步）", benefit: "+1200 元收益", status: "todo" },
    { id: "task-2", name: "一键向36位高危流失会员推送「晶莹极光」召回专享折扣", benefit: "预计召回15+人", status: "todo" },
    { id: "task-3", name: "调整本周六娜娜与小雪的预约排班配置（防止负荷过载）", benefit: "规避负面差评风险", status: "done" }
  ]);

  // Chart hover interactivity state
  const [hoveredChartIndex, setHoveredChartIndex] = useState<number | null>(null);

  // Static Business Data
  const diagnosticsData: DiagnosticCard[] = [
    {
      id: "diag-1",
      problem: "到店预约量较上周环比下降 8%",
      aiAnalysis: "大众点评极简法式系列搜索量上涨，但本店法式系列曝光量下降 15%；且店铺近3天未上新发布任何流行图样；周边2公里竞品开启了团购价格战促销。",
      advice: "建议在美团商户后台迅速完成‘婚礼季法式甲套餐’一键上新，并在前端高光展示，增加曝光率。",
      impact: "预计可将预约到店率重新拉升约 10% - 15%"
    },
    {
      id: "diag-2",
      problem: "周六服务耗时与等待时间拉长 12%",
      aiAnalysis: "复杂彩绘款式扎堆预约在14:00至16:00时间段内，娜娜技师手艺好、排满饱和度高达100%导致客户等待；卸甲处理流程缺乏饱和错峰指引。",
      advice: "精细调整周末人员排班时段，推出16:30低峰期折扣拼单券，诱导消费者错开核心饱和高热带。",
      impact: "大幅舒缓周末耗损，规避等待引发的潜在低星差评"
    }
  ];

  const opportunitiesData: OpportunityCard[] = [
    {
      id: "opp-1",
      opportunity: "婚礼甲搜索量大涨 28%",
      rating: 5,
      expectedGain: "+800 ~ 1200 元",
      aiAdvice: "立刻上架168元「婚嫁专宠晶莹法式手部美学」爆款套餐，前置试戴"
    },
    {
      id: "opp-2",
      opportunity: "16:30 出现错峰客流空闲低谷",
      rating: 4,
      expectedGain: "+400 ~ 600 元",
      aiAdvice: "在线上定向发放“16:30 错峰限时满减拼单大促”"
    },
    {
      id: "opp-3",
      opportunity: "裸色极光猫眼系列到店转化率超 30%",
      rating: 5,
      expectedGain: "+1000 ~ 1500 元",
      aiAdvice: "在店头大众点评及抖音引流区追加 AR 虚拟试穿主推展示"
    }
  ];

  const risksData: RiskCard[] = [
    {
      id: "risk-1",
      type: "差评风险",
      title: "冰透猫眼款 差评率4.8%",
      reason: "后台舆情与评论分析发现，不少顾客反馈实体款式厚重、与大众点评渲染的主色图偏差大，产生视觉落差。",
      consequences: "如果不介入自愈修复，可能会在大众点评拖累店铺星级至 4.85 星以下。",
      background: "bg-[#FFF5F5] border-[#FEE2E2]",
      iconColor: "text-red-500"
    },
    {
      id: "risk-2",
      type: "排班风险",
      title: "周六饱和度高至 96%",
      reason: "本周六13:00~17:00基本约满，娜娜排班过载，1人需同时顶替2种高难款式，有极大拖时和超时翻车隐患。",
      consequences: "技师操作疲惫极易导致法式美白包边不匀，导致客户满意度下降。",
      background: "bg-[#FFF5F5] border-[#FEE2E2]",
      iconColor: "text-amber-600"
    },
    {
      id: "risk-3",
      type: "流失风险",
      title: "36位老会员超45天未到店",
      reason: "会员管理数据系统发出高危流失警告，有36位平均复购超3次的老顾客，由于距离上次卸甲已满45天均未回弹预约。",
      consequences: "大概率已被附近同城新拓特惠店的猫眼吸睛战吸引，长期老客户复购粘性流失。",
      background: "bg-[#FFF9F6] border-[#FEECE2]",
      iconColor: "text-brand-orange"
    }
  ];

  const actionAdvices: ActionAdvice[] = [
    {
      id: "adv-1",
      name: "新增婚礼法式美甲系列套餐",
      reason: "同城婚礼甲搜索活跃度暴增28%，本地婚纱客群正在大批量涌动寻找实体方案。",
      gain: "+ 1200 元",
      risk: "低风险",
      price: "168",
      period: "周五至周日 (备婚高热档期)",
      target: "25 ~ 35岁高星白领备婚女性",
      basis: "大盘同城‘婚礼季美妆美甲’精细词检索暴涨，搭配本店高星猫眼试戴效果极佳"
    },
    {
      id: "adv-2",
      name: "向36位周期外会员推送晶莹猫眼换新折扣",
      reason: "36位老客户长达45天无到店，一键温馨召回服务，结合当季裸色极光特权，可实现复购回血。",
      gain: "+ 1500 元",
      risk: "低风险",
      price: "128 (回馈特权价)",
      period: "今日至本周内随时可用",
      target: "超45天未到店的老会员顾客",
      basis: "会员模型自动匹配偏好的裸色冰透历史履历，精准击中痛点，预估激活15+人在店换款"
    },
    {
      id: "adv-3",
      name: "上线16:30班次削峰填谷福利秒杀",
      reason: "本周娜娜与小雪在16:30闲散错峰空档明显，发放大额时限抵用券可秒填饱和度。",
      gain: "+ 800 元",
      risk: "极低风险",
      price: "19.9 抵 40 店内空闲特惠",
      period: "周一至周五 16:30 - 17:30",
      target: "附近3公里写字楼白领、时间弹性客户",
      basis: "通过价格杠杆平衡极点超载效率，周六极高危订单可转移大约 3 宗至周四/周五错峰档"
    }
  ];

  const forecastTrend = [
    { day: "周一", actual: 1800, predicted: 1950, rate: "+8%", note: "雨天，到店客减少" },
    { day: "周二", actual: 2100, predicted: 2200, rate: "+5%", note: "正常工作日" },
    { day: "周三", actual: 2300, predicted: 2450, rate: "+6.5%", note: "大热爆款推广" },
    { day: "周四", actual: 2250, predicted: 2300, rate: "+2.2%", note: "日常排档客流" },
    { day: "周五", actual: 3200, predicted: 3400, rate: "+6.2%", note: "周末客群蓄势" },
    { day: "周六", actual: 4200, predicted: 4350, rate: "+3.5%", note: "排班拥堵时段" },
    { day: "周日", actual: 3900, predicted: 4100, rate: "+5.1%", note: "下午拼单较多" }
  ];

  const handleTaskStatusChange = (id: string, status: "todo" | "doing" | "done") => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const handleSelectAdviceForWorkbench = (adv: ActionAdvice) => {
    setSelectedAdvice(adv);
    setWorkbenchActivityName(adv.name);
    setWorkbenchPrice(adv.price);
    setWorkbenchPeriod(adv.period);
    setWorkbenchTarget(adv.target);
    setIsEditingWorkbench(false);
    setShowWorkbenchModal(true);
    useUserActionStore.getState().recordAction({
      type: "click",
      target: `首页-选择行动建议: ${adv.name}`,
      metadata: { adviceName: adv.name, gain: adv.gain }
    });
  };

  const handleApplyWorkbenchScheme = () => {
    const newTask: TaskItem = {
      id: `task-custom-${Date.now()}`,
      name: `上线「${workbenchActivityName}」套餐`,
      benefit: `定制价 ¥${workbenchPrice} ｜ 收益预估 ${selectedAdvice.gain}`,
      status: "todo"
    };
    setTasks(prev => [newTask, ...prev]);
    setShowWorkbenchModal(false);
    alert(`🎉 恭喜！智能活动方案“${workbenchActivityName}”已获店主批准，优惠即时向团购及小程序端同步！`);
  };

  return (
    <div className="flex-1 flex flex-col gap-4 overflow-y-auto px-4 pb-20 pt-4 bg-[#F7F7F7] relative select-none">
      <div className="flex justify-between items-start shrink-0">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold tracking-tight text-[#1A1A1A] mt-1 font-sans leading-none">
            Hi，娜娜美甲
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[12px] text-[#666666] font-sans flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-brand-orange" />
              更新时间：2026年6月5日 (自动分析完成)
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            id="manual-refresh-dashboard-btn"
            onClick={onRefresh}
            className="w-10 h-10 rounded-full bg-white border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] flex items-center justify-center text-[#666666] hover:text-[#FF6A00] active:scale-90 transition-all shrink-0 focus:outline-none cursor-pointer"
            title="手动刷新经营报表"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* ========================================================== */}
      {/* 模块1: AI经营日报 */}
      {/* ========================================================== */}
      <div className="bg-gradient-to-br from-[#FF6A00] to-[#FF8A00] rounded-[24px] p-4.5 text-white shadow-[0_8px_24px_rgba(255,106,0,0.2)] hover:shadow-[0_12px_32px_rgba(255,106,0,0.3)] transition-all duration-300 relative overflow-hidden shrink-0 font-sans">
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
        
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4.5 h-4.5 text-white fill-white/20 animate-pulse" />
            <h3 className="text-[14px] font-bold font-sans tracking-tight text-white">AI 运营日报</h3>
          </div>
          <span className="text-[10px] text-white font-sans bg-black/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full font-bold tracking-tight">
            昨日主推：婚纱猫眼系列
          </span>
        </div>

        {/* 昨日经营核心指标 1行 极简网格 */}
        <div className="grid grid-cols-3 gap-2.5 mb-3.5 shrink-0 text-xs">
          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-[16px] p-2.5 text-center flex flex-col justify-center">
            <span className="text-[11px] text-white/80 font-medium font-sans">昨日营业额</span>
            <span className="text-[13px] font-bold font-mono mt-0.5 text-white flex items-center justify-center gap-0.5">
              ¥4,850 <span className="text-[10px] text-[#22E29B] font-bold font-sans">+15.8%</span>
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-[16px] p-2.5 text-center flex flex-col justify-center">
            <span className="text-[11px] text-white/80 font-medium font-sans">经营评分</span>
            <span className="text-[13px] font-bold font-mono mt-0.5 text-white">96分</span>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-[16px] p-2.5 text-center flex flex-col justify-center">
            <span className="text-[11px] text-white/80 font-medium font-sans">主要增长源</span>
            <span className="text-[13px] font-bold truncate mt-0.5 text-white" title="婚纱猫眼">
              婚纱猫眼
            </span>
          </div>
        </div>

        {/* AI 极简提炼 */}
        <div className="flex items-center justify-between gap-2.5 bg-black/10 rounded-[16px] p-2 text-white border border-white/5">
          <p className="text-xs leading-normal text-white/95 flex-1 line-clamp-1 font-medium font-sans pl-1">
            💡 昨日到店转化极强，但周六拥堵指数高达...
          </p>
          <button
            id="show-full-report-btn"
            onClick={() => setShowFullSummaryReport(true)}
            className="px-3.5 py-1.5 bg-white text-[#FF6A00] hover:bg-neutral-50 transition-colors rounded-full font-bold text-xs shadow-sm active:scale-95 shrink-0 cursor-pointer border-0"
          >
            完整报告
          </button>
        </div>
      </div>

        {/* ========================================================== */}
        {/* 模块2: 关键经营指标 - DE-HEADER MINIMALIST BENTO GRID VALUE VIEW */}
        {/* ========================================================== */}
        <div className="grid grid-cols-2 gap-3 shrink-0">
          
          {/* Card 1: 昨天预约量 */}
          <div 
            onClick={() => {
              useUserActionStore.getState().recordAction({
                type: "click",
                target: "首页-指标:昨日预约量",
                metadata: { value: "32单", success: "+18.5%" }
              });
              alert("📊 昨日到店量 32单（到店率 89.7%），增长势头完美！");
            }}
            className="bg-white rounded-[16px] p-3.5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:scale-[1.01] cursor-pointer transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-[12px] text-[#666666] font-sans font-bold block">📅 昨日预约量</span>
              <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[20px] font-bold text-[#1A1A1A]">32单</span>
                <span className="text-[12px] text-[#10B981] font-bold font-sans">↑ 18.5%</span>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#EEEEEE] flex justify-between text-[12px] text-[#666666] font-medium">
              <span>到店率: 89.7%</span>
              <span className="text-[#10B981] font-medium">待服务: 8单</span>
            </div>
          </div>

          {/* Card 2: 转化 */}
          <div 
            onClick={() => {
              useUserActionStore.getState().recordAction({
                type: "click",
                target: "首页-指标:AR试戴点击量",
                metadata: { value: "2,470次", tryon: "35%" }
              });
              alert("🎯 试戴体验非常火热！AR 点击计 2,470 次（提升35%）。");
            }}
            className="bg-white rounded-[16px] p-3.5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:scale-[1.01] cursor-pointer transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-[12px] text-[#666666] font-medium block">🎯 AR 试戴点击量</span>
              <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[20px] font-bold text-[#1A1A1A]">2,470次</span>
                <span className="text-[12px] text-[#10B981] font-bold">↑ 35%</span>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#EEEEEE] flex justify-between text-[12px] text-[#666666]">
              <span>今日预约量: 382张</span>
              <span className="text-[#10B981]">↑ 18%</span>
            </div>
          </div>

          {/* Card 3: 用户 */}
          <div 
            onClick={() => {
              useUserActionStore.getState().recordAction({
                type: "click",
                target: "首页-指标:美团新客带来数",
                metadata: { value: "14人", loyaltyGroup: "28人" }
              });
              alert("👥 美团新客 14人，老客及召回复购共 28人，会员召回率很高！");
            }}
            className="bg-white rounded-[16px] p-3.5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:scale-[1.01] cursor-pointer transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-[12px] text-[#666666] font-medium block">👥 美团新客带来数</span>
              <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[20px] font-bold text-[#1A1A1A]">14人</span>
                <span className="text-[12px] text-[#10B981] font-bold">↑ 22%</span>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#EEEEEE] flex justify-between text-[12px] text-[#666666]">
              <span>老客及召回复购: 28人</span>
              <span className="text-[#10B981]">↑ 15%</span>
            </div>
          </div>

          {/* Card 4: 质量 */}
          <div 
            onClick={() => {
              useUserActionStore.getState().recordAction({
                type: "click",
                target: "首页-指标:交易退单与纠纷率",
                metadata: { value: "1.2%", qualityLevel: "excellence" }
              });
              alert("🛡️ 纠纷率 1.2%（下降0.5%），美团大众点评差评率 0.8%，口碑卓越！");
            }}
            className="bg-white rounded-[16px] p-3.5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:scale-[1.01] cursor-pointer transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-[12px] text-[#666666] font-medium block">🛡️ 交易退单与纠纷率</span>
              <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[20px] font-bold text-brand-orange">1.2%</span>
                 <span className="text-[12px] text-[#10B981] font-bold">↓ 0.5%</span>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#EEEEEE] flex justify-between text-[12px] text-[#666666]">
              <span>点评中差评率: 0.8%</span>
              <span className="text-brand-success">↓ 0.2%</span>
            </div>
          </div>

        </div>

        {/* ========================================================== */}
        {/* SUB-PAGES CLICKABLE HUB (诊断分析, 机会发现, 风险预警, 趋势预测) */}
        {/* ========================================================== */}
        <div className="grid grid-cols-4 gap-2 shrink-0">
          
          {/* Card 1: 诊断分析 */}
          <button
            onClick={() => {
              setActiveModalSubpage("diagnose");
              useUserActionStore.getState().recordAction({
                type: "view",
                target: "首页-诊断分析",
                metadata: { subpage: "diagnose" }
              });
            }}
            className="bg-white hover:bg-[#FAF9F6] border border-[#EEEEEE] rounded-[16px] p-2.5 text-center transition-all active:scale-95 shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col items-center justify-center gap-1.5 focus:outline-none cursor-pointer"
          >
            <div className="p-2 bg-red-50 rounded-xl text-red-500">
              <TrendingDown className="w-4.5 h-4.5" />
            </div>
            <span className="text-[12px] font-bold text-[#1A1A1A] tracking-tight">诊断分析</span>
          </button>

          {/* Card 2: 机会发现 */}
          <button
            onClick={() => {
              setActiveModalSubpage("opportunity");
              useUserActionStore.getState().recordAction({
                type: "view",
                target: "首页-机会发现",
                metadata: { subpage: "opportunity" }
              });
            }}
            className="bg-white hover:bg-[#FAF9F6] border border-[#EEEEEE] rounded-[16px] p-2.5 text-center transition-all active:scale-95 shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col items-center justify-center gap-1.5 focus:outline-none cursor-pointer"
          >
            <div className="p-2 bg-amber-50 rounded-xl text-brand-orange">
              <Sparkles className="w-4.5 h-4.5 fill-amber-300" />
            </div>
            <span className="text-[12px] font-bold text-[#1A1A1A] tracking-tight">机会发现</span>
          </button>

          {/* Card 3: 风险预警 */}
          <button
            onClick={() => {
              setActiveModalSubpage("risk");
              useUserActionStore.getState().recordAction({
                type: "view",
                target: "首页-风险预警",
                metadata: { subpage: "risk" }
              });
            }}
            className="bg-white hover:bg-[#FAF9F6] border border-[#EEEEEE] rounded-[16px] p-2.5 text-center transition-all active:scale-95 shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col items-center justify-center gap-1.5 focus:outline-none cursor-pointer"
          >
            <div className="p-2 bg-rose-50 rounded-xl text-[#F43F5E]">
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
            <span className="text-[12px] font-bold text-[#1A1A1A] tracking-tight">风险预警</span>
          </button>

          {/* Card 4: 趋势预测 */}
          <button
            onClick={() => {
              setActiveModalSubpage("trend");
              useUserActionStore.getState().recordAction({
                type: "view",
                target: "首页-趋势预测",
                metadata: { subpage: "trend" }
              });
            }}
            className="bg-white hover:bg-[#FAF9F6] border border-[#EEEEEE] rounded-[16px] p-2.5 text-center transition-all active:scale-95 shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col items-center justify-center gap-1.5 focus:outline-none cursor-pointer"
          >
            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-500">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
            <span className="text-[12px] font-bold text-[#1A1A1A] tracking-tight">趋势预测</span>
          </button>
        </div>

        {/* ========================================================== */}
        {/* 模块6: 行动建议 - ON PAGE IN FLOW */}
        {/* ========================================================== */}
        <div className="flex flex-col gap-3 shrink-0">
          <div className="flex items-center justify-between px-1">
            <span className="text-[#1A1A1A] text-[20px] font-semibold flex items-center gap-1 font-sans">
              🎯 行动建议
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {actionAdvices.map((adv) => (
              <div
                key={adv.id}
                className="bg-white rounded-[16px] border border-[#EEEEEE] p-4 shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] flex flex-col justify-between gap-3 hover:border-brand-orange/20 transition-all duration-200"
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col gap-1 flex-1">
                    <span className="text-[14px] font-bold text-[#1A1A1A] flex items-center gap-1.5 tracking-tight">
                      <Sparkles className="w-3.5 h-3.5 text-brand-orange inline-block shrink-0 fill-amber-300 animate-pulse" />
                      {adv.name}
                    </span>
                    <p className="text-[12px] text-[#666666] leading-relaxed font-sans">
                      <span className="text-brand-orange font-bold">建议背景:</span> {adv.reason}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <AIBadge />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1 bg-neutral-50/75 p-2 rounded-[12px] text-center">
                  <div>
                    <span className="text-[11px] text-[#999999] block font-sans">预计周增益</span>
                    <span className="text-[12px] font-bold text-brand-orange block mt-0.5">{adv.gain}</span>
                  </div>
                  <div className="border-l border-neutral-200/50">
                    <span className="text-[11px] text-[#999999] block font-sans">执行风险</span>
                    <span className="text-[12px] font-bold text-green-600 block mt-0.5">{adv.risk}</span>
                  </div>
                  <div className="border-l border-neutral-200/50">
                    <span className="text-[11px] text-[#999999] block font-sans">转换效果</span>
                    <span className="text-[12px] font-bold text-indigo-600 block mt-0.5">+18% 提升</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[12px] pt-1">
                  <span className="text-[#999999] text-[12px] truncate max-w-[180px]">
                    大盘依据: <span className="text-[#666666] font-mono bg-neutral-50 px-1 py-0.5 rounded">{adv.basis.substring(0, 15)}...</span>
                  </span>
                  
                  <button
                    onClick={() => handleSelectAdviceForWorkbench(adv)}
                    className="h-[34px] px-4 bg-[#FF6A00] hover:bg-[#FF8533] active:bg-[#E65F00] text-white text-[12px] font-bold rounded-[12px] transition-all shadow-[0_4px_16px_rgba(255,106,0,0.2)] active:scale-95 cursor-pointer"
                  >
                    查看方案
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>



        {/* BOTTOM DISCLAIMER */}
        <p className="text-[10px] text-text-placeholder text-center font-sans tracking-wide py-3 leading-relaxed max-w-[90%] mx-auto shrink-0">
          * NailMind 平台智能主理人建议算法持续运转，AI 日报在每日 08:00 准时重构分发。
        </p>

      {/* ========================================================== */}
      {/* 📊 INTERACTIVE MODAL 1: 完整经营报告 */}
      {/* ========================================================== */}
      {showFullSummaryReport && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 min-h-0 page-enter">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full max-h-[80vh] overflow-y-auto shadow-md border border-border-light flex flex-col gap-4 relative animate-in zoom-in-95 duration-150 animate-duration-150">
            <div className="flex justify-between items-center border-b border-border-light pb-2 shrink-0">
              <div className="flex items-center gap-1 text-brand-orange">
                <Sparkles className="w-4 h-4 fill-amber-300" />
                <span className="font-bold text-xs text-text-primary">「NailMind」高维全景核算</span>
              </div>
              <button
                onClick={() => setShowFullSummaryReport(false)}
                className="w-6.5 h-6.5 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5 text-text-placeholder" />
              </button>
            </div>

            <div className="font-sans text-xs flex flex-col gap-3.5 leading-relaxed">
              <div className="bg-[#FAF9F6] p-3 rounded-xl border border-yellow-200">
                <h5 className="font-bold text-text-primary mb-1">🔍 婚礼甲套餐业绩飞跃主因</h5>
                <p className="text-text-secondary text-[11px]">
                  大众点评本地备婚搜索流在过去10天内高居本地美容圈前三。由于我们在前台AR美甲试戴主页对“多巴胺水钻法式”进行了5颗星推荐，引引流转化环比上涨32%。
                </p>
              </div>

              <div className="bg-[#FAF9F6] p-3 rounded-xl border border-yellow-200">
                <h5 className="font-bold text-text-primary mb-1">🔍 接访效率瓶颈与周末摩擦</h5>
                <p className="text-text-secondary text-[11px]">
                  上周六、周日复杂手工款式实操共发生5宗超时投诉，因美甲彩绘细节需消耗1.5小时以上。建议执行“时段削峰填谷智能班表”方案，避免娜娜技师单枪突刺。
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowFullSummaryReport(false)}
              className="w-full py-2 rounded-xl bg-text-primary hover:bg-brand-orange transition-colors text-xs font-bold text-white text-center"
            >
              我知道了，开始落地行动
            </button>
          </div>
        </div>
      )}



      {/* ========================================================== */}
      {/* 📊 SUB-PAGES MODAL SWITCHER - 诊断分析, 机会发现, 风险预警, 趋势预测 */}
      {/* ========================================================== */}
      {activeModalSubpage !== null && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 min-h-0 page-enter">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full max-h-[85vh] overflow-y-auto shadow-lg border border-border-light flex flex-col gap-4 relative animate-in zoom-in-95 duration-150 animate-duration-150">
            
            {/* Header */}
            <div className="flex justify-between items-center border-b border-border-light pb-2 shrink-0">
              <div className="flex items-center gap-1.5 text-brand-orange font-bold text-sm">
                {activeModalSubpage === "diagnose" && <TrendingDown className="w-4 h-4 text-red-500" />}
                {activeModalSubpage === "opportunity" && <Sparkles className="w-4 h-4 fill-amber-300" />}
                {activeModalSubpage === "risk" && <AlertTriangle className="w-4 h-4 text-red-500" />}
                {activeModalSubpage === "trend" && <TrendingUp className="w-4 h-4 text-indigo-500" />}
                <span className="text-text-primary font-sans font-bold">
                  {activeModalSubpage === "diagnose" && "诊断分析"}
                  {activeModalSubpage === "opportunity" && "机会发现"}
                  {activeModalSubpage === "risk" && "风险预警"}
                  {activeModalSubpage === "trend" && "趋势预测"}
                </span>
              </div>
              <button
                onClick={() => setActiveModalSubpage(null)}
                className="w-7 h-7 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-all flex items-center justify-center"
              >
                <X className="w-4 h-4 text-text-placeholder" />
              </button>
            </div>

            {/* Inner Content */}
            <div className="flex-1 flex flex-col gap-3 min-h-0">
              
              {/* SUBVIEW 1: DIAGNOSE (诊断分析) */}
              {activeModalSubpage === "diagnose" && (
                <div className="flex flex-col gap-3.5">
                  <p className="text-[11px] text-text-secondary leading-normal">
                    深度追踪到店预约客流量趋势底座及错峰整改：
                  </p>
                  {diagnosticsData.map((diag) => (
                    <div key={diag.id} className="bg-neutral-50 rounded-xl border border-border-light p-3 flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                          <span className="w-1.5 h-4.5 bg-brand-orange rounded-full" />
                          {diag.problem}
                        </span>
                        <span className="text-[8.5px] bg-red-100 text-red-700 px-1.5 py-0.3 rounded font-bold shrink-0">
                          影响预约 • 重度
                        </span>
                      </div>
                      <div className="text-[11px] bg-white p-2.5 rounded-lg border border-dashed border-border-light text-text-secondary font-sans leading-relaxed">
                        <span className="font-bold text-text-primary block mb-0.5">💡 智能根因分析:</span>
                        {diag.aiAnalysis}
                      </div>
                      <div className="flex justify-between items-center text-[10.5px] mt-1">
                        <span className="text-text-placeholder">
                          对策: <span className="text-text-primary font-medium">{diag.advice.substring(0, 15)}...</span>
                        </span>
                        <button
                          onClick={() => setSelectedDiagnose(diag)}
                          className="text-[10px] font-bold text-brand-orange hover:underline bg-white px-2 py-1 border border-brand-yellow/30 rounded-lg"
                        >
                          深度剖析
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SUBVIEW 2: OPPORTUNITY (机会发现) */}
              {activeModalSubpage === "opportunity" && (
                <div className="flex flex-col gap-3.5">
                  <p className="text-[11px] text-text-secondary leading-normal">
                    AI 算法多源挖掘同城高潜美睫/美甲大流爆发增长潜力：
                  </p>
                  <div className="flex flex-col gap-3">
                    {opportunitiesData.map((opp, idx) => (
                      <div key={opp.id} className="bg-white rounded-2xl p-3.5 border border-border-light shadow-2xs flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] px-1.5 py-0.3 rounded bg-amber-50 text-brand-orange font-bold">
                            同城高热度推荐
                          </span>
                          <span className="text-[10px] font-bold text-[#E2B93B]">
                            {"★".repeat(opp.rating)}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-text-primary leading-tight">
                          {opp.opportunity}
                        </span>
                        <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-brand-yellow/15 text-[10.5px]">
                          <div className="flex justify-between text-text-placeholder text-[9.5px]">
                            <span>预估周收益提升:</span>
                            <span className="text-brand-orange font-bold">{opp.expectedGain}</span>
                          </div>
                          <p className="text-text-secondary font-sans mt-1 leading-normal text-[10px]">
                            {opp.aiAdvice}
                          </p>
                        </div>
                        <div className="flex justify-end mt-1">
                          <button
                            onClick={() => {
                              setActiveModalSubpage(null); 
                              handleSelectAdviceForWorkbench(actionAdvices[idx] || actionAdvices[0]);
                            }}
                            className="text-[10px] bg-text-primary font-bold text-white px-3 py-1.2 rounded-lg"
                          >
                            生成促销活动方案
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBVIEW 3: RISK (风险预警) */}
              {activeModalSubpage === "risk" && (
                <div className="flex flex-col gap-3">
                  <p className="text-[11px] text-text-secondary leading-normal">
                    AI 商家运行防坑避险雷达：多重舆情与负荷预警
                  </p>
                  {risksData.map((risk) => (
                    <div key={risk.id} className={`rounded-xl p-3 border ${risk.background} flex flex-col gap-1.5`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[11.5px] font-bold text-text-primary flex items-center gap-1">
                          <AlertTriangle className={`w-3.5 h-3.5 ${risk.iconColor}`} />
                          {risk.title}
                        </span>
                        <span className="text-[8.5px] bg-red-100 text-red-700 px-1.5 py-0.3 rounded font-bold shrink-0">
                          高危待决
                        </span>
                      </div>
                      <p className="text-[10.5px] text-text-secondary leading-relaxed">
                        <strong>症状根因:</strong> {risk.reason}
                      </p>
                      <div className="flex justify-between items-center mt-1.5 pt-1.5 border-t border-dashed border-red-200">
                        <span className="text-[9.5px] text-text-placeholder truncate max-w-[140px]">
                          危害: {risk.consequences}
                        </span>
                        <button
                          onClick={() => setSelectedRiskAlert(risk)}
                          className="text-[9.5px] font-bold text-brand-orange bg-white px-2 py-0.8 rounded-md border border-brand-yellow/30 shadow-3xs"
                        >
                          立即自愈方案
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SUBVIEW 4: TREND (趋势预测) */}
              {activeModalSubpage === "trend" && (
                <div className="flex flex-col gap-3">
                  <p className="text-[11px] text-text-secondary leading-normal">
                    未来 72 小时综合营业收入AI建模预报：
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-[#FAF9F6] p-2.5 rounded-xl border border-border-light text-center">
                      <span className="text-[8.5px] text-text-placeholder block">今日营收预测</span>
                      <span className="text-base font-mono font-bold text-brand-orange block mt-0.5">¥3,600</span>
                    </div>
                    <div className="bg-[#FAF9F6] p-2.5 rounded-xl border border-border-light text-center">
                      <span className="text-[8.5px] text-text-placeholder block">本周总营收预测</span>
                      <span className="text-base font-mono font-bold text-text-primary block mt-0.5">¥24,000</span>
                    </div>
                  </div>

                  {/* SVG Chart */}
                  <div className="h-40 w-full bg-neutral-50 rounded-xl border border-border-light p-2 flex flex-col justify-between relative mt-1 select-none">
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-2 text-[8.5px] font-bold text-text-placeholder scale-90">
                      <div className="flex items-center gap-0.5">
                        <span className="w-2 h-1 bg-brand-orange rounded" />
                        <span>实际营业</span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <span className="w-2 h-1 bg-brand-yellow rounded" />
                        <span>预测营业</span>
                      </div>
                    </div>

                    <div className="absolute inset-x-2 top-6 bottom-6 flex flex-col justify-between pointer-events-none opacity-30">
                      <div className="border-t border-dashed border-neutral-300 w-full" />
                      <div className="border-t border-dashed border-neutral-300 w-full" />
                    </div>

                    <div className="flex-1 flex justify-between items-end px-1 pt-6 pb-1">
                      {forecastTrend.map((t, idx) => {
                        const actualVal = t.actual;
                        const predictedVal = t.predicted;
                        const baseMax = 4500;
                        const actualHeight = actualVal ? `${(actualVal / baseMax) * 100}%` : "0%";
                        const predHeight = `${(predictedVal / baseMax) * 100}%`;

                        return (
                          <div
                            key={idx}
                            className="flex flex-col items-center flex-1 h-full justify-end cursor-pointer group px-0.5"
                            onClick={() => alert(`【时节解析 • ${t.day}】预期变动: ${t.rate}\n气象因素: ${t.note}`)}
                          >
                            <div className="w-full flex items-end justify-center gap-0.5 h-full relative">
                              {actualVal && (
                                <div style={{ height: actualHeight }} className="w-1.5 rounded-t-xs bg-brand-orange" />
                              )}
                              <div style={{ height: predHeight }} className="w-1.5 rounded-t-xs bg-brand-yellow/70" />
                            </div>
                            <span className="text-[8px] text-text-placeholder font-medium mt-1">
                              {t.day.substring(0, 2)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-[#FAF9F6] p-3 rounded-xl border border-border-light text-[10.5px] text-text-secondary leading-relaxed gap-2 flex flex-col">
                    <div>📌 <strong>精品法式款爆发趋势 (87%):</strong> 大盘备婚搜索连轴飙，周末点击转化率持续占优。</div>
                    <div className="border-t border-neutral-100 pt-1.5">📌 <strong>高流失老客预警 (12人):</strong> 45天周期未卸甲回归老客流，建议立刻定向发放折扣。</div>
                  </div>
                </div>
              )}

            </div>


          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 📊 INTERACTIVE POPUP MODAL: AI 决策方案工作台 */}
      {/* ========================================================== */}
      {showWorkbenchModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 min-h-0 page-enter">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full max-h-[90vh] overflow-y-auto shadow-xl border border-amber-400 flex flex-col gap-4 relative animate-in zoom-in-95 duration-150 animate-duration-150">
            
            {/* Top gold shine glow */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-brand-yellow/15 rounded-full blur-2xl pointer-events-none" />

            {/* Header */}
            <div className="flex justify-between items-center pb-2 border-b border-border-light shrink-0">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-brand-orange fill-brand-yellow" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-text-primary leading-none">
                    AI决策方案工作台
                  </h4>
                  <span className="text-[8px] text-text-placeholder mt-0.5 block">
                    店主自主核验发前台
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowWorkbenchModal(false)}
                className="w-6.5 h-6.5 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center animate-fade-in"
              >
                <X className="w-3.5 h-3.5 text-text-placeholder" />
              </button>
            </div>

            {/* Form list fields */}
            <div className="flex flex-col gap-3 font-sans text-xs">
              <p className="text-[11px] text-text-secondary leading-relaxed">
                当前载入待审核策略：<strong className="text-brand-orange">{selectedAdvice.name}</strong>。确认后方案将自动分发，并标记为已执行：
              </p>

              {/* Title */}
              <div>
                <label className="text-[10px] font-bold text-text-placeholder block mb-1">活动套餐名称</label>
                {isEditingWorkbench ? (
                  <input
                    type="text"
                    value={workbenchActivityName}
                    onChange={(e) => setWorkbenchActivityName(e.target.value)}
                    className="w-full border border-brand-yellow rounded-xl px-2.5 py-1.5 text-xs text-text-primary bg-amber-50/15 focus:outline-none"
                  />
                ) : (
                  <div className="bg-neutral-50 p-2 rounded-xl border border-border-light text-xs font-semibold text-text-primary">
                    {workbenchActivityName}
                  </div>
                )}
              </div>

              {/* Price & Period row */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-text-placeholder block mb-1">执行定价 (¥)</label>
                  {isEditingWorkbench ? (
                    <input
                      type="text"
                      value={workbenchPrice}
                      onChange={(e) => setWorkbenchPrice(e.target.value)}
                      className="w-full border border-brand-yellow rounded-xl px-2 py-1.5 text-xs text-text-primary font-mono bg-amber-50/15 focus:outline-none"
                    />
                  ) : (
                    <div className="bg-neutral-50 p-2 rounded-xl border border-border-light text-xs font-bold text-brand-orange">
                      ¥ {workbenchPrice}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-bold text-text-placeholder block mb-1">大促周期</label>
                  {isEditingWorkbench ? (
                    <input
                      type="text"
                      value={workbenchPeriod}
                      onChange={(e) => setWorkbenchPeriod(e.target.value)}
                      className="w-full border border-brand-yellow rounded-xl px-2 py-1.5 text-xs text-text-primary bg-amber-50/15 focus:outline-none"
                    />
                  ) : (
                    <div className="bg-neutral-50 p-2 rounded-xl border border-border-light text-xs text-text-secondary truncate">
                      {workbenchPeriod}
                    </div>
                  )}
                </div>
              </div>

              {/* Customer segments */}
              <div>
                <label className="text-[10px] font-bold text-text-placeholder block mb-1">推送精准客群</label>
                {isEditingWorkbench ? (
                  <input
                    type="text"
                    value={workbenchTarget}
                    onChange={(e) => setWorkbenchTarget(e.target.value)}
                    className="w-full border border-brand-yellow rounded-xl px-2.5 py-1.5 text-xs text-text-primary bg-amber-50/15 focus:outline-none"
                  />
                ) : (
                  <div className="bg-neutral-50 p-2 rounded-xl border border-border-light text-xs text-text-secondary">
                    {workbenchTarget}
                  </div>
                )}
              </div>

              {/* Basis */}
              <div className="bg-[#FAF9F6] p-2.5 rounded-xl border border-dashed border-amber-200 text-[10px] text-text-secondary leading-normal">
                <span className="font-bold text-brand-orange block mb-0.5">📊 决策依据支撑 :</span>
                {selectedAdvice.basis}
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-100 shrink-0">
              <button
                onClick={() => setIsEditingWorkbench(!isEditingWorkbench)}
                className={`py-2 px-1 rounded-xl font-bold text-xs border ${
                  isEditingWorkbench
                    ? "bg-brand-orange text-white border-brand-orange"
                    : "bg-white hover:bg-neutral-50 text-text-secondary border-border-light"
                }`}
              >
                {isEditingWorkbench ? "Save 保存" : "📝 修改配置"}
              </button>

              <button
                onClick={handleApplyWorkbenchScheme}
                className="py-2 px-1 rounded-xl font-bold text-xs bg-gradient-to-r from-brand-yellow to-brand-orange text-white shadow-sm hover:opacity-95 text-center"
              >
                🚀 采纳并发布
              </button>
            </div>
            
            <button
              onClick={() => {
                setShowWorkbenchModal(false);
                alert("方案已放入草稿箱，您可以随时再度通过点击进行参数配置。");
              }}
              className="w-full py-1.5 text-[10.5px] text-center text-text-placeholder hover:text-text-secondary shrink-0 font-medium"
            >
              暂不采纳，放弃发布
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 📊 INTERACTIVE MODAL 2: AI诊断详情 (Problem popup details) */}
      {/* ========================================================== */}
      {selectedDiagnose && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 min-h-0 page-enter animate-fade-in">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-md border border-border-light flex flex-col gap-4 relative animate-in zoom-in-95 duration-150 animate-duration-150">
            <div className="flex justify-between items-center border-b border-border-light pb-2 shrink-0">
              <span className="font-bold text-xs text-text-primary">🧠 诊断多源追溯详情</span>
              <button
                onClick={() => setSelectedDiagnose(null)}
                className="w-6.5 h-6.5 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5 text-text-placeholder" />
              </button>
            </div>

            <div className="font-sans text-xs flex flex-col gap-3 leading-relaxed text-text-secondary">
              <div>
                <span className="text-[10px] text-brand-orange font-bold uppercase">异常现象指标 :</span>
                <span className="text-xs font-bold text-text-primary block mt-0.5">{selectedDiagnose.problem}</span>
              </div>

              <div className="p-3 bg-neutral-50 rounded-xl border border-border-light text-[11px] leading-relaxed">
                <span className="font-bold text-text-primary block mb-1">📊 竞品及市场透视:</span>
                {selectedDiagnose.aiAnalysis}
              </div>

              <div>
                <span className="text-[10px] font-bold text-[#10B981] uppercase block">预计行动效能 :</span>
                <span className="text-xs font-semibold text-[#10B981] mt-0.5 block">{selectedDiagnose.impact}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedDiagnose(null);
                const adviceToMatch = actionAdvices.find(a => a.name.includes("法式美美甲") || a.id === "adv-1") || actionAdvices[0];
                handleSelectAdviceForWorkbench(adviceToMatch);
              }}
              className="w-full py-2.5 rounded-xl bg-text-primary hover:bg-brand-orange transition-colors text-xs font-bold text-white text-center"
            >
              采纳并装载整改方案
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 📊 INTERACTIVE MODAL 3: 避险解决方案弹窗 (Risk popup details) */}
      {/* ========================================================== */}
      {selectedRiskAlert && (
        <div className="fixed inset-0 z-50 bg-[#121212]/50 backdrop-blur-xs flex items-center justify-center p-4 min-h-0 page-enter animate-fade-in">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-md border border-border-light flex flex-col gap-4 relative animate-in zoom-in-95 duration-150 animate-duration-150">
            <div className="flex justify-between items-center border-b border-border-light pb-2 shrink-0">
              <div className="flex items-center gap-1 text-brand-error">
                <AlertTriangle className="w-4.5 h-4.5" />
                <span className="font-bold text-xs text-text-primary">核心业务避险自愈对策</span>
              </div>
              <button
                onClick={() => setSelectedRiskAlert(null)}
                className="w-6.5 h-6.5 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5 text-text-placeholder" />
              </button>
            </div>

            <div className="font-sans text-xs flex flex-col gap-3 leading-relaxed text-text-secondary">
              <div>
                <span className="text-[10px] text-brand-error font-bold uppercase">风险事件 :</span>
                <span className="text-xs font-bold text-text-primary block mt-0.5">{selectedRiskAlert.title}</span>
              </div>

              <div className="bg-[#FAF9F6] p-3 rounded-lg border border-yellow-200 font-sans text-xs text-text-secondary leading-relaxed">
                <span className="font-bold text-text-primary block mb-1">🎯 建议紧急落地自愈指令 :</span>
                {selectedRiskAlert.id === "risk-1"
                  ? "在大众点评前台自动配置「手部肤色智能比照卡」，并在下单通知中增加高倍美白晶莹搭配指南，削减线下肤色冲突心理落差。"
                  : selectedRiskAlert.id === "risk-2"
                  ? "开启【娜娜技师今日排程避让保护】，向周六下午高负荷备灾顾客发放「改约平日档返还15元卸甲券」温馨提醒，强制舒缓负荷。"
                  : "一键触发「老客晶莹猫眼唤新关怀」短信召回信（已装载至AI工作台）。"}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setSelectedRiskAlert(null)}
                className="flex-1 py-2 rounded-xl border border-border-light text-xs font-bold text-text-secondary"
              >
                暂缓
              </button>
              <button
                onClick={() => {
                  alert(`🎉 避险指令已通过美团商户通后台成功执行部署！`);
                  setSelectedRiskAlert(null);
                  
                  // Put it into today tasks as completed as human-in-the-loop outcome
                  const updatedTasks = [...tasks];
                  updatedTasks.unshift({
                    id: `risk-mitigation-${Date.now()}`,
                    name: `整改自愈：[已对 ${selectedRiskAlert.title} 进行风险防堵部署]`,
                    benefit: "确保商客点评高星稳固",
                    status: "done"
                  });
                  setTasks(updatedTasks);
                }}
                className="flex-1 py-2 rounded-xl bg-text-primary hover:bg-brand-orange text-xs font-bold text-white font-sans text-center"
              >
                安全治愈
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🖼️ Poster save simulation */}
      {showShareModal && shareMetric && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-6 page-enter">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-md flex flex-col gap-4 border border-border-light relative animate-in zoom-in-95 duration-150 animate-duration-150">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-xs text-text-primary">生成商户荣誉海报</span>
              <button onClick={() => setShowShareModal(false)} className="w-5 h-5 rounded-full bg-neutral-100 flex items-center justify-center">
                <X className="w-3.5 h-3.5 text-text-placeholder" />
              </button>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-orange-100/50 rounded-2xl p-5 text-center flex flex-col items-center justify-center gap-3 border border-brand-yellow/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-brand-yellow/20 rounded-full blur-xl pointer-events-none" />
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                <Share2 className="w-5 h-5 text-brand-orange" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-text-secondary tracking-wider font-semibold uppercase">MEITUAN NAIL MIND</span>
                <span className="text-2xl font-bold text-text-primary font-mono mt-1">{shareMetric.value}</span>
                <span className="text-[10px] text-brand-orange font-medium mt-1">✨ 今日名列前 5% 优秀商户</span>
              </div>
            </div>

            <button
              onClick={() => {
                alert("🎉 荣誉海报已成功保存到您的手机相册！");
                setShowShareModal(false);
              }}
              className="w-full py-2 bg-text-primary hover:bg-brand-orange font-bold text-xs text-white rounded-xl"
            >
              保存荣誉海报
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
