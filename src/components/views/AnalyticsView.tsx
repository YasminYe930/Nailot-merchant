/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, Award, Users, AlertTriangle, Calendar, Info, 
  CornerDownRight, ArrowUpRight, ArrowDownRight, ArrowRight, 
  ShieldAlert, Sparkles, HelpCircle, Copy, MessageSquare, 
  Target, ChevronRight, Check, Download, RefreshCw, 
  Layers, Smile, DollarSign, CalendarDays, BarChart2 
} from "lucide-react";
import { StyleItem } from "../../types";
import { AIBadge } from "../AIElements";
import { 
  ResponsiveContainer, AreaChart, Area, LineChart, Line, 
  BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, 
  PolarRadiusAxis, Radar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ReferenceArea, ReferenceLine 
} from "recharts";
import { 
  generate30DaysData, generateCrossAnalysis, rollOverAttributions, 
  churnAttributions, conversionAttributions, pathFunnelNodes, 
  lifeCycleStyles, styleLifeCycleList, techniciansPerformanceList, 
  techStyleMatches, techWorkloadTrend, competitorComparisonData, 
  priceDistributionComparison, areaGrowthTrends, DayMetric 
} from "../../mockData";

interface AnalyticsViewProps {
  styles: StyleItem[];
  loading: boolean;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ styles, loading: parentLoading }) => {
  // Global Interactive Filters
  const [timeTab, setTimeTab] = useState<string>("今日");
  const [storeFilter, setStoreFilter] = useState<string>("旗舰店");
  const [compareMode, setCompareMode] = useState<"环比" | "同比">("环比");
  
  // Skeleton & refresh states
  const [skeletonLoading, setSkeletonLoading] = useState<boolean>(true);
  const [exportSheetOpen, setExportSheetOpen] = useState<boolean>(false);

  // Module 1: Indicators states
  const [thirtyDaysData, setThirtyDaysData] = useState<DayMetric[]>([]);
  const [focusedIndicator, setFocusedIndicator] = useState<"trials" | "orders" | "checkin">("orders");

  // Module 2: Cross analysis states
  const [crossRow, setCrossRow] = useState<string>("款式风格");
  const [crossCol, setCrossCol] = useState<string>("星期");
  const [crossMetric, setCrossMetric] = useState<string>("转化率（%）");

  // Module 3: Attribution state
  const [attributionTab, setAttributionTab] = useState<"rollover" | "churn" | "conversion">("rollover");

  // Module 5: Lifecycle curves curves
  const [lifecycleCurveType, setLifecycleCurveType] = useState<"新品" | "爆款" | "衰退款">("爆款");
  const [lifecycleTableCollapsed, setLifecycleTableCollapsed] = useState<boolean>(false);

  // Module 6: Technician sort state
  const [techSortKey, setTechSortKey] = useState<"rating" | "orders" | "gmv">("rating");

  // Simulate startup load & Skeleton Delay
  const triggerRefreshSimulation = () => {
    setSkeletonLoading(true);
    setTimeout(() => {
      setThirtyDaysData(generate30DaysData());
      setSkeletonLoading(false);
    }, 600);
  };

  useEffect(() => {
    triggerRefreshSimulation();
  }, [parentLoading]);

  // State for Custom Calendar popup
  const [isCustomCalendarOpen, setIsCustomCalendarOpen] = useState<boolean>(false);
  const [customStartDate, setCustomStartDate] = useState<string>("2026-06-01");
  const [customEndDate, setCustomEndDate] = useState<string>("2026-06-06");

  // Temporary States for the edit form inside the calendar modal
  const [tempStartYear, setTempStartYear] = useState<string>("2026");
  const [tempStartMonth, setTempStartMonth] = useState<string>("06");
  const [tempStartDay, setTempStartDay] = useState<string>("01");

  const [tempEndYear, setTempEndYear] = useState<string>("2026");
  const [tempEndMonth, setTempEndMonth] = useState<string>("06");
  const [tempEndDay, setTempEndDay] = useState<string>("06");

  // Handle Custom Time Limit with Alert and trigger modal
  const handleTimeSelection = (tab: string) => {
    setTimeTab(tab);
    if (tab === "自定义") {
      setIsCustomCalendarOpen(true);
    }
  };

  // Click anomalous point info
  const handleAnomalyClick = (event: any) => {
    if (event && event.activePayload && event.activePayload[0]) {
      const dataPoint = event.activePayload[0].payload as DayMetric;
      if (dataPoint.isAnomaly && dataPoint.anomalyReason) {
        alert(`🕵️‍♂️ 【诊断异常点监控成功】\n时间：${dataPoint.dateStr}\nAI试戴：${dataPoint.tryOnCount}次\n预约数量：${dataPoint.orderCount}单\n诊断结论：${dataPoint.anomalyReason}`);
      }
    }
  };

  // Dynamic Funnel Nodes based on selected time tab
  const getDynamicFunnelNodes = () => {
    let scale = 1;
    if (timeTab === "今日") {
      scale = 0.1;
    } else if (timeTab === "本周") {
      scale = 0.68;
    } else if (timeTab === "本月") {
      scale = 2.78;
    } else {
      // 自定义: 计算日期跨度天数，以确定动态漏斗流量
      try {
        const d1 = new Date(customStartDate);
        const d2 = new Date(customEndDate);
        const diffTime = Math.abs(d2.getTime() - d1.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        // 每天大约对应0.1的基准流量
        scale = Math.max(0.12, diffDays * 0.12);
      } catch (err) {
        scale = 1.6;
      }
    }

    return pathFunnelNodes.map(node => ({
      ...node,
      value: Math.round(node.value * scale)
    }));
  };

  // Hover/Press save chart simulation
  const handleChartLongPress = (chartName: string) => {
    alert(`📸 【图表截图保存成功】\n已成功捕捉“${chartName}”并保存为高保真图片到设备相册 (模拟)。`);
  };

  // Cell heatmap coloring helper (Warm Yellow Gradient)
  const getHeatmapColor = (val: number, max: number, isMinBad: boolean = false) => {
    const ratio = Math.min(1, Math.max(0.1, val / (max || 1)));
    if (isMinBad) {
      // For return/churn rate, larger value is deeper red/orange
      return `rgba(239, 68, 68, ${ratio * 0.85})`;
    }
    // High values get deep gold/orange, low values get light pale gold
    return `rgba(255, 194, 14, ${ratio * 0.95})`;
  };

  // Render Skeleton Placeholders for elements
  const SkeletonBlock: React.FC<{ children: React.ReactNode; heightClass?: string }> = ({ children, heightClass = "h-48" }) => {
    if (skeletonLoading) {
      return (
        <div className={`w-full ${heightClass} bg-neutral-100 rounded-2xl animate-pulse flex items-center justify-center p-4 border border-dashed border-gray-200`}>
          <div className="flex flex-col items-center gap-2">
            <RefreshCw className="w-5 h-5 text-text-placeholder animate-spin" />
            <span className="text-[10px] text-text-placeholder font-medium">数据精细演算中...</span>
          </div>
        </div>
      );
    }
    return <>{children}</>;
  };

  return (
    <div className="flex flex-col gap-4 w-full relative">
      {/* 🧭 Quick Navigation Submenu & Control Row (Optimized to beautiful single row format) */}
      <div className="bg-white rounded-2xl p-2 border border-border-light shadow-sm flex items-center justify-between gap-2.5 relative select-none font-sans">
        {/* Scrollable list of navigation pills */}
        <div className="overflow-x-auto no-scrollbar flex items-center gap-1.5 py-0.5 flex-1 touch-pan-x bg-transparent">
          {[
            { label: "客流转化", icon: Layers, target: "section-funnel", bg: "hover:bg-amber-50" },
            { label: "核心趋势", icon: TrendingUp, target: "section-trend", bg: "hover:bg-orange-50" },
            { label: "漏斗热力", icon: Target, target: "section-heatmap", bg: "hover:bg-amber-50" },
            { label: "归因降噪", icon: Sparkles, target: "section-attribution", bg: "hover:bg-orange-50" },
            { label: "周期透析", icon: BarChart2, target: "section-lifecycle", bg: "hover:bg-amber-50" },
            { label: "技师精算", icon: Users, target: "section-technicians", bg: "hover:bg-orange-50" },
            { label: "商圈竞争", icon: Award, target: "section-competitors", bg: "hover:bg-amber-50" }
          ].map((item, idx) => {
            const IconComp = item.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const el = document.getElementById(item.target);
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }}
                className={`flex items-center gap-1 px-2.5 py-1.5 bg-neutral-50/70 hover:bg-amber-50/60 border border-neutral-100/50 rounded-xl text-[10.5px] font-black text-text-secondary hover:text-brand-orange whitespace-nowrap shadow-3xs transition-all active:scale-95 cursor-pointer`}
              >
                <IconComp className="w-3.5 h-3.5 shrink-0 text-brand-orange" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* Separator */}
        <div className="w-px h-6 bg-neutral-100 shrink-0" />

        {/* Controls */}
        <div className="flex gap-1 shrink-0">
          <button
            onClick={triggerRefreshSimulation}
            className="p-1.5 bg-neutral-50 hover:bg-amber-50 hover:text-brand-orange border border-neutral-100 rounded-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-3xs"
            title="下拉刷新数据模拟"
          >
            <RefreshCw className="w-3.5 h-3.5 text-text-primary hover:text-brand-orange transition-colors" />
          </button>
          <button
            id="analytics-export-trigger"
            onClick={() => setExportSheetOpen(true)}
            className="p-1.5 bg-neutral-50 hover:bg-amber-50 hover:text-brand-orange border border-neutral-100 rounded-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-3xs"
            title="数据一键秒级导出"
          >
            <Download className="w-3.5 h-3.5 text-text-primary hover:text-brand-orange transition-colors" />
          </button>
        </div>
      </div>

      {/* 🧭 升级后的客流转化行为路径漏谷与过滤器容器 */}
      <div id="section-funnel" className="bg-white rounded-3xl p-4.5 border border-border-light shadow-sm flex flex-col gap-4 relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* 时间维度筛选横向滚动 */}
          <div className="overflow-x-auto no-scrollbar flex gap-1.5 pb-1 select-none flex-1">
            {["今日", "本周", "本月", "自定义"].map((tab) => {
              const isActive = timeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => handleTimeSelection(tab)}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer shadow-3xs ${
                    isActive
                      ? "bg-brand-yellow font-black text-text-on-primary"
                      : "bg-white text-text-secondary border border-neutral-100 hover:bg-neutral-50"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* If Custom is selected, display selected custom range trigger pill in a safe non-overlapping container */}
          {timeTab === "自定义" && (
            <button
              onClick={() => setIsCustomCalendarOpen(true)}
              className="flex items-center gap-1.5 text-[10.5px] font-bold text-brand-orange border border-amber-100 px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 active:scale-95 transition-all cursor-pointer shadow-3xs shrink-0 self-start sm:self-auto"
              title="修改查询日期跨度"
            >
              <Calendar className="w-3.5 h-3.5 text-brand-orange" />
              <span className="font-mono text-[10.5px] font-black">{customStartDate.substring(5)} ~ {customEndDate.substring(5)}</span>
            </button>
          )}
        </div>

        {/* 🗺️ 客流转化行为路径漏谷合并子版面 */}
        <div className="border-t border-dashed border-border-light pt-3 flex flex-col gap-2 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-brand-orange" />
              <span className="text-xs font-black text-text-primary">【{timeTab}】时段客流转化行为路径漏谷</span>
            </div>
            <AIBadge />
          </div>

          <SkeletonBlock heightClass="h-44">
            <div className="w-full bg-[#FCFBF8] border border-neutral-100 rounded-2xl p-3 flex flex-col gap-2 font-mono">
              <div className="relative h-24 w-full flex items-center justify-between text-[10px] select-none">
                
                <svg className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-12 pointer-events-none opacity-20">
                  <path d="M 10 24 Q 90 4 190 20 T 370 24" fill="none" stroke="#FFC20E" strokeWidth={35} />
                  <path d="M 10 24 Q 90 12 190 22 T 370 24" fill="none" stroke="#FF6A00" strokeWidth={15} />
                </svg>

                {getDynamicFunnelNodes().slice(0, 4).map((node, i) => (
                  <div 
                    key={i} 
                    onClick={() => alert(`👥 【${timeTab}】群体画像透析【${node.name}】:\n群星特征：${node.persona}\nAI整改处方：${node.advice}`)}
                    className="flex flex-col items-center gap-1 shrink-0 relative cursor-pointer z-10 transition-all hover:scale-105"
                  >
                    <div className="w-9 h-9 rounded-full border-2 border-brand-yellow/30 bg-white shadow-3xs flex items-center justify-center text-text-primary hover:bg-amber-50">
                      <span className="text-xs font-black">{i + 1}</span>
                    </div>
                    <span className="text-[9.5px] font-black text-text-primary font-sans">{node.name}</span>
                    <span className="text-[8px] text-slate-500 font-mono font-medium">{node.value}人</span>
                  </div>
                ))}
              </div>

              <div className="relative h-24 w-full flex items-center justify-between text-[10px] border-t border-dashed border-gray-100 pt-2 select-none">
                <svg className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-10 pointer-events-none opacity-25">
                  <path d="M 10 20 C 120 10, 240 30, 360 20" fill="none" stroke="#FFC20E" strokeWidth={12} />
                </svg>

                {getDynamicFunnelNodes().slice(4).map((node, i) => (
                  <div 
                    key={i} 
                    onClick={() => alert(`👥 【${timeTab}】群体画像透析【${node.name}】:\n群星特征：${node.persona}\nAI整改处方：${node.advice}`)}
                    className="flex flex-col items-center gap-1 shrink-0 relative cursor-pointer z-10 transition-all hover:scale-105"
                  >
                    <div className="w-9 h-9 rounded-full border-2 border-orange-200/30 bg-white shadow-3xs flex items-center justify-center text-text-primary hover:bg-orange-50">
                      <span className="text-xs font-black">{i + 5}</span>
                    </div>
                    <span className="text-[9.5px] font-black text-text-primary font-sans">{node.name}</span>
                    <span className="text-[8px] text-slate-500 font-mono font-medium">{node.value}人</span>
                  </div>
                ))}
              </div>

              <div className="text-center text-[8.5px] text-text-placeholder font-sans mt-0.5">
                📌 漏斗流口大小指示流量耗降。点击上述节点，自动根据所选【{timeTab}】时序诊断处治
              </div>
            </div>
          </SkeletonBlock>
        </div>
      </div>

        {/* 📈 模块1：核心指标趋势与预测 */}
        <div 
          id="section-trend"
          className="bg-white rounded-3xl p-4 border border-border-light shadow-sm flex flex-col gap-3 relative cursor-pointer"
          onContextMenu={(e) => { e.preventDefault(); handleChartLongPress("模块1: 核心指标趋势与预测"); }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-5 h-5 text-brand-orange" />
              <h3 className="text-sm font-black text-text-primary">核心趋势检测与线性预测</h3>
            </div>
            <button 
              onClick={() => alert("✨ AI 建议：最后7天转化提峰呈波动上扬，基于线性回归预测未来3天预约将继续突破，伴随核销率平稳上调。5月20日的长猫眼事件后建议将‘猫眼’标签权重上调12分。")}
              className="text-[10px] font-black text-brand-orange bg-amber-50 hover:bg-amber-100 flex items-center gap-1 px-2.5 py-1 rounded-full cursor-pointer transition-colors"
            >
              ✨ AI 建议
            </button>
          </div>
          <p className="text-[11px] text-text-placeholder leading-relaxed font-sans">
            展示最近30天波动，虚线表示<b>线性回归未来 3 天预测</b> 与浅黄色置信置信阴影：
          </p>

          {/* Indicator togglers */}
          <div className="grid grid-cols-3 gap-1.5 py-1 font-sans">
            {[
              { key: "trials", label: "AI试戴次数", count: "3,200", color: "text-[#FFC20E]" },
              { key: "orders", label: "预约订单量", count: "480", color: "text-[#EF6C00]" },
              { key: "checkin", label: "履约核销率", count: "81%", color: "text-[#10B981]" }
            ].map(ind => (
              <button
                key={ind.key}
                onClick={() => setFocusedIndicator(ind.key as any)}
                className={`py-2 px-1 rounded-xl text-center border transition-all active:scale-95 ${
                  focusedIndicator === ind.key ? "bg-[#FAF8F5] border-brand-yellow/50 shadow-3xs" : "border-neutral-100"
                }`}
              >
                <span className="text-[9.5px] block text-text-placeholder font-medium">{ind.label}</span>
                <span className={`text-[13px] font-black font-mono block mt-0.5 ${ind.color}`}>{ind.count}</span>
              </button>
            ))}
          </div>

          <SkeletonBlock heightClass="h-52">
            {/* Legend guide */}
            <div className="flex justify-end gap-3 text-[9.5px] font-medium text-text-secondary mt-1 font-sans px-1">
              <span className="flex items-center gap-1"><span className="w-2.5 h-1.5 bg-[#FF6A00] rounded-full inline-block" /> 实收数值 (左轴)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-1.5 bg-[#FFD740] rounded-full inline-block" /> 履约率 (%) (右轴)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 border-t border-dashed border-[#FFC20E] inline-block" /> 未来预测线</span>
            </div>

            <div className="w-full h-48 select-none">
              <ResponsiveContainer width="100%" height={192}>
                <AreaChart 
                  data={thirtyDaysData}
                  onClick={handleAnomalyClick}
                >
                  <defs>
                    <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FFC20E" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#FFC20E" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="dateStr" tick={{ fontSize: 8 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 8 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 8 }} />
                  <Tooltip 
                    contentStyle={{ fontSize: '10px', borderRadius: '12px', border: '1px solid #EEE' }}
                    labelStyle={{ fontWeight: 'bold' }}
                  />
                  
                  {/* Confidence shading area for forecasted 3 days */}
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey={(d) => d.isPrediction ? d.predictionConfidenceMax : null}
                    dataKey2={(d) => d.isPrediction ? d.predictionConfidenceMin : null}
                    stroke="none"
                    fill="url(#colorConfidence)"
                    name="置信区间 (80%置信面)"
                  />

                  {/* Standard Line Left axis */}
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    name={focusedIndicator === "trials" ? "AI试戴次数(实际)" : "预约订单量(实际)"}
                    dataKey={(d: DayMetric) => d.isPrediction ? undefined : (focusedIndicator === "trials" ? d.tryOnCount : d.orderCount)}
                    stroke="#FF6A00" 
                    strokeWidth={2.5}
                    dot={(props) => {
                      const { cx, cy, payload } = props;
                      if (payload.isAnomaly) {
                        return (
                          <circle cx={cx} cy={cy} r={5.5} fill="#EF4444" stroke="#FFF" strokeWidth={1} cursor="pointer" title="诊断点" />
                        );
                      }
                      return false;
                    }}
                  />

                  {/* Predicted Line Left axis */}
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    name={focusedIndicator === "trials" ? "AI试戴预测" : "预约订单预测"}
                    dataKey={(d: DayMetric) => (d.isPrediction || d.day === 30) ? (focusedIndicator === "trials" ? d.tryOnCount : d.orderCount) : undefined}
                    stroke="#FF6A00" 
                    strokeWidth={2.5}
                    strokeDasharray="5 5"
                    dot={(props) => {
                      const { cx, cy, payload } = props;
                      if (payload.isPrediction) {
                        return <circle cx={cx} cy={cy} r={3} fill="#FFC20E" stroke="none" />
                      }
                      return false;
                    }}
                  />

                  {/* Checkin Rate Right axis */}
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    name="履约核销率(实际)"
                    dataKey={(d: DayMetric) => d.isPrediction ? undefined : d.checkInRate}
                    stroke="#FFD740" 
                    strokeWidth={1.5}
                    dot={false}
                  />

                  {/* Checkin Rate Predicted Right axis */}
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    name="履约核销率预测"
                    dataKey={(d: DayMetric) => (d.isPrediction || d.day === 30) ? d.checkInRate : undefined}
                    stroke="#FFD740" 
                    strokeWidth={1.5}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </SkeletonBlock>

          {/* Anomaly quick-view tags */}
          <div className="flex flex-col gap-1.5 pt-2 border-t border-dashed border-border-light">
            <span className="text-[10px] font-black text-brand-error flex items-center gap-1 uppercase">
              <ShieldAlert className="w-3.5 h-3.5" /> 异常检测警告 (自然标准差超越点):
            </span>
            <div className="flex flex-col gap-1.5 font-sans text-[10.5px]">
              {thirtyDaysData.filter(d => d.isAnomaly).map((anomaly, idx) => (
                <div 
                  key={idx} 
                  onClick={() => alert(`🕵️‍♂️ 异常深度解析: \n${anomaly.anomalyReason}`)}
                  className="bg-red-50 text-[#852020] border border-red-100 p-2 rounded-xl flex items-center justify-between cursor-pointer hover:bg-red-100/50 transition-colors"
                >
                  <span className="truncate flex-1 min-w-0 pr-2">📅 【{anomaly.dateStr}】{anomaly.anomalyReason}</span>
                  <span className="text-[9px] font-bold bg-white text-[#852020] px-1.5 py-0.5 rounded shrink-0 font-sans hover:underline">点击诊断报告 &gt;</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 🎛️ 模块2：多维度交叉分析（透视表/热力图） */}
        <div 
          id="section-heatmap"
          className="bg-white rounded-3xl p-4 border border-border-light shadow-sm flex flex-col gap-3 relative"
          onContextMenu={(e) => { e.preventDefault(); handleChartLongPress("模块2: 多维度交叉分析热力图"); }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Layers className="w-5 h-5 text-brand-orange" />
              <h3 className="text-sm font-black text-text-primary">漏斗多维交叉透视热力圈</h3>
            </div>
            <AIBadge />
          </div>

          <p className="text-[11px] text-text-placeholder leading-relaxed font-sans">
            行、列、指载的交叉透析。<b>点击任意单元格</b> 即可获取千人千面整改药方：
          </p>

          {/* Pivot Dropdowns */}
          <div className="grid grid-cols-3 gap-2 font-sans py-1">
            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-text-placeholder font-medium">行轴 (维度)</span>
              <select
                value={crossRow}
                onChange={(e) => setCrossRow(e.target.value)}
                className="w-full text-[10.5px] border border-neutral-100 p-2 rounded-lg bg-neutral-50 font-bold text-text-primary focus:outline-none"
              >
                <option value="款式风格">款式风格</option>
                <option value="肤色偏好">肤色偏好</option>
                <option value="价格带">价格带</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-text-placeholder font-medium">列轴 (维度)</span>
              <select
                value={crossCol}
                onChange={(e) => setCrossCol(e.target.value)}
                className="w-full text-[10.5px] border border-neutral-100 p-2 rounded-lg bg-neutral-50 font-bold text-text-primary focus:outline-none"
              >
                <option value="星期">星期 (周一至日)</option>
                <option value="时段">时段 (下午等)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-text-placeholder font-medium">测量计算指标</span>
              <select
                value={crossMetric}
                onChange={(e) => setCrossMetric(e.target.value)}
                className="w-full text-[10.5px] border border-neutral-100 p-2 rounded-lg bg-neutral-50 font-bold text-text-primary focus:outline-none"
              >
                <option value="转化率（%）">转化率（%）</option>
                <option value="试戴量">试戴量</option>
                <option value="翻车率">翻车率</option>
              </select>
            </div>
          </div>

          {/* Heatmap Grid */}
          <SkeletonBlock heightClass="h-44">
            {(() => {
              const cells = generateCrossAnalysis(crossRow, crossCol, crossMetric);
              // Find max for scale
              const vals = cells.map(c => c.metricVal);
              const maxVal = Math.max(...vals) || 1;
              const isDangerMetric = crossMetric === "翻车率";

              // Extract unique columns
              const columnHeaders = Array.from(new Set(cells.map(c => c.colVal)));
              const rowHeaders = Array.from(new Set(cells.map(c => c.rowVal)));

              return (
                <div className="w-full border border-neutral-100 rounded-xl overflow-hidden mt-1 font-sans select-none">
                  <table className="w-full border-collapse text-center">
                    <thead>
                      <tr className="bg-neutral-50 text-[10px] text-text-secondary border-b border-neutral-100">
                        <th className="p-2 text-left font-black border-r border-neutral-100 min-w-[50px]">{crossRow}</th>
                        {columnHeaders.map(col => (
                          <th key={col} className="p-2 font-mono font-bold text-[9px]">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rowHeaders.map(row => (
                        <tr key={row} className="border-b border-neutral-100 text-xs">
                          <td className="p-2.5 text-left font-bold text-text-primary border-r border-neutral-100 bg-neutral-50/50 text-[10.5px]">{row}</td>
                          {columnHeaders.map(col => {
                            const match = cells.find(c => c.rowVal === row && c.colVal === col);
                            const val = match ? match.metricVal : 0;
                            const color = getHeatmapColor(val, maxVal, isDangerMetric);

                            return (
                              <td
                                key={col}
                                onClick={() => {
                                  if (match) {
                                    alert(`📊 美团公域多维诊断报告：\n指标类型：[${crossMetric}]\n诊断组合：${match.details}\n处理药方建议：${match.advice}`);
                                  }
                                }}
                                style={{ backgroundColor: color }}
                                className="font-mono text-[10.5px] font-black p-2 cursor-pointer transition-all hover:scale-[1.03] hover:shadow-inner active:scale-95"
                                title="点击查看诊断建议"
                              >
                                {val}{isDangerMetric || crossMetric === "转化率（%）" ? "%" : ""}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {/* Legend Indicator info */}
                  <div className="flex justify-between items-center p-2 bg-neutral-50 text-[9px] text-text-placeholder">
                    <span>💡 点击热力网格内任意数值单元格获取AI经营药方</span>
                    <span className="flex items-center gap-1.5 font-sans">
                      颜色刻度: 浅色 (低值) 
                      <span className="w-12 h-2.5 bg-gradient-to-r from-amber-50 to-amber-400 border rounded" /> 
                      深色 (高值)
                    </span>
                  </div>
                </div>
              );
            })()}
          </SkeletonBlock>
        </div>

        {/* ⚙️ 模块3：归因分析引擎 */}
        <div 
          id="section-attribution"
          className="bg-white rounded-3xl p-4 border border-border-light shadow-sm flex flex-col gap-3 relative"
          onContextMenu={(e) => { e.preventDefault(); handleChartLongPress("模块3: 归因分析引擎"); }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <ShieldAlert className="w-5 h-5 text-brand-orange" />
              <h3 className="text-sm font-black text-text-primary">三维立体归因降噪引擎</h3>
            </div>
            <span className="text-[10px] font-bold bg-[#E6F4EA] text-[#137333] px-2 py-0.5 rounded-full flex items-center gap-0.5">
              💡 自测监控
            </span>
          </div>

          <p className="text-[11px] text-text-placeholder leading-relaxed font-sans">
            依据公域流量转化漏洞，分析转化提速或流阻漏勺原因：
          </p>

          {/* Attribution Subtabs */}
          <div className="grid grid-cols-3 gap-1 bg-neutral-100 p-1 rounded-xl text-center shrink-0 text-[10px] font-sans">
            {[
              { key: "rollover", label: "翻车归因" },
              { key: "churn", label: "流失归因" },
              { key: "conversion", label: "转化归因" }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setAttributionTab(tab.key as any)}
                className={`py-1.5 font-bold rounded-lg transition-all cursor-pointer ${
                  attributionTab === tab.key ? "bg-white text-text-primary shadow-3xs" : "text-text-placeholder"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content 3.1: Rollover */}
          {attributionTab === "rollover" && (
            <div className="flex flex-col gap-2.5 font-sans page-enter">
              <span className="text-[10px] font-bold text-text-placeholder uppercase">3.1 履约服务翻差评/翻车归因因素贡献面:</span>
              <div className="flex flex-col gap-3 font-sans">
                {rollOverAttributions.map((item, idx) => (
                  <div key={item.id} className="flex flex-col text-xs">
                    <div className="flex justify-between items-center mb-1 text-[11px] font-medium text-text-secondary">
                      <span>{item.name}</span>
                      <span className="font-mono font-bold text-brand-orange">{item.percentage}%</span>
                    </div>
                    <div className="flex gap-2 items-center">
                      <div className="flex-1 h-3 bg-neutral-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-red-400 to-amber-500 rounded-full transition-all duration-500" 
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                      <button
                        onClick={() => alert(`🚨 涉及款式列表警告：\n因 [${item.name}] 引发负评或退款的多发美甲款式如下：\n- ${item.details.join('\n- ')}\n\nAI 建议：请尽快修改上述款式的配图与详情避雷安全说明！`)}
                        className="text-[9.5px] font-black text-brand-orange border border-amber-100 hover:bg-neutral-55 px-2 py-1 rounded-full cursor-pointer shrink-0 transition-colors"
                      >
                        查看明细
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-amber-50 text-brand-orange p-3 rounded-2xl border border-dashed border-brand-yellow/30 text-[10.5px] leading-relaxed font-sans mt-1">
                <strong>📝 AI 经营诊断报告：</strong> 主要指画翻车退单的首要高危原因是<b>短宽指甲不适合巴洛克/猫眼款</b>。由于光彩偏差使得顾客心理预期过好，急切推荐在相关详情大图页上增设“显手长避雷”防撬贴士！
              </div>
            </div>
          )}

          {/* Tab content 3.2: Churn */}
          {attributionTab === "churn" && (
            <div className="flex flex-col gap-2.5 font-sans page-enter">
              <span className="text-[10px] font-bold text-text-placeholder uppercase">3.2 脱落流失归因诊断（试戴体验未转预约）：</span>
              <div className="flex flex-col gap-3 font-sans">
                {churnAttributions.map((item, index) => (
                  <div key={index} className="flex flex-col text-xs">
                    <div className="flex justify-between items-center mb-1 text-[11px] font-medium text-text-secondary">
                      <span>{item.reason}</span>
                      <span className="font-mono font-bold text-[#b45309]">{item.percentage}%</span>
                    </div>
                    <div className="flex gap-2 items-center">
                      <div className="flex-1 h-3 bg-neutral-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-orange-400 to-amber-300 rounded-full transition-all duration-500" 
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                      <button
                        onClick={() => alert(`💡 诊断整改处方：\n针对 [${item.reason}] 的流损：\n${item.advice}\n\n建议点击运营下的‘智能排班’、‘创意营销’等对应策略一键应用，进行公域挽漏！`)}
                        className="text-[9.5px] font-black hover:underline hover:text-orange-600 text-[#b45309] border border-amber-100/40 bg-orange-50/20 px-2.5 py-1 rounded-full cursor-pointer shrink-0"
                      >
                        改进建议 →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab content 3.3: Conversion */}
          {attributionTab === "conversion" && (
            <div className="flex flex-col gap-2 font-sans page-enter">
              <span className="text-[10px] font-bold text-text-placeholder uppercase">3.3 提速转化动力因子（促进预约下单正相关）：</span>
              <div className="flex flex-col gap-1.5 mt-1">
                {conversionAttributions.map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-2.5 bg-neutral-50 rounded-xl border border-neutral-100/60 font-sans text-xs hover:border-brand-yellow/30 transition-all">
                    <div className="flex flex-col gap-1 flex-1 min-w-0 pr-2 text-[10.5px]">
                      <span className="font-bold text-text-primary flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        {item.factor}
                      </span>
                      <span className="text-[9px] text-text-placeholder truncate">{item.action}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 font-sans">
                      <span className="font-mono font-extrabold text-emerald-600 text-xs">{item.boost}</span>
                      <button
                        onClick={() => alert(`🎉 策略应用部署：\n已成功将 [${item.factor}] 驱动策略自动配置写入商家管理后台。当特定画像顾客访问时将强制加权生效！`)}
                        className="text-[9.5px] font-bold bg-text-primary text-white hover:bg-brand-orange px-2.5 py-1 rounded-full cursor-pointer"
                      >
                        应用策略
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>



        {/* 🐚 模块5：款式生命周期分析与预测 */}
        <div 
          id="section-lifecycle"
          className="bg-white rounded-3xl p-4 border border-border-light shadow-sm flex flex-col gap-3 relative"
          onContextMenu={(e) => { e.preventDefault(); handleChartLongPress("模块5: 款式生命周期分析预测"); }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Layers className="w-5 h-5 text-brand-orange" />
              <h3 className="text-sm font-black text-text-primary">生命周期波段透析 curve</h3>
            </div>
            
            {/* Select curve type switcher */}
            <div className="bg-gray-100 p-0.5 border border-border-light rounded-lg flex gap-0.5 scale-90">
              {["新品", "爆款", "衰退款"].map((cType) => (
                <button
                  key={cType}
                  onClick={() => setLifecycleCurveType(cType as any)}
                  className={`text-[9.5px] font-bold px-2.5 py-1 rounded transition-all cursor-pointer ${
                    lifecycleCurveType === cType
                      ? "bg-brand-orange text-white"
                      : "text-text-placeholder hover:text-text-primary"
                  }`}
                >
                  {cType}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-text-placeholder leading-relaxed font-sans">
            款式上架天数(1-30天)，双轴对比 <b>试戴互动量 (左轴)</b> vs <b>转化率 (%) (右轴)</b>：
          </p>

          <SkeletonBlock heightClass="h-44">
            <div className="w-full h-44 select-none mt-1">
              <ResponsiveContainer width="100%" height={176}>
                <AreaChart data={lifeCycleStyles[lifecycleCurveType]}>
                  {/* Phase coloring background separators dynamically simulated by ReferenceLines */}
                  <ReferenceLine x={8} stroke="#71717a" strokeDasharray="3 3" label={{ value: "成长期 →", position: "insideTopLeft", fill: "#71717a", fontSize: 8 }} />
                  <ReferenceLine x={16} stroke="#b45309" strokeDasharray="3 3" label={{ value: "成熟期 →", position: "insideTopLeft", fill: "#b45309", fontSize: 8 }} />
                  <ReferenceLine x={25} stroke="#ea580c" strokeDasharray="3 3" label={{ value: "衰退期 →", position: "insideTopLeft", fill: "#ea580c", fontSize: 8 }} />

                  <CartesianGrid strokeDasharray="3 3" stroke="#e1e1e1 opacity 0.3" />
                  <XAxis dataKey="day" label={{ value: "上架天数", fontSize: 8, position: "insideBottomRight", offset: -5 }} tick={{ fontSize: 8 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 8 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 8 }} />
                  <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '12px' }} />
                  
                  {/* Trials Line */}
                  <Area
                    yAxisId="left"
                    type="monotone"
                    name="试戴曝光量"
                    dataKey="trials"
                    stroke="#FF6A00"
                    fill="#FF6A00"
                    fillOpacity={0.05}
                    strokeWidth={2}
                  />

                  {/* Conversion Line */}
                  <Line
                    yAxisId="right"
                    type="monotone"
                    name="成交转化率(%)"
                    dataKey="conversion"
                    stroke="#FFD740"
                    strokeWidth={1.5}
                    dot={{ r: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </SkeletonBlock>

          {/* Table view collapsible */}
          <div className="border border-neutral-100 rounded-2xl overflow-hidden mt-1 font-sans">
            <div 
              onClick={() => setLifecycleTableCollapsed(!lifecycleTableCollapsed)}
              className="bg-neutral-50 p-2.5 flex justify-between items-center cursor-pointer hover:bg-neutral-100/70 select-none"
            >
              <span className="text-[10px] font-black text-text-secondary uppercase">门店 Top5 黄金生命周期波段分布表</span>
              <span className="text-xs text-text-placeholder font-bold">{lifecycleTableCollapsed ? "展开" : "收折"}</span>
            </div>
            
            {!lifecycleTableCollapsed && (
              <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-neutral-50/20 text-[9.5px] text-text-placeholder border-b border-neutral-100 font-bold">
                      <th className="p-2">款式名</th>
                      <th className="p-2">当前阶段</th>
                      <th className="p-2 text-right">历史峰值</th>
                      <th className="p-2 text-right">衰退拐点预估</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {styleLifeCycleList.map((item) => (
                      <tr 
                        key={item.id} 
                        onClick={() => alert(`🐚 智能周期决策：\n款式：${item.name}\n当前定位：${item.phase}\n衰退警视：${item.declineDate}\nAI建议药方：建议对其下发限时团购削峰策略或更换大众点评配图，提高常青转换。`)}
                        className="hover:bg-neutral-55 cursor-pointer font-sans"
                        title="点击获取AI周期对策"
                      >
                        <td className="p-2 font-bold text-[10.5px] text-text-primary">{item.name}</td>
                        <td className="p-2">
                          <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                            item.phase === "测试期" ? "bg-gray-100 text-gray-700" :
                            item.phase === "成长期" ? "bg-amber-50 text-amber-800" :
                            item.phase === "成熟期" ? "bg-emerald-50 text-emerald-800" :
                            "bg-red-50 text-brand-error"
                          }`}>
                            {item.phase}
                          </span>
                        </td>
                        <td className="p-2 text-right font-mono font-medium text-text-secondary">{item.peakTrials}次</td>
                        <td className="p-2 text-right text-[10px] font-mono font-bold text-brand-orange">{item.declineDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* 💅 模块6：技师效能深度分析 */}
        <div 
          id="section-technicians"
          className="bg-white rounded-3xl p-4 border border-border-light shadow-sm flex flex-col gap-3 relative"
          onContextMenu={(e) => { e.preventDefault(); handleChartLongPress("模块6: 技师效能效能诊断"); }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Users className="w-5 h-5 text-brand-orange" />
              <h3 className="text-sm font-black text-text-primary">技师功底及效能精算大盘</h3>
            </div>
            
            {/* Sort toggles */}
            <div className="flex gap-1 bg-gray-100 p-0.5 rounded-lg text-[9px] font-bold">
              {[
                { key: "rating", label: "好评率" },
                { key: "orders", label: "接单" },
                { key: "gmv", label: "GMV" }
              ].map(sKey => (
                <button
                  key={sKey.key}
                  onClick={() => setTechSortKey(sKey.key as any)}
                  className={`px-1.5 py-1 rounded transition-all cursor-pointer ${
                    techSortKey === sKey.key ? "bg-white text-text-primary shadow-3xs" : "text-text-placeholder"
                  }`}
                >
                  {sKey.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-text-placeholder leading-relaxed font-sans">
            精细核准各位老师的好评率、翻车率以评估到店客群负评隐阻：
          </p>

          <SkeletonBlock heightClass="h-44">
            {/* Card Table lists */}
            <div className="w-full border border-neutral-100 rounded-xl overflow-hidden font-sans select-none my-1">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-neutral-50 text-[9px] text-text-secondary border-b border-neutral-100 font-bold">
                    <th className="p-2 pl-3">技师</th>
                    <th className="p-2 text-right">接单量</th>
                    <th className="p-2 text-right">创造GMV</th>
                    <th className="p-2 text-right">好评率</th>
                    <th className="p-2 text-right text-brand-error">翻车率</th>
                    <th className="p-2 text-right">准时率</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-50">
                  {[...techniciansPerformanceList]
                    .sort((a, b) => b[techSortKey] - a[techSortKey])
                    .map((tech) => (
                      <tr key={tech.name} className="hover:bg-neutral-55 text-[10.5px] font-sans">
                        <td className="p-2 pl-3 font-bold text-text-primary">{tech.name}</td>
                        <td className="p-2 text-right font-mono">{tech.orders}单</td>
                        <td className="p-2 text-right font-mono font-medium text-brand-orange">¥{tech.gmv.toLocaleString()}</td>
                        <td className="p-2 text-right font-mono text-emerald-600 font-bold">{tech.rating}%</td>
                        <td className="p-2 text-right font-mono text-brand-error font-bold">{tech.faultRate}%</td>
                        <td className="p-2 text-right font-mono text-text-placeholder">{tech.ontimeRate}%</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Stylist vs Style match heatmap matrices */}
            <span className="text-[10px] font-bold text-text-placeholder uppercase mt-2.5 block">技师擅长美甲风格匹配度矩阵 (暖黄色热力评价):</span>
            <div className="w-full border border-neutral-100 rounded-xl overflow-hidden mt-1 text-center select-none font-sans">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-neutral-50 text-[9px] text-text-secondary border-b border-neutral-100 font-bold">
                    <td className="p-2 text-left font-sans pl-3 border-r border-neutral-100">技师</td>
                    <td>猫眼 style</td>
                    <td>法式 style</td>
                    <td>裸色 style</td>
                    <td>多巴胺 style</td>
                  </tr>
                </thead>
                <tbody>
                  {techniciansPerformanceList.map(tech => (
                    <tr key={tech.name} className="border-b border-neutral-50 text-xs font-sans">
                      <td className="p-2 pl-3 text-left font-bold border-r border-neutral-100 bg-neutral-50/50 text-[10px]">{tech.name.split(' (')[0]}</td>
                      {["猫眼", "法式", "裸色", "多巴胺"].map(style => {
                        const match = techStyleMatches.find(m => m.tech === tech.name && m.style === style);
                        const rate = match ? match.rating : 90;
                        const col = getHeatmapColor(rate - 75, 25, rate < 85); // scaled
                        
                        return (
                          <td 
                            key={style}
                            onClick={() => alert(`💅 技师强长配准建议：\n技师：${tech.name}\n擅长风格：[${style}]\n好评率：${rate}%\nAI推荐配准：${
                              rate > 95 ? `建议该技师在前台主推此风格并作为主力辅导官！` :
                              rate < 85 ? `该技师对此风格上手翻车率偏高，建议暂时限制接高价位此款，或强制参加考证！` :
                              `技师技术稳定，可作为后备替单。`
                            }`)}
                            style={{ backgroundColor: col }}
                            className="p-2 font-mono font-bold text-[10px] cursor-pointer hover:scale-[1.03] transition-all"
                            title="点击获取偏好排配"
                          >
                            {rate}%
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Daily workload capacity utilization of technicians line charts */}
            <span className="text-[10px] font-bold text-text-placeholder uppercase mt-3 block">本周在店技师每日产能利用率负荷趋势 (预约单密度):</span>
            <div className="w-full h-36 mt-1.5 select-none font-sans">
              <ResponsiveContainer width="100%" height={144}>
                <LineChart data={techWorkloadTrend}>
                  <XAxis dataKey="day" tick={{ fontSize: 8 }} />
                  <YAxis tick={{ fontSize: 8 }} />
                  <CartesianGrid stroke="#eee" strokeDasharray="3 3" />
                  <Tooltip contentStyle={{ fontSize: 9 }} />
                  <Line type="monotone" dataKey="娜娜" stroke="#FF6A00" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="小雪" stroke="#FFC20E" strokeWidth={1} dot={false} />
                  <Line type="monotone" dataKey="阿雅" stroke="#10B981" strokeWidth={1} dot={false} strokeDasharray="3 3" stroke-dasharray="3 3" />
                  <Line type="monotone" dataKey="丽丽" stroke="#999999" strokeWidth={1} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </SkeletonBlock>
        </div>

        {/* 🏬 模块7：商圈竞争与趋势对比 */}
        <div 
          id="section-competitors"
          className="bg-white rounded-3xl p-4 border border-border-light shadow-sm flex flex-col gap-3 relative"
          onContextMenu={(e) => { e.preventDefault(); handleChartLongPress("模块7: 商圈竞争趋势对比"); }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Award className="w-5 h-5 text-brand-orange" />
              <h3 className="text-sm font-black text-text-primary">周边商圈大排竞争透析</h3>
            </div>
            <AIBadge />
          </div>

          <p className="text-[11px] text-text-placeholder leading-relaxed font-sans">
            对比周边商圈 average 及前 10% 顶奢到店客单、转化、翻车率多源指标：
          </p>

          <SkeletonBlock heightClass="h-44">
            <div className="w-full h-44 select-none my-1 font-sans">
              <ResponsiveContainer width="100%" height={176}>
                <BarChart data={competitorComparisonData}>
                  <XAxis dataKey="subject" tick={{ fontSize: 8 }} />
                  <YAxis tick={{ fontSize: 8 }} />
                  <Tooltip contentStyle={{ fontSize: 9 }} />
                  <Legend wrapperStyle={{ fontSize: 8 }} />
                  <Bar dataKey="自家" fill="#FF6A00" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="商圈平均" fill="#999" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Top10%商家" fill="#FFC20E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Price section distributions (Us x Area) */}
            <span className="text-[10px] font-bold text-text-placeholder uppercase mt-2.5 block">门店到店消费者价格消费偏好带对比 (自家 vs 商圈平均分布%):</span>
            <div className="w-full h-36 mt-1 select-none">
              <ResponsiveContainer width="100%" height={144}>
                <BarChart data={priceDistributionComparison} layout="vertical">
                  <XAxis type="number" tick={{ fontSize: 8 }} />
                  <YAxis dataKey="range" type="category" tick={{ fontSize: 8 }} />
                  <Tooltip contentStyle={{ fontSize: 9 }} />
                  <Bar dataKey="自家" fill="#FFC20E" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="商圈平均" fill="#D1D5DB" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Trends capturing horizontal card slider */}
            <span className="text-[10px] font-bold text-text-placeholder uppercase mt-3 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-brand-orange shrink-0 animate-pulse" /> 商圈过去7天极速暴涨爆流款式捕捉:
            </span>
            <div className="overflow-x-auto no-scrollbar flex gap-3.5 py-1.5 select-none relative font-sans">
              {areaGrowthTrends.map((card, index) => (
                <div 
                  key={index} 
                  className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4.5 min-w-[210px] max-w-[210px] shrink-0 flex flex-col justify-between shadow-3xs"
                >
                  <div>
                    <div className="flex justify-between items-start gap-1 font-sans">
                      <strong className="text-text-primary text-[11px] block truncate">{card.style}</strong>
                      <span className="text-[9.5px] font-mono font-black text-emerald-600 bg-emerald-50 px-1 py-0.2 rounded-md shrink-0">{card.increase}</span>
                    </div>
                    <span className="text-[10px] text-text-secondary font-medium tracking-tight mt-1 bg-white border border-dashed rounded px-1.5 py-0.5 inline-block shrink-0">商圈突围爆词</span>
                    <p className="text-[9.5px] text-text-placeholder leading-relaxed mt-2">{card.desc}</p>
                  </div>

                  <button
                    onClick={() => {
                      alert(`🎉 商圈抢滩上新成功！\n系统已为您在草稿箱生成配套了‘${card.style}’AR三维特款配对设计！可在款式下发快捷管理一键采录！`);
                    }}
                    className="w-full text-center mt-3 text-[10px] font-black bg-text-primary hover:bg-brand-orange text-white py-2 rounded-full cursor-pointer transition-colors"
                  >
                    按此高潜趋势上新
                  </button>
                </div>
              ))}
            </div>
          </SkeletonBlock>
        </div>

        {/* 📊 Page footer extra margin */}
        <p className="text-[11px] text-text-placeholder text-center font-sans tracking-wide pt-1 pb-6 mt-1">
          * 以上运营、数据、人客与班表调优均联结 Meituan Nail AI。
        </p>

      {/* 🌌 Module 9: Export Bottom Sheets Popover (Simulating ActionSheet) */}
      {exportSheetOpen && (
        <div className="fixed inset-0 z-50 bg-[#1a1a1a]/55 backdrop-blur-xs flex items-end justify-center page-enter">
          <div className="bg-white rounded-t-3xl p-5 w-full shadow-2xl flex flex-col gap-4 border-t border-border-light relative animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center border-b border-border-light pb-2">
              <div className="flex items-center gap-1.5">
                <Download className="w-5 h-5 text-brand-orange font-bold animate-bounce" />
                <h3 className="font-sans font-black text-sm text-text-primary">高维商机诊断大盘一键导出枢纽</h3>
              </div>
              <button
                onClick={() => setExportSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-text-secondary flex items-center justify-center font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-text-secondary font-sans leading-relaxed">
              支持一键将包含30天AI试戴核销趋势、款式5维生命周期、技师效能透视阵和漏斗流失归因的诊断报告秒级打包导出：
            </p>

            <div className="grid grid-cols-3 gap-3.5 py-2 font-sans select-none">
              <button
                onClick={() => {
                  alert("📊 美团/点评 Excel 数据秒级打包成功！\n已发送 CSV 压缩高真归因账单至授权登记店主邮箱 \n(yezixin930@gmail.com)。");
                  setExportSheetOpen(false);
                }}
                className="flex flex-col items-center justify-center p-3.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-100 rounded-2xl text-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-black">EX</div>
                <span className="text-[10.5px] font-black text-text-primary">导出 Excel 表</span>
              </button>

              <button
                onClick={() => {
                  alert("📄 店铺 PDF 精算周析、财务核销评估书生成大获成功！\n已通过美团商盟通加密信箱传输提供。");
                  setExportSheetOpen(false);
                }}
                className="flex flex-col items-center justify-center p-3.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-100 rounded-2xl text-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-red-50 text-brand-error flex items-center justify-center font-black">PD</div>
                <span className="text-[10.5px] font-black text-text-primary">导出 PDF 研书</span>
              </button>

              <button
                onClick={() => {
                  alert("📸 调用截图精修，已完美捕捉数据中心 1-7 模块大区！\n已保存 JPG 透明海报原图到设备相册供快捷在门店微信群公示成果。");
                  setExportSheetOpen(false);
                }}
                className="flex flex-col items-center justify-center p-3.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-100 rounded-2xl text-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black">IMG</div>
                <span className="text-[10.5px] font-black text-text-primary">自动捕屏出图</span>
              </button>
            </div>

            <div className="bg-amber-50 p-3 rounded-2xl border border-dashed text-[10px] text-brand-orange leading-relaxed">
              📌 <strong>导出伴随自动降噪：</strong> 系统将自动屏蔽店铺名下所有包含技师实名隐私数据，符合美大 CRM 金融安全合规规定。
            </div>
          </div>
        </div>
      )}
      {/* Dynamic Custom Date Range picker modal overlay */}
      {isCustomCalendarOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-4.5 w-full max-w-sm shadow-2xl flex flex-col gap-4 border border-border-light relative animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-neutral-100 pb-2.5">
              <h3 className="text-[12.5px] font-black text-text-primary flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-brand-orange" />
                选择自定义客流分析时段
              </h3>
              <button 
                onClick={() => setIsCustomCalendarOpen(false)}
                className="w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center hover:bg-neutral-250 text-text-secondary text-xs font-bold leading-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Selection Grids */}
            <div className="grid grid-cols-2 gap-4">
              {/* Left Column: Start Date Selector (起始与日历) */}
              <div className="flex flex-col gap-2 border-r border-dashed border-neutral-100 pr-2">
                <span className="text-[10px] font-black text-brand-orange uppercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-orange inline-block" />
                  起始年月日
                </span>

                {/* Select Dropdowns */}
                <div className="grid grid-cols-2 gap-1 select-none">
                  <select 
                    value={tempStartYear} 
                    onChange={(e) => setTempStartYear(e.target.value)}
                    className="text-[10px] font-bold border border-neutral-100 p-1 rounded-md bg-neutral-50/50 cursor-pointer focus:outline-none"
                  >
                    {["2025", "2026", "2027"].map(y => <option key={y} value={y}>{y}年</option>)}
                  </select>
                  <select 
                    value={tempStartMonth} 
                    onChange={(e) => setTempStartMonth(e.target.value)}
                    className="text-[10px] font-bold border border-neutral-100 p-1 rounded-md bg-neutral-50/50 cursor-pointer focus:outline-none"
                  >
                    {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map(m => (
                      <option key={m} value={m}>{m}月</option>
                    ))}
                  </select>
                </div>

                {/* Day Click Grid (1 - 31) */}
                <div className="mt-1">
                  <span className="text-[8.5px] font-black text-text-placeholder block mb-1">选择起始日:</span>
                  <div className="grid grid-cols-7 gap-0.5 text-center text-[9px] font-mono leading-none">
                    {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map(d => {
                      const isSelected = tempStartDay === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setTempStartDay(d)}
                          className={`w-4 h-4 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                            isSelected 
                              ? "bg-brand-yellow font-black text-text-on-primary shadow-3xs" 
                              : "hover:bg-neutral-100 text-text-secondary"
                          }`}
                        >
                          {parseInt(d)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: End Date Selector (结束与日历) */}
              <div className="flex flex-col gap-2 pl-1">
                <span className="text-[10px] font-black text-brand-yellow uppercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow inline-block" />
                  结束年月日
                </span>

                {/* Select Dropdowns */}
                <div className="grid grid-cols-2 gap-1 select-none">
                  <select 
                    value={tempEndYear} 
                    onChange={(e) => setTempEndYear(e.target.value)}
                    className="text-[10px] font-bold border border-neutral-100 p-1 rounded-md bg-neutral-50/50 cursor-pointer focus:outline-none"
                  >
                    {["2025", "2026", "2027"].map(y => <option key={y} value={y}>{y}年</option>)}
                  </select>
                  <select 
                    value={tempEndMonth} 
                    onChange={(e) => setTempEndMonth(e.target.value)}
                    className="text-[10px] font-bold border border-neutral-100 p-1 rounded-md bg-neutral-50/50 cursor-pointer focus:outline-none"
                  >
                    {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map(m => (
                      <option key={m} value={m}>{m}月</option>
                    ))}
                  </select>
                </div>

                {/* Day Click Grid (1 - 31) */}
                <div className="mt-1">
                  <span className="text-[8.5px] font-black text-text-placeholder block mb-1">选择结束日:</span>
                  <div className="grid grid-cols-7 gap-0.5 text-center text-[9px] font-mono leading-none">
                    {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map(d => {
                      const isSelected = tempEndDay === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setTempEndDay(d)}
                          className={`w-4 h-4 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                            isSelected 
                              ? "bg-brand-orange font-black text-white shadow-3xs" 
                              : "hover:bg-neutral-100 text-text-secondary"
                          }`}
                        >
                          {parseInt(d)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Current span info display */}
            <div className="bg-amber-50/70 border border-amber-100/30 p-2 rounded-2xl text-[10px] text-brand-orange leading-relaxed font-sans">
              ⚙️ <b>分析周期预览：</b> 
              <span className="font-mono bg-white inline-block px-1 rounded-md font-bold text-text-secondary mx-0.5">{tempStartYear}-{tempStartMonth}-{tempStartDay}</span>
              <span>至</span>
              <span className="font-mono bg-white inline-block px-1 rounded-md font-bold text-brand-orange mx-0.5">{tempEndYear}-{tempEndMonth}-{tempEndDay}</span>
            </div>

            {/* Buttons */}
            <div className="flex gap-2 font-sans">
              <button
                type="button"
                onClick={() => setIsCustomCalendarOpen(false)}
                className="flex-1 py-2 text-xs font-bold border border-neutral-100 rounded-xl bg-neutral-50 text-text-secondary active:scale-95 transition-all text-center cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  const startStr = `${tempStartYear}-${tempStartMonth}-${tempStartDay}`;
                  const endStr = `${tempEndYear}-${tempEndMonth}-${tempEndDay}`;
                  
                  if (new Date(startStr) > new Date(endStr)) {
                    alert("⚠️ 结束日期不能早于起始日期，请重新设定客流分析时段！");
                    return;
                  }
                  
                  setCustomStartDate(startStr);
                  setCustomEndDate(endStr);
                  setIsCustomCalendarOpen(false);
                  triggerRefreshSimulation();
                }}
                className="flex-1 py-2 text-xs font-bold bg-brand-yellow hover:bg-brand-orange text-text-on-primary rounded-xl active:scale-95 transition-all text-center cursor-pointer shadow-3xs"
              >
                确定时段并检索
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
