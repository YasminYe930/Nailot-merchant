/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Home, Sparkles, Sliders, User, Loader2, CheckCircle, Smartphone, Bot } from "lucide-react";
import { StyleItem, Technician, TodoTask, GroupBuyDeal, DashboardData } from "./types";
import { HomeView } from "./components/views/HomeView";
import { StylesView } from "./components/views/StylesView";
import { NailAIView } from "./components/views/NailAIView";
import { OperationsView } from "./components/views/OperationsView";
import { ProfileView } from "./components/views/ProfileView";
import { AIAssistant } from "./components/AIAssistant";
import { useUserActionStore } from "./stores/userActionStore";

export default function App() {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [stylesList, setStylesList] = useState<StyleItem[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [groupbuysList, setGroupbuysList] = useState<GroupBuyDeal[]>([]);

  const [loadingDashboard, setLoadingDashboard] = useState<boolean>(true);
  const [loadingStyles, setLoadingStyles] = useState<boolean>(true);
  const [loadingTech, setLoadingTech] = useState<boolean>(true);
  const [loadingGb, setLoadingGb] = useState<boolean>(true);

  // States for overall app helpers
  const [selectedStyle, setSelectedStyle] = useState<StyleItem | null>(null);
  const [nailAIPopupOpen, setNailAIPopupOpen] = useState<boolean>(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState<boolean>(false);

  // 🔄 Load All API States From Server at startup
  const fetchDashboard = async () => {
    setLoadingDashboard(true);
    try {
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      if (res.ok && data.success) {
        setDashboardData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDashboard(false);
    }
  };

  const fetchStyles = async () => {
    setLoadingStyles(true);
    try {
      const res = await fetch("/api/styles");
      const data = await res.json();
      if (data.success) {
        setStylesList(data.styles);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStyles(false);
    }
  };

  const fetchTechnicians = async () => {
    setLoadingTech(true);
    try {
      const res = await fetch("/api/technicians");
      const data = await res.json();
      if (data.success) {
        setTechnicians(data.technicians);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTech(false);
    }
  };

  const fetchGroupbuys = async () => {
    setLoadingGb(true);
    try {
      const res = await fetch("/api/groupbuys");
      const data = await res.json();
      if (data.success) {
        setGroupbuysList(data.groupbuys);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingGb(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchStyles();
    fetchTechnicians();
    fetchGroupbuys();
  }, []);

  const handleRefreshData = () => {
    fetchDashboard();
    fetchStyles();
    fetchTechnicians();
    fetchGroupbuys();
  };

  // Resolve todo item and update states
  const handleResolveTodo = async (id: string) => {
    try {
      const res = await fetch("/api/todos/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.success) {
        // Optimistically update dashboard todos state
        if (dashboardData) {
          setDashboardData({
            ...dashboardData,
            todos: data.todos,
            stats: {
              ...dashboardData.stats,
              pendingTodos: data.todos.length
            }
          });
        }
        alert("🎉 待办问题已解决并安全归档！反馈已上载美团商盟大盘。");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add styles via UI
  const handleAddStyle = async (newStyle: any) => {
    try {
      const res = await fetch("/api/styles/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStyle)
      });
      const data = await res.json();
      if (data.success) {
        setStylesList(data.styles);
        // Also refresh dashboard hot items so the new one matches
        fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Generate Groupbuy pricing details
  const handleGenerateGroupBuy = async (styleId: string) => {
    try {
      const res = await fetch("/api/groupbuys/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ styleId })
      });
      const data = await res.json();
      if (data.success) {
        setGroupbuysList(data.groupbuys);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Technician busy status
  const handleToggleTech = async (id: string) => {
    try {
      const res = await fetch("/api/technicians/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.success) {
        setTechnicians(data.technicians);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add Technician with custom form entry
  const handleAddTech = async (name: string, specialty: string) => {
    try {
      const res = await fetch("/api/technicians/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, specialty })
      });
      const data = await res.json();
      if (data.success) {
        setTechnicians(data.technicians);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Navigate to specific tab helper
  const handleNavigateToTab = (tabIndex: number) => {
    if (tabIndex === 2) {
      setNailAIPopupOpen(true);
      return;
    }
    setActiveTab(tabIndex);
    const tabNames = ["主页", "款式", "Nail AI", "运营", "设置"];
    const pageName = tabNames[tabIndex] || "主页";
    useUserActionStore.getState().recordPageVisit(pageName);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Quick select style for full inspect popover
  const handleSelectStyle = (style: StyleItem) => {
    setSelectedStyle(style);
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 0:
        return (
          <HomeView
            data={dashboardData}
            loading={loadingDashboard}
            onRefresh={handleRefreshData}
            onNavigateToTab={handleNavigateToTab}
            onSelectStyle={handleSelectStyle}
            onResolveTodo={handleResolveTodo}
            onOpenAiAssistant={() => setNailAIPopupOpen(true)} // Opens the AI partner popup
          />
        );
      case 1:
        return (
          <StylesView
            styles={stylesList}
            loading={loadingStyles}
            onRefresh={handleRefreshData}
            onSelectStyle={handleSelectStyle}
            onAddStyle={handleAddStyle}
            onGenerateGroupBuy={handleGenerateGroupBuy}
          />
        );
      case 2:
        return null; // Nail AI is handled as a floating popup overlay now!
      case 3:
        return (
          <OperationsView
            styles={stylesList}
            groupbuys={groupbuysList}
            loading={loadingGb}
            onGenerateGroupBuy={handleGenerateGroupBuy}
            onRefreshGroupBuys={fetchGroupbuys}
          />
        );
      case 4:
        return (
          <ProfileView
            technicians={technicians}
            loading={loadingTech}
            onToggleStatus={handleToggleTech}
            onAddTechnician={handleAddTech}
          />
        );
      default:
        return null;
    }
  };

  // Device Framing Mock: ensures beautiful 375px/412px safe frame centered on desktop with high-quality SaaS backdrop
  return (
    <div className="h-[100dvh] md:h-auto md:min-h-screen bg-neutral-900/5 text-text-primary antialiased flex items-center justify-center py-0 md:py-8 px-0 sm:px-4 overflow-hidden md:overflow-visible">
      
      {/* Absolute Beautiful Desktop SaaS Backdrop Deco */}
      <div className="fixed inset-0 -z-50 bg-[#F4F4F5] pointer-events-none hidden md:block">
        <div className="absolute top-10 left-[12%] w-[320px] h-[320px] bg-[#FFC20E]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-[15%] right-[15%] w-[400px] h-[400px] bg-[#FF6A00]/5 rounded-full blur-3xl" />
      </div>

      {/* Main SaaS Platform Frame (Desktop Framing mimicking actual premium mobile view) */}
      <div 
        style={{ transform: "translate3d(0, 0, 0)" }}
        className="w-full max-w-md h-[100dvh] md:h-[840px] md:max-h-[92vh] bg-[#F7F7F7] md:rounded-[40px] shadow-sm md:shadow-md flex flex-col relative overflow-hidden md:border-8 md:border-neutral-900/90 [content-visibility:auto]"
      >
        
        {/* Simulating phone status bar (exclusive decorative element for premium OS feel) */}
        <div className="hidden md:flex justify-between items-center px-6 pt-3 pb-2 text-[10px] font-mono tracking-wider text-text-placeholder font-medium select-none bg-[#F7F7F7]">
          <span>MEITUAN NAIL AI v1.2</span>
          <div className="w-20 h-4.5 bg-neutral-200/50 rounded-full mx-auto" />
          <span>15:23 Z</span>
        </div>

        {/* Main UI Content Container (No scrolling here, individual views handle scrolling to keep modals perfectly fixed) */}
        <div className="flex-1 flex flex-col relative select-none min-h-0 min-w-0">
          {renderActiveView()}
        </div>

        {/* 📱 Bottom Navigation Bar (Tab Bar) - Engineered for perfect baseline alignment and high visibility */}
        <nav
          id="global-bottom-tabbar"
          className="h-[68px] bg-transparent flex justify-around items-end shrink-0 z-30 relative select-none"
        >
          {/* 🎨 Premium Seamless Curved Base Backdrop */}
          <div className="absolute bottom-0 inset-x-0 h-[56px] -z-10 flex select-none pointer-events-none">
            {/* Left Wing */}
            <div className="flex-1 bg-white border-t border-[#EEEEEE] shadow-[0_-4px_16px_rgba(0,0,0,0.02)]" />
            
            {/* Curved Cup Cradle Notch */}
            <div className="w-[110px] h-[56px] relative overflow-visible shrink-0">
              <svg className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[110px] h-[68px]" viewBox="0 0 110 68" fill="none" preserveAspectRatio="none">
                <path 
                  d="M 0,12 L 10,12 C 22,12 28,42 55,42 C 82,42 88,12 100,12 L 110,12 L 110,68 L 0,68 Z" 
                  fill="white" 
                />
                <path 
                  d="M 0,12 L 10,12 C 22,12 28,42 55,42 C 82,42 88,12 100,12 L 110,12" 
                  stroke="#EEEEEE" 
                  strokeWidth="1" 
                />
              </svg>
            </div>

            {/* Right Wing */}
            <div className="flex-1 bg-white border-t border-[#EEEEEE] shadow-[0_-4px_16px_rgba(0,0,0,0.02)]" />
          </div>

          {/* Tab 1 */}
          <button
            id="tab-btn-home"
            onClick={() => handleNavigateToTab(0)}
            className="flex-1 h-[56px] flex flex-col justify-center items-center gap-1 transition-all active:scale-95 group focus:outline-none cursor-pointer pb-1"
          >
            <Home className={`w-5 h-5 transition-transform group-hover:scale-105 ${activeTab === 0 ? "text-[#FF6A00]" : "text-[#999999]"}`} />
            <span className={`text-[11px] font-sans font-semibold tracking-wide leading-none ${activeTab === 0 ? "text-[#FF6A00] font-bold" : "text-[#999999]"}`}>
              首页
            </span>
          </button>

          {/* Tab 2 */}
          <button
            id="tab-btn-styles"
            onClick={() => handleNavigateToTab(1)}
            className="flex-1 h-[56px] flex flex-col justify-center items-center gap-1 transition-all active:scale-95 group focus:outline-none cursor-pointer pb-1"
          >
            <Sparkles className={`w-5 h-5 transition-transform group-hover:scale-105 ${activeTab === 1 ? "text-[#FF6A00]" : "text-[#999999]"}`} />
            <span className={`text-[11px] font-sans font-semibold tracking-wide leading-none ${activeTab === 1 ? "text-[#FF6A00] font-bold" : "text-[#999999]"}`}>
              款式
            </span>
          </button>

          {/* Tab 3 - Elevated Center Button */}
          <div className="flex-1 h-[56px] flex flex-col justify-end items-center gap-1 relative select-none pb-1">
            <button
              id="tab-btn-nailai"
              onClick={() => setNailAIPopupOpen(true)}
              className="absolute -top-4 w-[52px] h-[52px] rounded-full flex items-center justify-center transition-all duration-300 group focus:outline-none border-2 border-white bg-[#FFC20E] text-[#1A1A1A] cursor-pointer shadow-[0_4px_16px_rgba(255,194,14,0.3)] hover:shadow-[0_8px_24px_rgba(255,194,14,0.4)] active:scale-95 z-40"
            >
              <Bot className="w-6 h-6 text-[#1A1A1A] transition-transform group-hover:scale-110" />
            </button>
            <span className="text-[11px] font-sans font-bold tracking-wide select-none text-[#FF6A00] leading-none mb-0.5">
              Nail AI
            </span>
          </div>

          {/* Tab 4 */}
          <button
            id="tab-btn-operations"
            onClick={() => handleNavigateToTab(3)}
            className="flex-1 h-[56px] flex flex-col justify-center items-center gap-1 transition-all active:scale-95 group focus:outline-none cursor-pointer pb-1"
          >
            <Sliders className={`w-5 h-5 transition-transform group-hover:scale-105 ${activeTab === 3 ? "text-[#FF6A00]" : "text-[#999999]"}`} />
            <span className={`text-[11px] font-sans font-semibold tracking-wide leading-none ${activeTab === 3 ? "text-[#FF6A00] font-bold" : "text-[#999999]"}`}>
              运营
            </span>
          </button>

          {/* Tab 5 */}
          <button
            id="tab-btn-profile"
            onClick={() => handleNavigateToTab(4)}
            className="flex-1 h-[56px] flex flex-col justify-center items-center gap-1 transition-all active:scale-95 group focus:outline-none cursor-pointer pb-1"
          >
            <User className={`w-5 h-5 transition-transform group-hover:scale-105 ${activeTab === 4 ? "text-[#FF6A00]" : "text-[#999999]"}`} />
            <span className={`text-[11px] font-sans font-semibold tracking-wide leading-none ${activeTab === 4 ? "text-[#FF6A00] font-bold" : "text-[#999999]"}`}>
              我的
            </span>
          </button>
        </nav>

        {/* Floating Style Inspect Modal helper backing */}
        {selectedStyle && (
          <div className="fixed inset-0 z-50 bg-[#1a1a1a]/40 backdrop-blur-xs flex items-center justify-center p-4 page-enter">
            <div className="bg-white rounded-[16px] p-5 max-w-sm w-full shadow-[0_8px_24px_rgba(0,0,0,0.08)] flex flex-col gap-4 border border-[#EEEEEE] overflow-y-auto max-h-[85vh]">
              <div className="relative aspect-[3/4] w-full rounded-[12px] overflow-hidden bg-[#F7F7F7]">
                <img src={selectedStyle.image} alt={selectedStyle.name} className="w-full h-full object-cover" />
                <button
                  id="close-selected-style-modal"
                  onClick={() => setSelectedStyle(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white font-bold flex items-center justify-center text-sm border-0"
                >
                  ✕
                </button>
                <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-xs text-white px-3 py-1 rounded-full text-xs font-semibold">
                  试戴热度 🌟 {selectedStyle.clicks}人次
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-bold text-lg text-[#1A1A1A]">{selectedStyle.name}</h3>
                <p className="text-xs text-[#666666] leading-relaxed font-sans">
                  色彩偏好：{selectedStyle.styleStyle} ｜ 皮推荐：{selectedStyle.skinTone} ｜ 推荐甲型：{selectedStyle.nailShape}。
                </p>
              </div>

              <div className="bg-[#FFF9E6] p-3 rounded-[12px] border border-[#FFEBA6]/50">
                <p className="text-xs text-[#FF6A00] leading-relaxed font-medium">{selectedStyle.aiRecommendation}</p>
              </div>

              <button
                id="style-ok-modal-btn"
                onClick={() => setSelectedStyle(null)}
                className="w-full py-2.5 rounded-[12px] bg-[#1A1A1A] text-white hover:bg-[#FF6A00] text-xs font-bold transition-all border-0"
              >
                我知道了
              </button>
            </div>
          </div>
        )}

        {/* 💬 Sliding Nail AI Proactive Dialog Popup */}
        <NailAIView
          isOpen={nailAIPopupOpen}
          onClose={() => setNailAIPopupOpen(false)}
        />
      </div>
    </div>
  );
}
