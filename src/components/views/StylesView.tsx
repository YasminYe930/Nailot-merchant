import React, { useState, useEffect } from "react";
import { Camera, Edit2, Play, Sparkles, Plus, MoreHorizontal, MessageSquare, Star, Trash2, ArrowRight, Tag, HelpCircle, Check, AlertTriangle, CloudRain, Copy, RefreshCw, Smartphone, TrendingUp, Award, ChevronRight, X, LayoutGrid, Flame, TrendingDown, HelpCircle as HelpIcon, Heart, Settings } from "lucide-react";
import { StyleItem } from "../../types";
import { AIBadge, AILoadingOverlay } from "../AIElements";
import { useUserActionStore } from "../../stores/userActionStore";

interface StylesViewProps {
  styles: StyleItem[];
  loading: boolean;
  onRefresh: () => void;
  onSelectStyle: (style: StyleItem) => void;
  onAddStyle: (newStyle: any) => void;
  onGenerateGroupBuy: (styleId: string) => void;
}

export const StylesView: React.FC<StylesViewProps> = ({
  styles,
  loading,
  onRefresh,
  onSelectStyle,
  onAddStyle,
  onGenerateGroupBuy
}) => {
  const [activeFilter, setActiveFilter] = useState<string>("全部");
  const [activeSubView, setActiveSubView] = useState<"insight" | "management">("insight");
  const [styleSearchQuery, setStyleSearchQuery] = useState<string>("");
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [showDetailsModal, setShowDetailsModal] = useState<StyleItem | null>(null);

  // New Style Form state
  const [formName, setFormName] = useState<string>("");
  const [formPrice, setFormPrice] = useState<string>("158");
  const [formImage, setFormImage] = useState<string>("");
  const [formDesc, setFormDesc] = useState<string>("");
  const [formColor, setFormColor] = useState<string>("");

  // AI Generation steps inside upload
  const [aiAnalyzing, setAiAnalyzing] = useState<boolean>(false);
  const [analyzedData, setAnalyzedData] = useState<any | null>(null);
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [showAssetCreation, setShowAssetCreation] = useState<boolean>(false);

  // Marketing text popover
  const [marketingStyle, setMarketingStyle] = useState<StyleItem | null>(null);
  const [marketingCopy, setMarketingCopy] = useState<string>("");
  const [marketingLoading, setMarketingLoading] = useState<boolean>(false);

  // AI Decision Workbench states inside StylesView
  const [showWorkbenchModal, setShowWorkbenchModal] = useState<boolean>(false);
  const [selectedStyleForWorkbench, setSelectedStyleForWorkbench] = useState<StyleItem | null>(null);
  const [workbenchActivityName, setWorkbenchActivityName] = useState<string>("");
  const [workbenchPrice, setWorkbenchPrice] = useState<string>("");
  const [workbenchPeriod, setWorkbenchPeriod] = useState<string>("");
  const [workbenchTarget, setWorkbenchTarget] = useState<string>("");
  const [isEditingWorkbench, setIsEditingWorkbench] = useState<boolean>(false);
  const [workbenchBasis, setWorkbenchBasis] = useState<string>("");

  // Redesign local states for complete simulation of operations
  const [showRankingsModal, setShowRankingsModal] = useState<boolean>(false);
  const [rankingActiveTab, setRankingActiveTab] = useState<"hot" | "cold">("hot");
  const [showQuadrantModalState, setShowQuadrantModalState] = useState<string | null>(null);

  // Quadrant modal selection
  const [selectedQuadStyleIds, setSelectedQuadStyleIds] = useState<string[]>([]);
  const [quadrantSortBy, setQuadrantSortBy] = useState<"clicks" | "appointments">("clicks");

  // Local state persistence for simulation
  const [promotedStyleIds, setPromotedStyleIds] = useState<string[]>([]);
  const [localPrices, setLocalPrices] = useState<Record<string, number>>({});
  const [delistedStyleIds, setDelistedStyleIds] = useState<string[]>([]);

  // Missing Styles trend insights
  const [missingStyles, setMissingStyles] = useState([
    {
      id: "missing-1",
      name: "夏日莹莹粉桃渐变 🍑",
      trend: "+150%↑",
      description: "同城公域搜素暴涨，大片区高粉供给缺口极多。极其适合温润黄白面，光泽盈动。",
      reason: "同城绝对爆款客需",
      draftPrice: 168
    },
    {
      id: "missing-2",
      name: "晶透露珠水滴微雕 💧",
      trend: "+92%↑",
      description: "露彩水感，备受白领及轻奢金领极高偏好，高溢价高利润空间，AR试戴极其吸晴。",
      reason: "高端高留存蓝海款",
      draftPrice: 198
    }
  ]);

  const handleAddMissingStyle = (missingItem: any) => {
    onAddStyle({
      name: missingItem.name.replace(" 🍑", "").replace(" 💧", ""),
      price: missingItem.draftPrice,
      image: "https://images.unsplash.com/photo-1607779097040-26e80b779edf?auto=format&fit=crop&q=80&w=400",
      tags: ["AI洞察趋势款", "蓝海爆款", "冷白皮友好"],
      rating: 4.8,
      aiRecommendation: `自动通过 AI 智能趋势洞察并配准补足店内缺少的蓝海爆款【${missingItem.name}】。已同步开启 AR 三维光影试戴资产，抢占大牌先机！`,
      skinTone: "温和白皮/黄皮皆宜",
      nailShape: "精致椭圆型",
      styleStyle: "甜美多巴胺",
      riskLevel: "低风险"
    });
    setMissingStyles(prev => prev.filter(item => item.id !== missingItem.id));
    alert(`🎉 款式“${missingItem.name}”已成功由 AI 脑图精构并瞬间上架门店款式库！同步绑定 AR 试戴拟真，公域引流即将起航！`);
  };

  // Derive activeStyles (hiding delisted ones)
  const activeStyles = styles.filter(s => !delistedStyleIds.includes(s.id));

  // Helper lists for quadrants sorting
  const getQuadrantStyles = (quad: string) => {
    return activeStyles.filter(s => {
      if (quad === "high-high") return s.clicks >= 500 && s.appointments >= 50;
      if (quad === "high-low") return s.clicks >= 400 && s.appointments < 50;
      if (quad === "low-high") return s.clicks < 400 && s.appointments >= 50;
      if (quad === "low-low") return s.clicks < 500 && s.appointments < 50;
      return true;
    });
  };

  const activeQuadrantStyles = getQuadrantStyles(showQuadrantModalState || "high-high");

  // Filter styles list based on ["全部", "热销款", "冷门款", "高风险"] (and locally kept prices & active filter & search query)
  const filteredStyles = activeStyles.filter(s => {
    if (styleSearchQuery.trim()) {
      const q = styleSearchQuery.toLowerCase();
      const matchesSearch = s.name.toLowerCase().includes(q) || 
                            (s.styleStyle && s.styleStyle.toLowerCase().includes(q)) || 
                            (s.tags && s.tags.some(tag => tag.toLowerCase().includes(q)));
      if (!matchesSearch) return false;
    }
    if (activeFilter === "全部") return true;
    if (activeFilter === "热销款") return s.appointments > 80 && s.riskLevel !== "高风险";
    if (activeFilter === "冷门款") return s.appointments <= 80 && s.riskLevel !== "高风险";
    if (activeFilter === "高风险") return s.riskLevel === "高风险" || s.rating <= 3.5;
    return true;
  });

  // Precalculating爆款趋势榜 (Card 1)
  // Sort by clicks descending to match the trend hierarchy
  const trendsHotStyles = [...activeStyles]
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 5);

  const hotGrowthRates = ["+185%", "+156%", "+124%", "+98%", "+82%"];
  const hotTrendLabels = ["爆发中", "极速飙升", "人气爆棚", "稳步上升", "热搜推荐"];

  // Precalculating冷门款式预警 (Card 2)
  // Sort by clicks/appointments ascending to get low traction ones
  const trendsColdStyles = [...activeStyles]
    .sort((a, b) => a.clicks - b.clicks)
    .slice(0, 3);

  const coldDeclineRates = ["↓32%", "↓25%", "↓18%"];
  const coldAdviceTags = ["建议下架", "调整价格", "更换配图"];

  // Pre-load a few mock style images for newly uploaded items
  const sampleImages = [
    "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1632345031435-8797b2d58045?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1607779097040-26e80b779edf?auto=format&fit=crop&q=80&w=400"
  ];

  // Helper to trigger random placeholder image on photo upload simulation
  const handleSimulatePhoto = () => {
    const randomIdx = Math.floor(Math.random() * sampleImages.length);
    setFormImage(sampleImages[randomIdx]);
  };

  // Step 1: Submit Form data to Gemini Server for automated tags and recommendations
  const handleTriggerAIAnalysis = async () => {
    if (!formName) {
      alert("请填写款式名称才能开始 AI 智能分析！");
      return;
    }
    setAiAnalyzing(true);
    try {
      const res = await fetch("/api/styles/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName,
          description: formDesc,
          colorKeywords: formColor
        })
      });
      const data = await res.json();
      if (data.success) {
        setAnalyzedData(data.analysis);
      } else {
        alert("款式智能分析异常，采用专家规则垫底。");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiAnalyzing(false);
    }
  };

  // Step 2: Simulate Generating Try-On Assets
  const handleGenerateAsset = () => {
    setShowAssetCreation(true);
    setGenerationProgress(5);
    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 15;
      });
    }, 150);
  };

  // Step 3: Complete adding item to list
  const handleFinalAdd = () => {
    if (!analyzedData) return;
    const itemData = {
      name: formName,
      price: parseInt(formPrice) || 158,
      image: formImage || "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=400",
      tags: analyzedData.tags,
      rating: analyzedData.rating,
      aiRecommendation: analyzedData.aiRecommendation,
      skinTone: analyzedData.skinTone,
      nailShape: analyzedData.nailShape,
      styleStyle: analyzedData.styleStyle,
      riskLevel: analyzedData.riskLevel
    };
    onAddStyle(itemData);
    
    // reset states
    setShowUploadModal(false);
    setShowAssetCreation(false);
    setAnalyzedData(null);
    setFormName("");
    setFormImage("");
    setFormDesc("");
    setFormColor("");
  };

  const handleFetchMarketingCopy = async (style: StyleItem) => {
    setMarketingStyle(style);
    setMarketingLoading(true);
    setMarketingCopy("");
    try {
      const res = await fetch("/api/marketing/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ styleId: style.id })
      });
      const data = await res.json();
      if (data.success) {
        setMarketingCopy(data.copyContent);
      }
    } catch (err) {
      console.error(err);
      setMarketingCopy("AI 智连文案生成发生小阻碍，请稍后刷新重试。");
    } finally {
      setMarketingLoading(false);
    }
  };

  // Promote a style from ranking lists (Simulated)
  const handlePromoteStyle = (id: string, name: string) => {
    if (promotedStyleIds.includes(id)) {
      setPromotedStyleIds(prev => prev.filter(item => item !== id));
      alert(`已取消样式“${name}”的主推置顶。`);
    } else {
      setPromotedStyleIds(prev => [...prev, id]);
      alert(`🎉 已将款式 [${name}] 设置为美团门店置顶主推！大众点评及公域搜索推荐权重已瞬间加权！`);
    }
  };

  // Optimize a style from ranking lists - adjust price lower (Simulated)
  const handleOptimizeStyle = (style: StyleItem) => {
    const currentPrice = localPrices[style.id] || style.price;
    const newPrice = Math.round(currentPrice * 0.85); // 15% discount
    setLocalPrices(prev => ({
      ...prev,
      [style.id]: newPrice
    }));
    alert(`💡 [AI 优化应用成功]：已为款式 [${style.name}] 下发优化策略！美团/点评特选拼团活动价由 ¥${currentPrice} 调整至 ¥${newPrice}，匹配新版精修图片素材，转换率预期提升18%！`);
  };

  const handleViewStyleDetailsAndTrack = (style: StyleItem) => {
    setShowDetailsModal(style);
    useUserActionStore.getState().recordAction({
      type: "click",
      target: `${style.name}款式详情`,
      metadata: { styleName: style.name, styleId: style.id, timestamp: Date.now() }
    });
  };

  // Quadrants Batch Operations
  const toggleQuadSelection = (id: string) => {
    setSelectedQuadStyleIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleQuadBatchDiscount = () => {
    if (selectedQuadStyleIds.length === 0) return;
    const updatedPrices = { ...localPrices };
    selectedQuadStyleIds.forEach(id => {
      const originalPrice = activeStyles.find(x => x.id === id)?.price || 158;
      const currentPrice = localPrices[id] || originalPrice;
      updatedPrices[id] = Math.max(30, currentPrice - 20); // Discount 20 RMB
    });
    setLocalPrices(updatedPrices);
    alert(`🎉 【批量优化成功】已对所选 ${selectedQuadStyleIds.length} 个款式进行批量降价¥20 优化，美团线上团购政策已即刻更新，高性价比引流开启！`);
    setSelectedQuadStyleIds([]);
  };

  const handleQuadBatchDelist = () => {
    if (selectedQuadStyleIds.length === 0) return;
    setDelistedStyleIds(prev => [...prev, ...selectedQuadStyleIds]);
    alert(`🗑️ 【批量下架成功】已将所选 ${selectedQuadStyleIds.length} 个款式从门店美甲列柜中下架。您随时可以在 “高风险” 分类中进行恢复或重做。`);
    setSelectedQuadStyleIds([]);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 relative w-full h-full bg-[#F7F7F7]">
      <div className="flex-1 overflow-y-auto px-1 pt-1 pb-24 flex flex-col gap-4 no-scrollbar">
        {/* 🎛️ Left-Right Segmented Control Tabs (Optimized compact full-width layout) */}
        <div className="flex bg-[#EEEEEE] p-1 rounded-[12px] mx-1 shrink-0 border border-[#EEEEEE] gap-1 font-sans">
          <button
            onClick={() => setActiveSubView("insight")}
            className={`flex-1 py-2.5 text-center text-xs font-bold rounded-[10px] transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubView === "insight"
                ? "bg-white text-[#1A1A1A] shadow-[0_4px_16px_rgba(0,0,0,0.06)] font-extrabold"
                : "text-[#666666] hover:text-[#1A1A1A]"
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 shrink-0 ${activeSubView === "insight" ? "text-[#FF6A00] fill-[#FFC20E]/40 animate-pulse" : "text-[#999999]"}`} />
            <span>智能洞察</span>
          </button>
          <button
            onClick={() => setActiveSubView("management")}
            className={`flex-1 py-2.5 text-center text-xs font-bold rounded-[10px] transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubView === "management"
                ? "bg-white text-[#1A1A1A] shadow-[0_4px_16px_rgba(0,0,0,0.06)] font-extrabold"
                : "text-[#666666] hover:text-[#1A1A1A]"
            }`}
          >
            <Tag className={`w-3.5 h-3.5 shrink-0 ${activeSubView === "management" ? "text-[#FF6A00]" : "text-[#999999]"}`} />
            <span>款式管理</span>
          </button>
        </div>

        {/* ========================================== */}
        {/* 一、 选项卡 1: AI 智能洞察                 */}
        {/* ========================================== */}
        {activeSubView === "insight" && (
          <div className="flex flex-col gap-4 shrink-0 font-sans transition-all duration-300">
            {/* 功能1：核心 AI 预警与爆款榜单 */}
            <div className="flex flex-col gap-4 pb-1.5">
              {/* 卡片 1：爆款趋势榜 (形式与下方的低流预警榜单保持形式一致，但主题为金色/橙色) */}
              <div className="bg-white rounded-[16px] p-5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] w-full flex flex-col justify-between hover:border-[#FFC20E]/50 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-300 relative overflow-hidden group/card1">
                <div className="absolute -right-3 -top-3 w-16 h-16 bg-[#FFC20E]/5 rounded-full blur-xl group-hover/card1:bg-[#FFC20E]/10 transition-colors pointer-events-none" />
                <div className="flex flex-col gap-3 relative">
                  <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🔥</span>
                      <span className="text-[14px] font-bold text-[#1A1A1A] tracking-tight">爆款趋势榜及大盘曝光热度</span>
                    </div>
                    <span className="text-[10px] font-bold bg-[#FFF9E6] text-[#FF6A00] px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-[#FFEBA6]/55">
                      <Sparkles className="w-2.5 h-2.5 text-[#FF6A00] shrink-0 fill-[#FFC20E]/45 animate-pulse" />
                      AI 爆推
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5 my-1">
                    {trendsHotStyles.slice(0, 3).map((item, index) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setRankingActiveTab("hot");
                          setShowRankingsModal(true);
                        }}
                        className="flex items-center justify-between gap-2.5 p-2 rounded-[12px] hover:bg-[#FFF9E6]/30 transition-colors cursor-pointer group/item ring-1 ring-transparent hover:ring-[#FFEBA6]/30"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span className="w-6 h-6 rounded-[8px] text-[10px] font-mono font-bold bg-[#FFF9E6] text-[#FF6A00] flex items-center justify-center shrink-0 border border-[#FFEBA6]/40">
                            No.{index + 1}
                          </span>
                          <img src={item.image} className="w-10 h-10 object-cover rounded-[8px] shrink-0 border border-[#EEEEEE]" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-[11.5px] font-bold text-[#1A1A1A] truncate line-clamp-1 group-hover/item:text-[#FF6A00] transition-colors">
                              {item.name}
                            </span>
                            <div className="flex items-center gap-2.5 mt-0.5">
                              <span className="text-[10px] text-[#666666] font-mono font-bold">
                                日曝光 {item.clicks} 
                              </span>
                              <div className="w-12 h-[3.5px] bg-[#EEEEEE] rounded-full overflow-hidden shrink-0 hidden xs:block">
                                <div 
                                  className="h-full bg-[#FF6A00] rounded-full" 
                                  style={{ width: index === 0 ? "95%" : index === 1 ? "75%" : "55%" }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          <span className="text-[10px] bg-[#FFF9E6] text-[#FF6A00] font-bold px-2 py-0.5 rounded-full border border-[#FFEBA6]/40 font-sans">
                            {hotGrowthRates[index] || "+55%"} {hotTrendLabels[index] || "爆发中"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setRankingActiveTab("hot");
                    setShowRankingsModal(true);
                  }}
                  className="text-[11px] font-bold text-[#FF6A00] hover:text-[#E65F00] mt-2.5 flex items-center justify-center gap-0.5 w-full pt-3.5 border-t border-dashed border-[#EEEEEE] cursor-pointer transition-colors"
                >
                  查看全部爆热款式及大盘曝光 <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 卡片：弱流风险预警 */}
              <div className="bg-white rounded-[16px] p-5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] w-full flex flex-col justify-between hover:border-[#FF6A00]/40 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-300 relative overflow-hidden group/card2">
                <div className="absolute -right-3 -top-3 w-16 h-16 bg-[#FF6A00]/5 rounded-full blur-xl group-hover/card2:bg-[#FF6A00]/8 transition-colors pointer-events-none" />
                <div className="flex flex-col gap-3 relative">
                  <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-base">⚠️</span>
                      <span className="text-[13px] font-bold text-[#1A1A1A] tracking-tight">低流预警及建议优化款式</span>
                    </div>
                    <span className="text-[10px] font-bold bg-[#FFF9E6] text-[#FF6A00] px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-[#FFEBA6]/50">
                      <AlertTriangle className="w-2.5 h-2.5 text-[#FF6A00] shrink-0" />
                      AI 流量卫士
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5 my-1">
                    {trendsColdStyles.slice(0, 3).map((item, index) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setRankingActiveTab("cold");
                          setShowRankingsModal(true);
                        }}
                        className="flex items-center justify-between gap-2.5 p-2 rounded-[12px] hover:bg-[#FFF9E6]/30 transition-colors cursor-pointer group/item ring-1 ring-transparent hover:ring-[#FFEBA6]/35"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span className="w-6 h-6 rounded-[8px] text-[10px] font-mono font-bold bg-[#F4F4F4] text-[#666666] flex items-center justify-center shrink-0 border border-[#EEEEEE]">
                            No.{index + 1}
                          </span>
                          <img src={item.image} className="w-10 h-10 object-cover rounded-[8px] shrink-0 border border-[#EEEEEE]" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-[11.5px] font-bold text-[#1A1A1A] truncate line-clamp-1 group-hover/item:text-[#FF6A00] transition-colors">
                              {item.name}
                            </span>
                            <div className="flex items-center gap-2.5 mt-0.5">
                              <span className="text-[10px] text-[#666666] font-mono font-bold">
                                跌幅 {coldDeclineRates[index] || "↓15%"}
                              </span>
                              <div className="w-12 h-[3.5px] bg-[#EEEEEE] rounded-full overflow-hidden shrink-0 hidden xs:block">
                                <div 
                                  className="h-full bg-rose-500 rounded-full" 
                                  style={{ width: index === 0 ? "80%" : index === 1 ? "55%" : "35%" }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          <span className="text-[10px] bg-[#FFF9E6] text-[#FF6A00] font-bold px-2 py-0.5 rounded-full border border-[#FFEBA6]/30 font-sans">
                            {coldAdviceTags[index] || "建议特惠"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setRankingActiveTab("cold");
                    setShowRankingsModal(true);
                  }}
                  className="text-[11px] font-bold text-rose-600 hover:text-red-700 mt-2.5 flex items-center justify-center gap-0.5 w-full pt-3.5 border-t border-dashed border-[#EEEEEE] cursor-pointer transition-colors"
                >
                  查看全部预警款式及建议 <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 功能2：款式数据四象限分析 (Interactive 2x2 Positioning Area - Sleek UI Optimized) */}
            <div className="bg-white rounded-[16px] p-5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFC20E]/5 rounded-full blur-3xl opacity-60 pointer-events-none" />
              <div className="flex items-center justify-between relative border-b border-[#EEEEEE] pb-2.5">
                <div className="flex items-center gap-1.5">
                  <Award className="w-4.5 h-4.5 text-[#FF6A00]" />
                  <h3 className="text-[16px] font-bold tracking-tight text-[#1A1A1A]">AI 款式四象限分析定位矩阵</h3>
                </div>
                <AIBadge />
              </div>
              <p className="text-[12px] text-[#666666] leading-relaxed font-sans relative">
                根据美团点评大盘和店内试戴转化深度合并学习。<strong>点击指定象限区块</strong>，即可一键进行降价活动促销或批量下线：
              </p>

              {/* Enhanced Interactive 2x2 Matrix UI */}
              <div className="grid grid-cols-2 gap-3.5 mt-1 relative">
                {/* Center crosshair decoration */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-full h-[1px] bg-neutral-100" />
                  <div className="h-full w-[1px] bg-neutral-100 absolute" />
                  <div className="w-6 h-6 rounded-full bg-white border border-[#EEEEEE] shadow-3xs flex items-center justify-center text-[8px] text-neutral-400 font-bold scale-95">AI</div>
                </div>

                {/* Quad 1: High Trial High Conversion */}
                <div
                  id="quad-high-high"
                  onClick={() => setShowQuadrantModalState("high-high")}
                  className="relative overflow-hidden p-4 rounded-[16px] border border-[#EEEEEE] transition-all duration-300 hover:scale-[1.02] hover:border-[#FFC20E]/70 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] shadow-[0_4px_16px_rgba(0,0,0,0.06)] bg-white cursor-pointer flex flex-col justify-between min-h-[110px]"
                >
                  <TrendingUp className="absolute bottom-2 right-2 w-12 h-12 text-[#FFC20E]/5 pointer-events-none" />
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFC20E] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FFC20E]"></span>
                      </span>
                      <span className="text-[12px] font-bold text-[#1A1A1A]">爆款主力</span>
                    </div>
                    <span className="text-[9px] bg-[#FFF9E6] text-[#FF6A00] font-bold px-1.5 py-0.5 rounded-full scale-90 origin-right">高试高约</span>
                  </div>
                  <span className="text-[11px] text-[#666666] block mt-2 leading-relaxed">
                    店内盈利主力。推荐置顶展现，捕获更大流量。
                  </span>
                  <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-dashed border-[#EEEEEE]">
                    <span className="text-[10px] text-[#FF6A00] font-bold flex items-center gap-0.5">置顶提权 &gt;</span>
                    <span className="text-[10px] font-bold text-[#FF6A00] bg-[#FFF9E6] px-2 py-0.5 rounded-[8px] font-mono border border-[#FFEBA6]/30">
                      {getQuadrantStyles("high-high").length}款
                    </span>
                  </div>
                </div>

                {/* Quad 2: High Trial Low Conversion */}
                <div
                  id="quad-high-low"
                  onClick={() => {
                    setShowQuadrantModalState("high-low");
                    useUserActionStore.getState().recordAction({
                      type: "view",
                      target: "高试戴低预约款式",
                      metadata: { quadrant: "high-low", reason: "转化滞后" }
                    });
                  }}
                  className="relative overflow-hidden p-4 rounded-[16px] border border-[#EEEEEE] transition-all duration-300 hover:scale-[1.02] hover:border-[#FFC20E]/70 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] shadow-[0_4px_16px_rgba(0,0,0,0.06)] bg-white cursor-pointer flex flex-col justify-between min-h-[110px]"
                >
                  <RefreshCw className="absolute bottom-2 right-2 w-12 h-12 text-[#FF6A00]/5 pointer-events-none" />
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6A00] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF6A00]"></span>
                      </span>
                      <span className="text-[12px] font-bold text-[#1A1A1A]">高热待转化</span>
                    </div>
                    <span className="text-[9px] bg-[#FFF9E6] text-[#FF6A00] font-bold px-1.5 py-0.5 rounded-full scale-90 origin-right">高试低约</span>
                  </div>
                  <span className="text-[11px] text-[#666666] block mt-2 leading-relaxed">
                    有热度难买单。需配置特惠活动，刺激转化。
                  </span>
                  <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-dashed border-[#EEEEEE]">
                    <span className="text-[10px] text-[#FF6A00] font-bold flex items-center gap-0.5">特惠限时 &gt;</span>
                    <span className="text-[10px] font-bold text-[#FF6A00] bg-[#FFF9E6] px-2 py-0.5 rounded-[8px] font-mono border border-[#FFEBA6]/30">
                      {getQuadrantStyles("high-low").length}款
                    </span>
                  </div>
                </div>

                {/* Quad 3: Low Trial High Conversion */}
                <div
                  id="quad-low-high"
                  onClick={() => setShowQuadrantModalState("low-high")}
                  className="relative overflow-hidden p-4 rounded-[16px] border border-[#EEEEEE] transition-all duration-300 hover:scale-[1.02] hover:border-[#FFC20E]/70 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] shadow-[0_4px_16px_rgba(0,0,0,0.06)] bg-white cursor-pointer flex flex-col justify-between min-h-[110px]"
                >
                  <Star className="absolute bottom-2 right-2 w-12 h-12 text-[#FFC20E]/5 pointer-events-none" />
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFC20E] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FFC20E]"></span>
                      </span>
                      <span className="text-[12px] font-bold text-[#1A1A1A]">暗黑潜力</span>
                    </div>
                    <span className="text-[9px] bg-[#FFF9E6] text-[#FF6A00] font-bold px-1.5 py-0.5 rounded-full scale-90 origin-right">低试高约</span>
                  </div>
                  <span className="text-[11px] text-[#666666] block mt-2 leading-relaxed">
                    成交极佳缺曝光。应设计引流或优质文案拓客。
                  </span>
                  <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-dashed border-[#EEEEEE]">
                    <span className="text-[10px] text-[#FF6A00] font-bold flex items-center gap-0.5">派券提效 &gt;</span>
                    <span className="text-[10px] font-bold text-[#FF6A00] bg-[#FFF9E6] px-2 py-0.5 rounded-[8px] font-mono border border-[#FFEBA6]/30">
                      {getQuadrantStyles("low-high").length}款
                    </span>
                  </div>
                </div>

                {/* Quad 4: Low Trial Low Conversion */}
                <div
                  id="quad-low-low"
                  onClick={() => setShowQuadrantModalState("low-low")}
                  className="relative overflow-hidden p-4 rounded-[16px] border border-[#EEEEEE] transition-all duration-300 hover:scale-[1.02] hover:border-[#FFC20E]/70 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] shadow-[0_4px_16px_rgba(0,0,0,0.06)] bg-white cursor-pointer flex flex-col justify-between min-h-[110px]"
                >
                  <X className="absolute bottom-2 right-2 w-12 h-12 text-[#FF6A00]/5 pointer-events-none" />
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6A00] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF6A00]"></span>
                      </span>
                      <span className="text-[12px] font-bold text-[#1A1A1A]">冷门调整</span>
                    </div>
                    <span className="text-[9px] bg-[#FFF9E6] text-[#FF6A00] font-bold px-1.5 py-0.5 rounded-full scale-90 origin-right">低试低约</span>
                  </div>
                  <span className="text-[11px] text-[#666666] block mt-2 leading-relaxed">
                    缺乏点击与转化。需下架换新或特惠清仓。
                  </span>
                  <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-dashed border-[#EEEEEE]">
                    <span className="text-[10px] text-[#FF6A00] font-bold flex items-center gap-0.5">批量管理 &gt;</span>
                    <span className="text-[10px] font-bold text-[#FF6A00] bg-[#FFF9E6] px-2 py-0.5 rounded-[8px] font-mono border border-[#FFEBA6]/30">
                      {getQuadrantStyles("low-low").length}款
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Trend Insights: Missing Styles in Store */}
            {missingStyles.length > 0 && (
              <div className="bg-[#FFF9E6] border border-[#FFEBA6]/60 rounded-[16px] p-5 flex flex-col gap-3 font-sans shrink-0 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4.5 h-4.5 text-[#FF6A00] fill-[#FFC20E]/40 animate-pulse" />
                    <h3 className="text-[14px] font-bold text-[#1A1A1A]">AI 品类缺失补足推荐：抢占周边红利</h3>
                  </div>
                  <AIBadge />
                </div>

                <p className="text-[12px] text-[#666666] leading-relaxed">
                  AI 每日抓取周边商圈美发美甲搜索热词，发现您的款式库中有以下流量红利断层，推荐补齐：
                </p>

                <div className="flex flex-col gap-3">
                  {missingStyles.map((item) => (
                    <div key={item.id} className="bg-white rounded-[12px] p-4 border border-[#EEEEEE] flex flex-col gap-2 shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:border-[#FFC20E]/40 transition-all">
                      <div className="flex justify-between items-start gap-1 font-sans">
                        <div>
                          <span className="text-[13px] font-bold text-[#1A1A1A] block">{item.name}</span>
                          <span className="text-[10px] text-[#FF6A00] font-bold font-mono mt-0.5 block">近期商圈热度赞起 {item.trend}</span>
                        </div>
                        <span className="text-[9px] px-2 py-0.5 bg-[#FFF9E6] text-[#FF6A00] font-bold rounded-full border border-[#FFEBA6]/30">商机高潜</span>
                      </div>

                      <p className="text-[11px] text-[#666666] leading-relaxed">{item.description}</p>

                      <div className="flex justify-between items-center mt-1 pt-2.5 border-t border-dashed border-[#EEEEEE] font-sans">
                        <span className="text-[11px] text-[#999999]">预计溢价建议 ¥{item.draftPrice} </span>
                        <button
                          id={`add-missing-${item.id}`}
                          onClick={() => handleAddMissingStyle(item)}
                          className="text-[11px] font-bold bg-[#FF6A00] hover:bg-[#E65F00] text-white px-3.5 py-1.5 rounded-[12px] transition-all active:scale-95 shadow-sm cursor-pointer border-0"
                        >
                          一键录入并同步为AR试戴
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================== */}
        {/* 二、 选项卡 2: 款式管理                     */}
        {/* ========================================== */}
        {activeSubView === "management" && (
          <div className="flex flex-col gap-3 transition-all duration-300 font-sans">
            <div className="flex items-center justify-between px-1 py-1 bg-transparent">
              <button
                id="batch-edit-btn"
                onClick={() => {
                  // Instantly open quadrant low-low for bulk action simulation
                  setShowQuadrantModalState("low-low");
                  alert("💡 已经为您开启「冷门调整」象限，您可直接在弹出象限列表里，勾选款式进行一键批量下架或批量改价优化！");
                }}
                className="text-xs font-bold px-4 py-2.5 bg-[#1A1A1A] border border-[#1A1A1A] text-white rounded-[12px] hover:bg-[#333333] transition-all active:scale-95 cursor-pointer shadow-sm shrink-0"
              >
                款式批量管理
              </button>
              <span className="text-[11px] text-[#666666] bg-[#FFFFFF] border border-[#EEEEEE] px-2.5 py-1.5 rounded-[12px] font-mono font-bold shadow-sm">
                在线款式: {activeStyles.length} 款
              </span>
            </div>

            {/* 🔍 款式搜索栏 */}
            <div className="px-1 shrink-0 relative">
              <input
                type="text"
                placeholder="搜索款式名称/风格/标签..."
                value={styleSearchQuery}
                onChange={(e) => setStyleSearchQuery(e.target.value)}
                className="w-full text-xs bg-white border border-[#EEEEEE] rounded-[12px] pl-9 pr-8 py-2.5 text-[#1A1A1A] focus:border-[#FFC20E] font-sans focus:outline-none"
              />
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#999999]">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              {styleSearchQuery && (
                <button
                  type="button"
                  onClick={() => setStyleSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#1A1A1A] p-1 text-[11px] font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* 💊 Original Filter Capsules Row - Overhauled to 4 compact icon pills in 1 row */}
            <div className="grid grid-cols-4 gap-1.5 py-1.5 shrink-0 select-none">
              {[
                { key: "全部", label: "全部", icon: LayoutGrid, count: activeStyles.length, activeColor: "bg-[#FFC20E] border-[#FFC20E] text-[#1A1A1A]", normalColor: "bg-white border-[#EEEEEE] text-[#666666] hover:bg-[#F7F7F7]", iconColor: "text-[#999999]" },
                { key: "热销款", label: "热销", icon: Flame, count: activeStyles.filter(s => s.appointments > 80 && s.riskLevel !== "高风险").length, activeColor: "bg-[#FF6A00] border-[#FF6A00] text-white", normalColor: "bg-[#FFF9E6] border-[#FFEBA6] text-[#FF6A00] hover:bg-[#FFF5D1]", iconColor: "text-[#FF6A00]" },
                { key: "冷门款", label: "冷门", icon: TrendingDown, count: activeStyles.filter(s => s.appointments <= 80 && s.riskLevel !== "高风险").length, activeColor: "bg-[#666666] border-[#666666] text-white", normalColor: "bg-white border-[#EEEEEE] text-[#666666] hover:bg-[#F7F7F7]", iconColor: "text-[#999999]" },
                { key: "高风险", label: "高危", icon: AlertTriangle, count: activeStyles.filter(s => s.riskLevel === "高风险" || s.rating <= 3.5).length, activeColor: "bg-rose-500 border-rose-500 text-white", normalColor: "bg-rose-50 border-rose-100 text-rose-600 hover:bg-rose-100/50", iconColor: "text-rose-500" },
              ].map((item) => {
                const IconComponent = item.icon;
                const isActive = activeFilter === item.key;
                return (
                  <button
                    key={item.key}
                    id={`filter-tab-${item.key}`}
                    onClick={() => setActiveFilter(item.key)}
                    className={`flex items-center justify-center gap-1 py-1.5 px-0.5 rounded-full border transition-all duration-200 active:scale-95 cursor-pointer shadow-sm ${
                      isActive ? item.activeColor : item.normalColor
                    }`}
                  >
                    <IconComponent className={`w-3.5 h-3.5 shrink-0 transition-colors ${isActive ? "text-white" : item.iconColor}`} />
                    <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
                    <span className={`text-[9px] font-mono leading-none font-bold px-1.5 py-0.5 rounded-full ${isActive ? "bg-black/10 text-inherit" : "bg-[#F7F7F7] text-[#666666]"}`}>
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 📋 Styles List - Perfectly Structured Cards */}
            <div className="flex flex-col gap-3.5 mt-1">
              {loading ? (
                <div className="text-center py-10 text-xs text-[#999999]">正在同步美团/点评商户库款式资产...</div>
              ) : filteredStyles.length > 0 ? (
                filteredStyles.map((style) => {
                  const currentPrice = localPrices[style.id] || style.price;
                  const isPromoted = promotedStyleIds.includes(style.id);
                  return (
                    <div
                      id={`style-full-card-${style.id}`}
                      key={style.id}
                      className={`bg-white rounded-[16px] p-4.5 border transition-all hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${
                        isPromoted ? "border-[#FF6A00] bg-[#FFF9E6]/20 shadow-[0_4px_16px_rgba(0,0,0,0.06)]" : "border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
                      }`}
                    >
                      {/* Main row */}
                      <div className="flex gap-4 items-start">
                        {/* Left image 3:4 */}
                        <div
                          onClick={() => handleViewStyleDetailsAndTrack(style)}
                          className="aspect-[3/4] w-[105px] bg-[#F7F7F7] rounded-[12px] overflow-hidden shrink-0 cursor-pointer relative group border border-[#EEEEEE]"
                        >
                          <img
                            src={style.image}
                            alt={style.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-[10px] text-white bg-black/60 px-3 py-1 rounded-full font-bold">查看详情</span>
                          </div>
                        </div>

                        {/* Right text layout */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch font-sans">
                          <div>
                            <div className="flex justify-between items-start gap-1">
                              <h3
                                onClick={() => handleViewStyleDetailsAndTrack(style)}
                                className="font-bold text-sm text-[#1A1A1A] hover:text-[#FF6A00] cursor-pointer line-clamp-1 flex items-center gap-1.5"
                              >
                                {style.name}
                                {isPromoted && (
                                  <span className="text-[9px] bg-[#FF6A00] text-white px-1.5 py-0.5 rounded-full font-bold shrink-0">
                                    主推中
                                  </span>
                                )}
                              </h3>
                              {/* Secondary actions popup */}
                              <button
                                id={`style-actions-${style.id}`}
                                onClick={() => handleFetchMarketingCopy(style)}
                                className="p-1.5 text-[#999999] hover:text-[#FF6A00] hover:bg-[#FFF9E6] rounded-[10px] transition-all shrink-0 cursor-pointer"
                                title="AI 一键种草营销"
                              >
                                <MessageSquare className="w-4.5 h-4.5 text-[#666666]" />
                              </button>
                            </div>

                            <div className="flex items-baseline gap-1 mt-1 pb-1 font-sans">
                              <span className="text-[11.5px] text-[#666666]">美团参考价 </span>
                              <span className="text-base font-bold text-[#1A1A1A] font-mono">¥{currentPrice}</span>
                              <span className="text-[10px] text-[#999999] font-bold">起</span>
                            </div>

                            <div className="flex gap-1 flex-wrap mt-2 select-none">
                              <span className="text-[10px] bg-[#F7F7F7] px-2 py-0.5 rounded-[8px] text-[#666666] font-semibold flex items-center gap-1 border border-[#EEEEEE]">
                                <span>曝光</span>
                                <strong className="font-mono text-[#1A1A1A] font-extrabold">{style.clicks}</strong>
                              </span>
                              <span className="text-[10px] bg-[#F7F7F7] px-2 py-0.5 rounded-[8px] text-[#666666] font-semibold flex items-center gap-1 border border-[#EEEEEE]">
                                <span>预约</span>
                                <strong className="font-mono text-[#1A1A1A] font-extrabold">{style.appointments}</strong>
                              </span>
                            </div>
                          </div>

                          {/* Rating or safety label */}
                          <div className="flex justify-between items-center pt-3.5 border-t border-dashed border-[#EEEEEE] mt-1.5">
                            <div className="flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 text-[#FFC20E] fill-[#FFC20E]" />
                              <span className="text-[11px] font-bold text-[#666666]">AI 评分: <strong className="font-mono text-[#1A1A1A] text-xs">{style.rating}</strong></span>
                            </div>

                            {/* Capsule badge based on danger or quality */}
                            <span className={`text-[10px] px-2.5 py-0.5 rounded-[8px] font-bold ${
                              style.riskLevel === "高风险"
                                ? "bg-rose-50 text-rose-600 border border-rose-100"
                                : style.appointments > 100
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                : "bg-[#FFF9E6] text-[#FF6A00] border border-[#FFEBA6]/60"
                            }`}>
                              {style.riskLevel === "高风险" ? "⚠️ 高危客诉款" : style.appointments > 100 ? "🌟 核心常青树" : "🔥 周新爆款"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Suggestions block */}
                      {style.aiRecommendation && (
                        <div className="bg-[#FFF9E6]/50 border-l-4 border-l-[#FF6A00] rounded-r-[12px] pl-3.5 pr-2 py-2.5 flex gap-2.5 items-start mt-3">
                          <Sparkles className="w-3.5 h-3.5 text-[#FF6A00] fill-[#FFC20E]/40 flex-shrink-0 animate-pulse mt-0.5" />
                          <div className="flex-1 flex flex-col gap-2">
                            <div className="text-[11.5px] leading-relaxed text-[#1A1A1A]">
                              <strong className="text-[#FF6A00]">AI 提效建议:</strong> <span className="text-[#666666]">{style.aiRecommendation}</span>
                            </div>
                            <div className="flex justify-end">
                              <button
                                id={`gen-gb-btn-${style.id}`}
                                onClick={() => {
                                  setSelectedStyleForWorkbench(style);
                                  setWorkbenchActivityName(`${style.name}美团超省特色套餐`);
                                  setWorkbenchPrice(`${Math.round(style.price * 0.75)}`);
                                  setWorkbenchPeriod("周一至周日（全天通用）");
                                  setWorkbenchTarget(`${style.skinTone}、喜爱${style.styleStyle}风格群`);
                                  setWorkbenchBasis(style.aiRecommendation || "基于门店公域点击热度与款式利润黄金区间自动生成，一键发布能极大提升近郊圈粉率。");
                                  setIsEditingWorkbench(false);
                                  setShowWorkbenchModal(true);
                                  useUserActionStore.getState().recordAction({
                                    type: "click",
                                    target: `款式管理: 一键同步美团团购 (点击打开AI决策工作台) - 款式: ${style.name}`
                                  });
                                }}
                                className="text-[11px] font-bold text-white bg-[#FF6A00] hover:bg-[#E65F00] transition-all px-3.5 py-1.5 rounded-[12px] shadow-sm cursor-pointer border-0"
                              >
                                一键同步美团团购
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="bg-white rounded-[16px] p-10 border border-[#EEEEEE] text-center flex flex-col items-center justify-center gap-3 font-sans">
                  <Smartphone className="w-12 h-12 text-[#999999] opacity-40 stroke-1" />
                  <p className="font-bold text-[#1A1A1A] text-base">此分类暂时为空</p>
                  <p className="text-xs text-[#999999]">未触发该标签类型的款式资产瑕疵或高危提示。</p>
                  <button
                    id="upload-guideline-btn"
                    onClick={() => setShowUploadModal(true)}
                    className="text-xs font-bold bg-[#FFC20E] text-[#1A1A1A] px-4 py-2 rounded-full hover:bg-[#FFC20E]/85 transition-all shadow-sm cursor-pointer border-0"
                  >
                    拍照上传第一副美甲
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 🚀 Docked Rounded Floating Button FOR adding styles (ONLY visible in management section) */}
      {activeSubView === "management" && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-[340px] px-1 shrink-0 animate-in slide-in-from-bottom-5 duration-300">
          <button
            id="docked-upload-btn"
            onClick={() => {
              setShowUploadModal(true);
              handleSimulatePhoto();
            }}
            className="w-full py-3.5 rounded-full ai-glow-btn text-text-on-primary font-black text-[14px] shadow-lg hover:scale-102 hover:opacity-95 active:scale-95 transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
          >
            <Camera className="w-5 h-5 fill-text-on-primary" />
            <span>上传款式</span>
          </button>
        </div>
      )}

      {/* ========================================================== */}
      {/* 📋 MODAL Overlay: 完整的分类/排行榜页面 popup             */}
      {/* ========================================================== */}
      {showRankingsModal && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 page-enter">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full max-h-[85vh] overflow-y-auto shadow-xl border border-neutral-100 flex flex-col gap-4 relative animate-in zoom-in-95 duration-150 animate-duration-150 font-sans">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-2 shrink-0">
              <div className="flex items-center gap-1.5 text-brand-orange">
                <Sparkles className="w-4 h-4 fill-brand-yellow animate-pulse" />
              </div>
              <button
                onClick={() => setShowRankingsModal(false)}
                className="w-6.5 h-6.5 rounded-full bg-neutral-50 hover:bg-neutral-100 hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-text-placeholder" />
              </button>
            </div>

            {/* TAB Switches */}
            <div className="flex bg-neutral-100 p-1 rounded-xl">
              <button
                onClick={() => setRankingActiveTab("hot")}
                className={`flex-1 py-2 text-xs font-bold text-center rounded-lg transition-all cursor-pointer ${
                  rankingActiveTab === "hot"
                    ? "bg-white text-brand-orange shadow-2xs"
                    : "text-text-secondary"
                }`}
              >
                🔥 爆款趋势榜
              </button>
              <button
                onClick={() => setRankingActiveTab("cold")}
                className={`flex-1 py-2 text-xs font-bold text-center rounded-lg transition-all cursor-pointer ${
                  rankingActiveTab === "cold"
                    ? "bg-white text-rose-600 shadow-2xs"
                    : "text-text-secondary"
                }`}
              >
                ⚠️ 冷门预警榜
              </button>
            </div>

            <p className="text-[10.5px] text-text-placeholder leading-relaxed">
              {rankingActiveTab === "hot" 
                ? "依据美团最新展现热度与试戴行为进行多维演算推荐："
                : "近一周大盘流量触顶但实拍成交断层的预警款式建议："}
            </p>

            {/* 10 Items List representing Ranking List */}
            <div className="flex flex-col max-h-[50vh] overflow-y-auto pr-1">
              {rankingActiveTab === "hot" ? (
                // POPULATING HOT LIST (TOP 10)
                [...activeStyles]
                  .sort((a, b) => b.clicks - a.clicks)
                  .slice(0, 10)
                  .map((item, index) => {
                    const rank = index + 1;
                    const growth = hotGrowthRates[index] || `+${Math.max(10, 80 - index * 6)}%`;
                    const label = hotTrendLabels[index] || "潜力增长";
                    const isPromoted = promotedStyleIds.includes(item.id);
                    return (
                      <div key={item.id} className="py-2.5 border-b border-neutral-50 last:border-b-0 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span className={`w-5.5 h-5.5 rounded-full text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${
                            rank === 1 ? "bg-amber-500 text-white" : rank === 2 ? "bg-slate-400 text-white" : rank === 3 ? "bg-orange-400 text-white" : "bg-neutral-50 text-text-secondary"
                          }`}>
                            {rank}
                          </span>
                          <img src={item.image} className="w-9 h-9 object-cover rounded-lg shrink-0 border border-neutral-100 shadow-3xs" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-[11.5px] font-bold text-text-primary truncate">{item.name}</span>
                            <span className="text-[9.5px] text-[#047857] font-bold flex items-center gap-1 mt-0.5">
                              增速 {growth} · <span className="text-[8.5px] opacity-80">{label}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handlePromoteStyle(item.id, item.name)}
                            className={`text-[9.5px] font-bold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                              isPromoted
                                ? "bg-brand-orange text-white border-brand-orange"
                                : "bg-white text-text-secondary border-neutral-200 hover:bg-neutral-50"
                            }`}
                          >
                            {isPromoted ? "已被主推" : "主推"}
                          </button>
                        </div>
                      </div>
                    );
                  })
              ) : (
                // POPULATING COLD LIST (TOP 10)
                [...activeStyles]
                  .sort((a, b) => a.clicks - b.clicks)
                  .slice(0, 10)
                  .map((item, index) => {
                    const rank = index + 1;
                    const decline = coldDeclineRates[index] || `↓${Math.max(2, 20 - index * 2)}%`;
                    const label = coldAdviceTags[index] || "暂无预警";
                    return (
                      <div key={item.id} className="py-2.5 border-b border-neutral-50 last:border-b-0 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span className={`w-5.5 h-5.5 rounded-full text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${
                            rank === 1 ? "bg-red-500 text-white" : rank === 2 ? "bg-slate-400 text-white" : rank === 3 ? "bg-orange-400 text-white" : "bg-neutral-50 text-text-secondary"
                          }`}>
                            {rank}
                          </span>
                          <img src={item.image} className="w-9 h-9 object-cover rounded-lg shrink-0 border border-neutral-100 shadow-3xs" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-[11.5px] font-bold text-text-primary truncate">{item.name}</span>
                            <span className="text-[9.5px] text-red-650 font-bold flex items-center gap-1 mt-0.5">
                              跌幅 {decline} · <span className="bg-amber-50 text-[#B45309] font-medium px-1 rounded-sm text-[8px]">{label}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleOptimizeStyle(item)}
                            className="text-[9.5px] font-bold px-2.5 py-1 bg-white text-brand-orange border border-brand-yellow/30 rounded-full hover:bg-[#FFFDF9] hover:border-brand-orange/45 cursor-pointer active:scale-95 transition-all font-black text-center"
                          >
                            降价
                          </button>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 📋 MODAL Overlay: 四象限子页面与批量处理 (Quadrant Popup)   */}
      {/* ========================================================== */}
      {showQuadrantModalState !== null && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 page-enter">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full max-h-[85vh] overflow-y-auto shadow-xl border border-neutral-100 flex flex-col gap-4 relative animate-in zoom-in-95 duration-150 animate-duration-150 font-sans">
            <div className={`flex justify-between items-center border-b border-neutral-100 pb-2 shrink-0 ${showQuadrantModalState === "low-low" ? "justify-end" : ""}`}>
              {showQuadrantModalState !== "low-low" && (
                <div className="flex items-center gap-1.5 text-brand-orange">
                  <Award className="w-4 h-4 text-brand-orange" />
                  <span className="font-black text-sm text-text-primary">
                    {showQuadrantModalState === "high-high" && "爆款主力 ｜ 数据精细化详情"}
                    {showQuadrantModalState === "high-low" && "高热待转化 ｜ 数据精细化详情"}
                    {showQuadrantModalState === "low-high" && "暗黑潜力 ｜ 数据精细化详情"}
                  </span>
                </div>
              )}
              <button
                onClick={() => {
                  setShowQuadrantModalState(null);
                  setSelectedQuadStyleIds([]);
                }}
                className="w-6.5 h-6.5 rounded-full bg-neutral-50 hover:bg-neutral-100 hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-text-placeholder" />
              </button>
            </div>

            {showQuadrantModalState !== "low-low" && (
              <div className="bg-amber-50 rounded-2xl p-3 border border-amber-100 text-xs text-amber-900 leading-relaxed">
                {showQuadrantModalState === "high-high" && "🎉 爆款主力区：试戴高且成交率优。可点击主推以绑定商铺黄金推荐展示列。"}
                {showQuadrantModalState === "high-low" && "💡 建议执行 “批量改价”：曝光试戴多但在买单转化停滞，下发满减卡券或拼团必成大器。"}
                {showQuadrantModalState === "low-high" && "📈 建议提高公域曝光：成交率极好，仅仅缺乏首页展现。应生成优质小红书文案进行广宣！"}
              </div>
            )}

            {/* Quadrant Sort Options */}
            <div className="flex justify-between items-center text-xs text-text-secondary border-b border-neutral-100 pb-2">
              <span className="font-bold text-text-primary">批量管理列表</span>
              <div className="flex gap-1 bg-neutral-100 p-0.5 rounded-lg text-[10px]">
                <button
                  onClick={() => setQuadrantSortBy("clicks")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer font-bold ${quadrantSortBy === "clicks" ? "bg-white text-text-primary shadow-3xs" : "text-text-placeholder hover:text-text-secondary"}`}
                >
                  试戴量
                </button>
                <button
                  onClick={() => setQuadrantSortBy("appointments")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer font-bold ${quadrantSortBy === "appointments" ? "bg-white text-text-primary shadow-3xs" : "text-text-placeholder hover:text-text-secondary"}`}
                >
                  预约数
                </button>
              </div>
            </div>

            {/* Items with Checklist */}
            <div className="flex flex-col gap-2 max-h-[35vh] overflow-y-auto pr-1">
              {activeQuadrantStyles.length === 0 ? (
                <div className="text-center py-8 text-xs text-text-placeholder font-medium">
                  本象限当前没有款式数据。
                </div>
              ) : (
                [...activeQuadrantStyles]
                  .sort((a, b) => {
                    if (quadrantSortBy === "clicks") return b.clicks - a.clicks;
                    return b.appointments - a.appointments;
                  })
                  .map((style) => {
                    const price = localPrices[style.id] || style.price;
                    const isSelected = selectedQuadStyleIds.includes(style.id);
                    return (
                      <div
                        key={style.id}
                        onClick={() => toggleQuadSelection(style.id)}
                        className={`flex items-center gap-3 p-2.5 bg-white rounded-2xl border cursor-pointer hover:bg-neutral-50/50 transition-colors ${
                          isSelected ? "border-brand-orange bg-[#FFFDF9]" : "border-neutral-100"
                        }`}
                      >
                        {/* Selector Checkbox */}
                        <div className="shrink-0">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                            isSelected ? "bg-brand-orange border-brand-orange text-white" : "border-neutral-300 bg-white"
                          }`}>
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </div>

                        {/* Summary info */}
                        <img src={style.image} className="w-9 h-9 object-cover rounded-lg border border-neutral-100 shrink-0 shadow-3xs" />
                        <div className="flex-1 min-w-0">
                          <span className="text-[11.5px] font-bold text-text-primary block truncate">{style.name}</span>
                          <span className="text-[9.5px] text-[#666] block font-mono mt-0.5">
                            试戴: {style.clicks}次 ｜ 预约: {style.appointments}次 ｜ 现价: ¥{price}
                          </span>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>

            {/* Batch actions block */}
            <div className="flex flex-col gap-2.5 mt-2 bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100 shrink-0">
              <div className="flex justify-between items-center text-[11px] text-text-secondary">
                <span>已选中: <strong className="text-brand-orange text-xs font-black">{selectedQuadStyleIds.length}</strong> 个款式</span>
                {selectedQuadStyleIds.length > 0 && (
                  <button
                    onClick={() => setSelectedQuadStyleIds([])}
                    className="text-brand-orange hover:underline font-bold transition-all"
                  >
                    取消全选
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  disabled={selectedQuadStyleIds.length === 0}
                  onClick={handleQuadBatchDiscount}
                  className={`py-2.5 text-xs font-black text-white text-center rounded-full transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    selectedQuadStyleIds.length > 0
                      ? "bg-brand-orange hover:bg-orange-600 shadow-3xs active:scale-95"
                      : "bg-neutral-250 text-text-placeholder cursor-not-allowed"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 fill-white" />
                  批量降价 ¥20
                </button>
                <button
                  disabled={selectedQuadStyleIds.length === 0}
                  onClick={handleQuadBatchDelist}
                  className={`py-2.5 text-xs font-black text-white text-center rounded-full transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    selectedQuadStyleIds.length > 0
                      ? "bg-neutral-900 hover:bg-black shadow-3xs active:scale-95"
                      : "bg-neutral-250 text-text-placeholder cursor-not-allowed"
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-white" />
                  批量一键下架
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 🌌 Modal 1: Details and Big Picture representation        */}
      {/* ========================================================== */}
      {showDetailsModal && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 page-enter">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-md flex flex-col gap-4 border border-border-light overflow-y-auto max-h-[85vh] font-sans">
            <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-gray-100">
              <img src={showDetailsModal.image} alt={showDetailsModal.name} className="w-full h-full object-cover" />
              <button
                id="close-big-pic-modal"
                onClick={() => setShowDetailsModal(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 active:scale-95 transition-all font-bold text-sm"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-xs text-white px-3 py-1 rounded-xl text-xs font-medium">
                试戴热度 🌟 {showDetailsModal.clicks}人次
              </div>
            </div>

            <div className="flex flex-col gap-1.5 mt-1">
              <h3 className="font-bold text-lg text-text-primary">{showDetailsModal.name}</h3>
              <p className="text-xs text-text-secondary leading-relaxed font-sans mt-1">
                适配说明：{showDetailsModal.nailShape}甲型效果更佳，强烈推荐【{showDetailsModal.skinTone}】人群尝试，风格诠释倾向于 【{showDetailsModal.styleStyle}】。
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="bg-gray-50 rounded-xl p-2.5 text-center">
                <span className="text-[10px] text-text-placeholder block">AI 推荐评分</span>
                <span className="text-base font-bold text-text-primary font-mono">{showDetailsModal.rating} / 5.0</span>
              </div>
              <div className="bg-gray-50 rounded-xl p-2.5 text-center">
                <span className="text-[10px] text-text-placeholder block">美团点评预约数</span>
                <span className="text-base font-bold text-brand-orange font-mono">{showDetailsModal.appointments} 单</span>
              </div>
            </div>

            <button
              id="details-ok-btn"
              onClick={() => setShowDetailsModal(null)}
              className="w-full py-2.5 rounded-full bg-text-primary text-white text-xs font-semibold hover:bg-brand-orange transition-all cursor-pointer"
            >
              我知道了
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 🌌 Modal 2: AI种草营销 Copywriter                         */}
      {/* ========================================================== */}
      {marketingStyle && (
        <div className="absolute inset-0 z-50 bg-[#1a1a1a]/50 backdrop-blur-xs flex items-center justify-center p-4 page-enter">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-md flex flex-col gap-4 border border-border-light relative font-sans">
            <div className="flex justify-between items-center border-b border-border-light pb-3">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-brand-orange fill-brand-yellow animate-pulse" />
                <h3 className="font-semibold text-sm text-text-primary">AI 点评/小红书自动种草文案</h3>
              </div>
              <span className="text-[11px] font-bold text-brand-orange">✨ 娜娜美甲专属</span>
            </div>

            <div className="flex gap-2.5 p-2 bg-gray-50 rounded-xl">
              <img src={marketingStyle.image} className="w-10 h-10 object-cover rounded-md" />
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-xs font-bold text-text-primary truncate">{marketingStyle.name}</span>
                <span className="text-[10px] text-text-placeholder">一键导出供美团社群、大众点评、小红书使用</span>
              </div>
            </div>

            {marketingLoading ? (
              <div className="py-12 flex flex-col items-center gap-2 text-center">
                <RefreshCw className="w-6 h-6 text-brand-orange animate-spin" />
                <span className="text-xs text-text-secondary font-medium">智能文案构思中...</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <textarea
                  id="marketing-text-area"
                  readOnly
                  value={marketingCopy}
                  className="w-full text-xs text-text-primary leading-relaxed bg-amber-50/20 border border-brand-yellow/20 rounded-xl p-3 h-48 focus:outline-none resize-none font-sans"
                />
                <button
                  id="copy-text-btn"
                  onClick={() => {
                    navigator.clipboard.writeText(marketingCopy);
                    alert("🎉 复制成功！您可以直接发至美团商户社群、微信营销群或大众点评，小红书进行爆发引流！");
                    setMarketingStyle(null);
                  }}
                  className="w-full py-2.5 rounded-full bg-gradient-to-r from-brand-yellow to-brand-orange text-xs font-semibold text-text-on-primary flex items-center justify-center gap-1.5 shadow-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>复制优质文案，直接引流</span>
                </button>
              </div>
            )}

            <button
              id="cancel-marketing-btn"
              onClick={() => setMarketingStyle(null)}
              className="w-full text-center py-2 text-xs font-semibold text-text-secondary hover:text-brand-orange cursor-pointer"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 🌌 Modal 3: Upload with detailed step by step workflow    */}
      {/* ========================================================== */}
      {showUploadModal && (
        <div className="absolute inset-0 z-50 bg-[#1a1a1a]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto page-enter">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-md flex flex-col gap-4 border border-border-light my-8">
            <div className="flex justify-between items-center">
              <span className="text-base font-semibold text-text-primary">📷 美甲款式 AI 上新录入</span>
              <button
                id="close-upload-form-btn"
                onClick={() => {
                  setShowUploadModal(false);
                  setAnalyzedData(null);
                  setShowAssetCreation(false);
                }}
                className="text-sm font-bold text-text-secondary hover:text-brand-orange cursor-pointer"
              >
                关闭
              </button>
            </div>

            {/* Simulating picture upload */}
            <div className="relative aspect-[4/3] w-full rounded-2xl bg-[#FAFAFA] border-2 border-dashed border-border-light flex flex-col items-center justify-center gap-2 overflow-hidden">
              {formImage ? (
                <>
                  <img src={formImage} className="w-full h-full object-cover" />
                  <button
                    id="re-simulate-photo-btn"
                    onClick={handleSimulatePhoto}
                    className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full font-semibold hover:bg-black/80 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>更换图片</span>
                  </button>
                </>
              ) : (
                <div onClick={handleSimulatePhoto} className="cursor-pointer flex flex-col items-center justify-center p-4 text-center">
                  <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-brand-orange mb-1 shadow-sm animate-bounce">
                    <Camera className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-semibold text-text-primary">点击模拟从手机相册/相机拍摄</span>
                  <span className="text-[10px] text-text-placeholder mt-1 font-sans">支持 JPEG, PNG 款式原图尺寸</span>
                </div>
              )}
            </div>

            {/* Input Details */}
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-text-secondary font-medium tracking-wide">款式名称 (必填)</label>
                <input
                  id="form-style-name"
                  type="text"
                  placeholder="如: 玫瑰水钻晶莹法式"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full border border-border-light rounded-xl px-3 py-2 text-sm mt-1 focus:border-brand-yellow font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs text-text-secondary font-medium">预设价格 (元)</label>
                  <input
                    id="form-style-price"
                    type="number"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full border border-border-light rounded-xl px-3 py-2 text-sm mt-1 focus:border-brand-yellow font-sans"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-secondary font-medium">选色</label>
                  <input
                    id="form-style-color"
                    type="text"
                    placeholder="如: 冰透裸粉"
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value)}
                    className="w-full border border-border-light rounded-xl px-3 py-2 text-sm mt-1 focus:border-brand-yellow font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-text-secondary font-medium">创意描述/客群特长</label>
                <textarea
                  id="form-style-desc"
                  placeholder="如: 高订琥珀色配合微闪云母片，显得手指极其修长..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full border border-border-light rounded-xl px-3 py-2 text-xs mt-1 h-14 resize-none focus:border-brand-yellow font-sans"
                />
              </div>
            </div>

            {/* AI Core Interaction Screen block */}
            {!analyzedData ? (
              <button
                id="ai-label-trigger-btn"
                onClick={handleTriggerAIAnalysis}
                disabled={aiAnalyzing}
                className="w-full py-3 rounded-full ai-glow-btn text-text-on-primary font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>{aiAnalyzing ? "AI 智能打标评分中..." : "✨ AI 智能打标、评级、写推荐"}</span>
              </button>
            ) : (
              <div className="bg-amber-50/35 border border-brand-yellow/30 rounded-2xl p-3 flex flex-col gap-3 font-sans">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-brand-orange fill-brand-yellow" />
                    <span className="text-xs font-bold text-text-primary">AI 云脑自动打标签结果</span>
                  </div>
                  <AIBadge />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white p-2 rounded-lg">
                    <span className="text-[10px] text-text-secondary block">适合肤色</span>
                    <span className="font-bold text-text-primary mt-1 block">{analyzedData.skinTone}</span>
                  </div>
                  <div className="bg-white p-2 rounded-lg">
                    <span className="text-[10px] text-text-secondary block">推荐甲型</span>
                    <span className="font-bold text-text-primary mt-1 block">{analyzedData.nailShape}</span>
                  </div>
                  <div className="bg-white p-2 rounded-lg">
                    <span className="text-[10px] text-text-secondary block">风格倾向</span>
                    <span className="font-bold text-text-primary mt-1 block">{analyzedData.styleStyle}</span>
                  </div>
                  <div className="bg-white p-2 rounded-lg">
                    <span className="text-[10px] text-text-secondary block">安全评级</span>
                    <span className={`font-bold mt-1 block ${analyzedData.riskLevel === "高风险" ? "text-brand-error" : "text-brand-success"}`}>
                      {analyzedData.riskLevel}
                    </span>
                  </div>
                </div>

                {/* Tags preview */}
                <div className="flex flex-wrap gap-1.5">
                  {analyzedData.tags.map((tag: string, index: number) => (
                    <span key={index} className="bg-white text-brand-orange border border-brand-yellow/10 font-medium text-[10px] px-2 py-0.5 rounded-full shadow-xs">
                      #{tag}
                    </span>
                  ))}
                </div>

                {/* Recommendation proposal */}
                <div className="bg-white/80 p-2.5 rounded-xl border border-dashed border-brand-yellow/40">
                  <p className="text-[11px] text-text-secondary leading-relaxed">{analyzedData.aiRecommendation}</p>
                </div>

                {/* Asset creation triggers */}
                {!showAssetCreation ? (
                  <button
                    id="asset-creation-trigger-btn"
                    onClick={handleGenerateAsset}
                    className="w-full py-2 bg-text-primary text-white hover:bg-brand-orange text-xs font-semibold rounded-full active:scale-95 transition-all shadow-sm cursor-pointer"
                  >
                    一键转化试戴资产 (AR 智能拟真)
                  </button>
                ) : (
                  <div className="flex flex-col gap-1.5 mt-1">
                    <div className="flex justify-between items-center text-[10px] font-semibold text-text-secondary">
                      <span>AR 微晶三维光影拟真试戴片</span>
                      <span>{generationProgress}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-brand-yellow to-brand-orange transition-all duration-300"
                        style={{ width: `${generationProgress}%` }}
                      />
                    </div>
                    {generationProgress === 100 && (
                      <p className="text-[10px] text-brand-success font-semibold text-center mt-1 flex items-center justify-center gap-0.5">
                        <Check className="w-3.5 h-3.5" />
                        试戴光影资产绑定大功告成！
                      </p>
                    )}
                  </div>
                )}

                {showAssetCreation && generationProgress === 100 && (
                  <button
                    id="confirm-upload-asset-btn"
                    onClick={handleFinalAdd}
                    className="w-full py-3 bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold rounded-full active:scale-95 transition-all shadow-md animate-bounce mt-2 cursor-pointer"
                  >
                    大功告成 ｜ 自动收录到款式库
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 📊 INTERACTIVE POPUP MODAL: AI 决策方案工作台 */}
      {/* ========================================================== */}
      {showWorkbenchModal && selectedStyleForWorkbench && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 min-h-0 page-enter animate-in fade-in zoom-in-95 duration-150">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full max-h-[90vh] overflow-y-auto shadow-xl border border-amber-400 flex flex-col gap-4 relative">
            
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
                className="w-6.5 h-6.5 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-text-placeholder" />
              </button>
            </div>

            {/* Form list fields */}
            <div className="flex flex-col gap-3 font-sans text-xs">
              <p className="text-[11px] text-text-secondary leading-relaxed">
                当前载入待审核策略：<strong className="text-brand-orange">{selectedStyleForWorkbench.name}一键同步团购</strong>。确认后方案将自动分发，并发布在美团/大众点评线上网店：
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
                {workbenchBasis}
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-100 shrink-0">
              <button
                onClick={() => setIsEditingWorkbench(!isEditingWorkbench)}
                className={`py-2 px-1 rounded-xl font-bold text-xs border cursor-pointer ${
                  isEditingWorkbench
                    ? "bg-brand-orange text-white border-brand-orange"
                    : "bg-white hover:bg-neutral-50 text-text-secondary border-border-light"
                }`}
              >
                {isEditingWorkbench ? "Save 保存" : "📝 修改配置"}
              </button>

              <button
                onClick={() => {
                  onGenerateGroupBuy(selectedStyleForWorkbench.id);
                  setShowWorkbenchModal(false);
                  alert(`🎉 “${workbenchActivityName}”已采纳并一键同步发布到您的大众点评及美团线上店，进入实时流量拉新获客状态！`);
                }}
                className="py-2 px-1 rounded-xl font-bold text-xs bg-gradient-to-r from-brand-yellow to-brand-orange text-white shadow-sm hover:opacity-95 text-center cursor-pointer animate-pulse"
              >
                🚀 采纳并发布
              </button>
            </div>
            
            <button
              onClick={() => {
                setShowWorkbenchModal(false);
                alert("方案已放入草稿箱，您可以随时再度通过点击进行参数配置。");
              }}
              className="w-full py-1.5 text-[10.5px] text-center text-text-placeholder hover:text-text-secondary shrink-0 font-medium cursor-pointer"
            >
              暂不采纳，放弃发布
            </button>
          </div>
        </div>
      )}

      {/* AI loading page wrapper */}
      {aiAnalyzing && <AILoadingOverlay message="美团 AI 智能云脑正在联结，自动提取视觉要素标签中..." />}
    </div>
  );
};
