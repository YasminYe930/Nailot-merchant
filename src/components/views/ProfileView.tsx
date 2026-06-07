import React, { useState } from "react";
import { 
  User, Clipboard, Settings, Users, Bell, FileText, CheckCircle, 
  Shield, ArrowRight, Star, Plus, ShieldCheck, Power, Landmark, 
  Smartphone, ToggleLeft, ToggleRight, ArrowLeft, Trash2, Edit3, 
  Key, Phone, Check, RefreshCw, Send, Sparkles, Building, Camera, 
  Laptop, Clock, ShieldX, CheckCircle2, ChevronRight, Save, Store
} from "lucide-react";
import { Technician } from "../../types";
import { AIBadge } from "../AIElements";
import { useUserActionStore } from "../../stores/userActionStore";

interface ProfileViewProps {
  technicians: Technician[];
  loading: boolean;
  onToggleStatus: (id: string) => void;
  onAddTechnician: (name: string, specialty: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  technicians,
  loading,
  onToggleStatus,
  onAddTechnician
}) => {
  // Navigation State
  const [expandedProfileView, setExpandedProfileView] = useState<"none" | "ai" | "devices" | "store" | "employees" | "privacy">("none");

  // Profile Information Local States
  const [profileName, setProfileName] = useState<string>("娜娜（美团总控主理人）");
  const [profileNickname, setProfileNickname] = useState<string>("主理人娜娜");
  const [roleTag, setRoleTag] = useState<string>("老板");
  const [storeName, setStoreName] = useState<string>("娜娜美甲美睫工作室 (美团总店)");
  const [bindPhone, setBindPhone] = useState<string>("138****8888");
  const [profileAvatar, setProfileAvatar] = useState<string>("💅");
  const [profileBio, setProfileBio] = useState<string>("专业高奢定制、光影晕染，用心设计每一个指尖艺术。");
  const [securityScore, setSecurityScore] = useState<number>(85); // 85 -> medium-strong
  const [twoFactorAuth, setTwoFactorAuth] = useState<boolean>(true);

  // Edit Phone Mode
  const [isChangingPhone, setIsChangingPhone] = useState<boolean>(false);
  const [tempPhoneInput, setTempPhoneInput] = useState<string>("");

  // Edit Profile Form State
  const [showEditForm, setShowEditForm] = useState<boolean>(false);
  const [formName, setFormName] = useState<string>(profileName);
  const [formNickname, setFormNickname] = useState<string>(profileNickname);
  const [formAvatar, setFormAvatar] = useState<string>(profileAvatar);
  const [formBio, setFormBio] = useState<string>(profileBio);

  // Switch Stores States
  const [showStoreSwitcher, setShowStoreSwitcher] = useState<boolean>(false);
  const storesList = [
    { id: "store-1", name: "娜娜美甲美睫工作室 (南京东路美团总店)", role: "老板", active: true },
    { id: "store-2", name: "娜娜日系美甲沙龙 (静安寺旗舰分店)", role: "合伙人", active: false },
    { id: "store-3", name: "微晶美睫光影馆 (徐汇滨江概念店)", role: "店长级运营", active: false }
  ];

  // AI Config Subpage States
  const [aiAssistantEnabled, setAiAssistantEnabled] = useState<boolean>(true);
  const [aiDiscountLimit, setAiDiscountLimit] = useState<number>(75); // limit is 7.5折
  const [aiRuleSet, setAiRuleSet] = useState({
    autoPrice: true,
    autoAudit: false,
    autoClassify: true,
    alertSms: true,
    alertWechat: true
  });

  // Device Management State
  const [deviceList, setDeviceList] = useState([
    { id: "dev-1", name: "Apple MacBook Pro 14' M3", ip: "220.181.108.77", location: "上海市黄浦区", time: "当前在线 - 本台设备", current: true },
    { id: "dev-2", name: "iPad Pro 11' (娜娜工作iPad)", ip: "114.247.50.12", location: "上海市徐汇区", time: "3小时前活动", current: false },
    { id: "dev-3", name: "iPhone 15 Pro Max (娜娜私人手机)", ip: "117.136.8.94", location: "浦东新区", time: "昨日 18:24 活动", current: false }
  ]);

  // Store Detail States
  const [storeAddress, setStoreAddress] = useState<string>("上海市黄浦区南京东路382号百联大厦5层");
  const [storeCategory, setStoreCategory] = useState<string>("专业美甲美睫 / 皮肤健色管理");
  const [storeStatus, setStoreStatus] = useState<"normal" | "closed" | "holiday">("normal");
  const [storeHours, setStoreHours] = useState<string>("10:00 - 22:00");
  const [storePhotos, setStorePhotos] = useState<string[]>([
    "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=300&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=300&auto=format&fit=crop&q=80"
  ]);
  const [premiumServices, setPremiumServices] = useState({
    amenities: true,
    aftercare: true,
    disinfection: true,
    consultation: true
  });

  // Employee Custom State (Inside subpage)
  const [employeeLevels, setEmployeeLevels] = useState<Record<string, string>>({
    "1": "艺术总监",
    "2": "高级资深顾问",
    "3": "首席炫彩画师"
  });
  const [editingTechId, setEditingTechId] = useState<string | null>(null);
  const [editingLevelInput, setEditingLevelInput] = useState<string>("");

  // Add new Tech Form states
  const [newTechName, setNewTechName] = useState<string>("");
  const [newTechSpecialty, setNewTechSpecialty] = useState<string>("");
  const [showAddTechForm, setShowAddTechForm] = useState<boolean>(false);

  // Local state for interactive logs inside employees subpage
  const [localOperationLogs, setLocalOperationLogs] = useState([
    { id: "log-1", user: "娜娜主理人", time: "14:25", event: "通过 AI 上架了款式【珊瑚碎钻冰透猫眼】", tag: "款式增设" },
    { id: "log-2", user: "系统AI代理", time: "11:10", event: "今日已通过云排期自动向媛媛发送卡到期提醒", tag: "AI 触达" },
    { id: "log-3", user: "阿诗技师", time: "09:30", event: "修改了当日排班饱和度预警阈值", tag: "状态同步" }
  ]);

  // Handle Save Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileName(formName);
    setProfileNickname(formNickname);
    setProfileAvatar(formAvatar);
    setProfileBio(formBio);
    setShowEditForm(false);
    useUserActionStore.getState().recordAction({
      type: "click",
      target: "我的-个人资料: 保存修改账户信息",
      metadata: { name: formName, nickname: formNickname, bio: formBio }
    });
  };

  // Handle Swap Phone
  const handleSwapPhone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempPhoneInput || tempPhoneInput.length < 11) {
      alert("请输入正确的11位合法移动手机号");
      return;
    }
    const masked = tempPhoneInput.slice(0, 3) + "****" + tempPhoneInput.slice(7);
    setBindPhone(masked);
    setIsChangingPhone(false);
    setTempPhoneInput("");
    useUserActionStore.getState().recordAction({
      type: "click",
      target: "我的-账户安全: 变更绑定手机号",
      metadata: { newPhone: masked }
    });
    alert(`🎉 手机号已成功换绑为: ${masked}，原卡关联商户通、微信提示服务已同步。`);
  };

  // Handle Simulate Kick Device
  const handleKickDevice = (id: string, name: string) => {
    if (window.confirm(`确定要强制将该终端 [${name}] 从当前商户安全系统强制下线并销毁临时会话Token吗？`)) {
      setDeviceList(deviceList.filter(d => d.id !== id));
      useUserActionStore.getState().recordAction({
        type: "click",
        target: `我的-设备管理: 强退终端[${name}]`
      });
      alert(`已强制推送踢出命令至该离网设备。设备 [${name}] 已安全脱退。`);
    }
  };

  // Handle Add Technician Locally
  const handleAddNewTech = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTechName) {
      alert("请填写美甲师尊称");
      return;
    }
    useUserActionStore.getState().recordAction({
      type: "click",
      target: `我的-员工管理: 添加并签约新美甲顾问[${newTechName}]`
    });
    
    // Call the parent props handler
    onAddTechnician(newTechName, newTechSpecialty || "定制全能/款式复刻");
    
    // Append a log locally
    const newLog = {
      id: "log-" + Date.now(),
      user: "娜娜主理人",
      time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
      event: `签约并上架了新高级技师【${newTechName}】到美团顾问看板`,
      tag: "团队扩容"
    };
    setLocalOperationLogs([newLog, ...localOperationLogs]);
    
    setNewTechName("");
    setNewTechSpecialty("");
    setShowAddTechForm(false);
    alert(`🎉 美甲顾问 "${newTechName}" 已成功收录，自动上线美团。`);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 relative w-full h-full">
      
      {/* 1. MAIN PROFILE VIEW */}
      {expandedProfileView === "none" && (
        <div className="flex-1 overflow-y-auto px-4.5 pt-4 pb-24 flex flex-col gap-5 no-scrollbar page-enter">
          
          {/* Logo & Info Block */}
          <div className="bg-white rounded-[16px] p-5 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col gap-4 text-center items-center">
            <div className="relative">
              <div className="w-[88px] h-[88px] rounded-full ring-4 ring-[#FFC20E]/10 overflow-hidden bg-[#F7F7F7] flex items-center justify-center border-2 border-white cursor-pointer hover:scale-105 transition-transform">
                <span className="text-4.5xl">{profileAvatar}</span>
              </div>
              <div className="absolute bottom-0 right-0 bg-[#FF6A00] p-1 rounded-full border-2 border-white w-5 h-5 flex items-center justify-center">
                <Check className="w-3 h-3 text-white stroke-[3.5]" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <div className="flex items-center gap-1.5 justify-center">
                <h2 className="text-base font-bold text-[#1A1A1A] tracking-tight">{profileName}</h2>
                <span className="text-[10px] bg-[#FFF9E6] text-[#FF6A00] border border-[#FFEBA6]/50 font-black px-2 py-0.5 rounded-full">
                  {roleTag}
                </span>
              </div>
              <p className="text-xs text-[#666666] leading-relaxed font-sans">{profileBio}</p>
              
              <div className="mt-2.5 bg-[#F7F7F7] p-3 rounded-[12px] border border-[#EEEEEE] flex flex-col gap-2 w-full text-left text-xs font-sans">
                {/* Store Name with Switching options */}
                <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-2">
                  <div className="flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                    <span className="font-semibold text-[#1A1A1A] truncate">{storeName}</span>
                  </div>
                  <button 
                    onClick={() => {
                      setShowStoreSwitcher(!showStoreSwitcher);
                      useUserActionStore.getState().recordAction({ type: "click", target: "我的-账户总览: 展开切换门店选择器" });
                    }}
                    className="text-xs font-semibold text-[#FF6A00] hover:underline shrink-0"
                  >
                    {showStoreSwitcher ? "折叠" : "切换门店 >"}
                  </button>
                </div>

                {/* Simulated Store Switch List */}
                {showStoreSwitcher && (
                  <div className="bg-white p-2 border border-[#EEEEEE] rounded-[12px] flex flex-col gap-1.5 my-1.5 animate-enter">
                    <span className="text-[10px] text-[#999999] font-semibold">🏢 多店经营一键无感切换:</span>
                    {storesList.map(st => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setStoreName(st.name);
                          setRoleTag(st.role);
                          setShowStoreSwitcher(false);
                          useUserActionStore.getState().recordAction({
                            type: "click",
                            target: `我的-账户总览: 切换工作门店至[${st.name}]`
                          });
                          alert(`已为您无感切换工作大盘至：\n${st.name}\n对应AI托管数据已同步刷新。`);
                        }}
                        className={`text-xs p-2 rounded-[12px] text-left flex justify-between items-center transition-all ${
                          st.name === storeName ? "bg-[#FFF9E6] text-[#FF6A00] border border-[#FFEBA6]/50 font-semibold" : "bg-[#F7F7F7] hover:bg-[#EEEEEE] text-[#666666] border border-[#EEEEEE]"
                        }`}
                      >
                        <span className="truncate pr-1">● {st.name}</span>
                        <span className="text-[10px] bg-[#EEEEEE] text-[#666666] shrink-0 px-1 py-0.2 rounded font-semibold">{st.role}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Masked Phone with Swap Phone form */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#999999] shrink-0" />
                    <span className="text-[#666666] font-medium">绑定手机：{bindPhone}</span>
                  </div>
                  <button 
                    onClick={() => {
                      setIsChangingPhone(!isChangingPhone);
                      setTempPhoneInput("");
                    }}
                    className="text-xs font-semibold text-[#FF6A00] hover:underline shrink-0"
                  >
                    更换绑定
                  </button>
                </div>

                {/* Inline Change Phone Form */}
                {isChangingPhone && (
                  <form onSubmit={handleSwapPhone} className="bg-white p-3 border border-dashed border-[#FFC20E] rounded-[12px] flex flex-col gap-2 mt-1.5 animate-enter">
                    <span className="text-[10px] text-[#FF6A00] font-semibold">验证更换主账号手机号:</span>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        maxLength={11}
                        placeholder="请输入11位新大陆手机号"
                        value={tempPhoneInput}
                        onChange={(e) => setTempPhoneInput(e.target.value.replace(/\D/g, ""))}
                        className="flex-1 bg-[#F7F7F7] border border-[#EEEEEE] rounded-[12px] px-2 py-1 text-xs focus:outline-none focus:border-[#FFC20E] font-mono"
                      />
                      <button 
                        type="submit"
                        className="bg-[#1A1A1A] hover:bg-[#FF6A00] px-3 py-1 text-white text-xs font-semibold rounded-[12px] shrink-0 transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-1 border-0"
                      >
                        <Check className="w-3 h-3" />
                        <span>验证</span>
                      </button>
                      <button 
                        type="button"
                        onClick={() => setIsChangingPhone(false)}
                        className="bg-[#EEEEEE] px-2 py-1 text-[#666666] text-xs font-semibold rounded-[12px] shrink-0 border-0"
                      >
                        取消
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <div className="flex gap-2 w-full mt-1">
              <button
                onClick={() => setShowEditForm(!showEditForm)}
                className="flex-1 py-2.5 border border-[#EEEEEE] text-xs font-semibold text-[#666666] rounded-[12px] hover:bg-[#F7F7F7] active:scale-98 transition-all flex items-center justify-center gap-1 cursor-pointer bg-white"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#999999]" />
                <span>编辑基本账户信息</span>
              </button>
            </div>

            {/* Profile Quick Edit Section */}
            {showEditForm && (
              <form onSubmit={handleSaveProfile} className="w-full bg-[#F7F7F7] p-4 border border-[#EEEEEE] rounded-[16px] flex flex-col gap-3 mt-1.5 animate-enter text-left">
                <span className="text-xs font-semibold text-[#1A1A1A] border-b border-[#EEEEEE] pb-1.5 flex items-center gap-1">
                  <Edit3 className="w-3.5 h-3.5 text-[#FF6A00]" />
                  <span>修改基本账户表单</span>
                </span>
                
                <div className="grid grid-cols-2 gap-3 text-xs font-sans">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-[#666666]">主理人称谓</label>
                    <input
                      type="text"
                      className="bg-white border border-[#EEEEEE] rounded-[12px] px-2.5 py-1.5 focus:border-[#FFC20E] focus:outline-none font-medium text-xs"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1 pb-1">
                    <label className="font-semibold text-[#666666]">展示昵称</label>
                    <input
                      type="text"
                      className="bg-white border border-[#EEEEEE] rounded-[12px] px-2.5 py-1.5 focus:border-[#FFC20E] focus:outline-none font-medium text-xs"
                      value={formNickname}
                      onChange={(e) => setFormNickname(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 text-xs">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-[#666666]">头像标志 (Emoji)</label>
                    <div className="flex gap-2 font-sans text-base">
                      {["💅", "👑", "💖", "💄", "🌸", "✨"].map(em => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setFormAvatar(em)}
                          className={`w-8 h-8 rounded-[12px] flex items-center justify-center border transition-all ${
                            formAvatar === em ? "bg-[#FFF9E6] text-[#FF6A00] border-[#FFC20E] shadow-[0_4px_16px_rgba(0,0,0,0.06)]" : "bg-white hover:bg-[#F7F7F7] border-[#EEEEEE]"
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-[#666666]">美睫美甲定制沙龙签名</label>
                    <textarea
                      className="bg-white border border-[#EEEEEE] rounded-[12px] px-2.5 py-1.5 focus:border-[#FFC20E] focus:outline-none font-sans font-medium text-xs resize-none"
                      rows={2}
                      value={formBio}
                      onChange={(e) => setFormBio(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-2 font-sans pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#1A1A1A] hover:bg-[#FF6A00] text-white font-semibold text-xs rounded-[12px] flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer border-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>保存更新信息</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEditForm(false)}
                    className="px-4 py-2 border border-[#EEEEEE] rounded-[12px] text-[#666666] text-xs hover:bg-[#EEEEEE] transition-colors bg-white font-sans"
                  >
                    取消
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Account Safety Rating Card */}
          <div className="bg-white rounded-[16px] p-4 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col gap-3 font-sans">
            <div className="flex justify-between items-center pb-2.5 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4.5 h-4.5 text-emerald-600 animate-pulse" />
                <span className="text-xs font-semibold text-[#1A1A1A]">账户云端安全评级</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-semibold text-[#FF6A00] bg-[#FFF9E6] px-2 py-0.5 rounded-full border border-[#FFEBA6]/30">
                <span>评分：{securityScore}分</span>
                <span>(安全)</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 bg-[#F7F7F7] rounded-full h-2 overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: `${securityScore}%` }} />
              </div>
              <span className="text-[10px] font-semibold text-emerald-700 shrink-0 font-sans">强级保护中</span>
            </div>

            <p className="text-xs text-[#666666] leading-relaxed bg-[#F7F7F7] p-2.5 rounded-[12px] border border-[#EEEEEE]">
              💡 提升建议: {twoFactorAuth ? "暂无高危风险。您可以保持开启【谷歌二次会话认证】，守护款式原创度敏感资产。" : "建议立即开启 AI 策略二次身份验证，防护误触款价大折扣区间。"}
            </p>

            <div className="flex justify-between items-center text-xs font-semibold text-[#666666] pt-1">
              <span className="flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-[#999999]" />
                <span>开启设备2FA二次验证</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setTwoFactorAuth(!twoFactorAuth);
                  setSecurityScore(twoFactorAuth ? 70 : 85);
                  useUserActionStore.getState().recordAction({
                    type: "click",
                    target: `我的-安全等级: 切换2FA二次校验为[${!twoFactorAuth}]`
                  });
                }}
                className="focus:outline-none bg-transparent border-0"
              >
                {twoFactorAuth ? (
                  <ToggleRight className="w-10 h-7 text-emerald-600 fill-emerald-100" />
                ) : (
                  <ToggleLeft className="w-10 h-7 text-[#999999]" />
                )}
              </button>
            </div>
          </div>

          {/* 5 click sub views menu options */}
          <div className="flex flex-col gap-2 bg-white rounded-[16px] p-2 border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)] font-sans">
            <span className="text-[10px] text-[#999999] font-black pt-1 pb-1.5 px-2 border-b border-[#EEEEEE] mb-1 block">
              ⚙️ MERCHANDISER SYSTEM PRESETS / 系统安全预设:
            </span>

            {/* Sub-card 1: AI Config button */}
            <button
              onClick={() => {
                setExpandedProfileView("ai");
                useUserActionStore.getState().recordAction({ type: "click", target: "我的-主菜单: 打开AI配置副页" });
              }}
              className="p-3 text-left hover:bg-[#F7F7F7] rounded-[12px] transition-all cursor-pointer flex justify-between items-center group active:bg-[#F7F7F7] border-0"
            >
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 bg-[#FFF9E6] text-[#FF6A00] rounded-[12px] flex items-center justify-center">
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col-reverse items-start">
                  <span className="text-[10px] text-[#999999] mt-0.5">控制周中议价大促范围、触达模式</span>
                  <span className="text-xs font-semibold text-[#1A1A1A]">⚡ AI 助手高级策略参数</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#999999] group-hover:text-[#FF6A00] transition-colors" />
            </button>

            {/* Sub-card 2: Login Device button */}
            <button
              onClick={() => {
                setExpandedProfileView("devices");
                useUserActionStore.getState().recordAction({ type: "click", target: "我的-主菜单: 打开设备副页" });
              }}
              className="p-3 text-left hover:bg-[#F7F7F7] rounded-[12px] transition-all cursor-pointer flex justify-between items-center group active:bg-[#F7F7F7] border-0"
            >
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 bg-[#F0FDF4] text-[#16A34A] rounded-[12px] flex items-center justify-center">
                  <Laptop className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col-reverse items-start font-sans">
                  <span className="text-[10px] text-[#999999] mt-0.5">查看当前全省分店终端活动日志</span>
                  <span className="text-xs font-semibold text-[#1A1A1A]">📋 登入设备及安全审计</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#999999] group-hover:text-[#16A34A] transition-colors" />
            </button>

            {/* Sub-card 3: Store Info Base button */}
            <button
              onClick={() => {
                setExpandedProfileView("store");
                useUserActionStore.getState().recordAction({ type: "click", target: "我的-主菜单: 打开店铺基础资质页" });
              }}
              className="p-3 text-left hover:bg-[#F7F7F7] rounded-[12px] transition-all cursor-pointer flex justify-between items-center group active:bg-[#F7F7F7] border-0"
            >
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 bg-[#FFF9E6] text-[#FF6A00] rounded-[12px] flex items-center justify-center">
                  <Building className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col-reverse items-start">
                  <span className="text-[10px] text-[#999999] mt-0.5">地址、品类、营业状态照片管理</span>
                  <span className="text-xs font-semibold text-[#1A1A1A]">🏡 店铺主体基础资质</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#999999] group-hover:text-[#FF6A00] transition-colors" />
            </button>

            {/* Sub-card 4: Employees list view & role audits */}
            <button
              onClick={() => {
                setExpandedProfileView("employees");
                useUserActionStore.getState().recordAction({ type: "click", target: "我的-主菜单: 打开员工资质页" });
              }}
              className="p-3 text-left hover:bg-[#F7F7F7] rounded-[12px] transition-all cursor-pointer flex justify-between items-center group active:bg-[#F7F7F7] border-0"
            >
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 bg-[#F0FDF4] text-[#16A34A] rounded-[12px] flex items-center justify-center">
                  <Users className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col-reverse items-start">
                  <span className="text-[10px] text-[#999999] mt-0.5">当前签约在册 {technicians.length} 位签约美甲顾问</span>
                  <span className="text-xs font-semibold text-[#1A1A1A]">👩‍🌾 员工及专属技师技能档案</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#999999] group-hover:text-[#16A34A] transition-colors" />
            </button>

            {/* Sub-card 5: Data regulation and privacy exports */}
            <button
              onClick={() => {
                setExpandedProfileView("privacy");
                useUserActionStore.getState().recordAction({ type: "click", target: "我的-主菜单: 打开隐私合规页" });
              }}
              className="p-3 text-left hover:bg-[#F7F7F7] rounded-[12px] transition-all cursor-pointer flex justify-between items-center group active:bg-[#F7F7F7] border-0"
            >
              <div className="flex items-center gap-3">
                <div className="w-8.5 h-8.5 bg-neutral-100 text-[#1A1A1A] rounded-[12px] flex items-center justify-center">
                  <Landmark className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col-reverse items-start">
                  <span className="text-[10px] text-[#999999] mt-0.5">一键数据归档包导出与脱密清除</span>
                  <span className="text-xs font-semibold text-[#1A1A1A]">🔒 数据及安全隐私脱密合规</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#999999] group-hover:text-[#1A1A1A] transition-colors" />
            </button>
          </div>

          {/* Logout Trigger and system metadata */}
          <div className="flex flex-col items-center justify-center py-4 font-sans">
            <button
              onClick={() => {
                if (window.confirm("确定要对该工作室退出登录，安全脱敏并关闭本地缓存的商户端会话令牌吗？")) {
                  alert("安全登出完毕。");
                }
              }}
              className="text-xs font-bold text-[#FF6A00] hover:text-[#FF6A00]/85 flex items-center gap-1 text-center py-2 active:underline focus:outline-none bg-transparent border-0"
            >
              <Power className="w-4 h-4 stroke-[3]" />
              <span>安全注销并退出本 OS 商户端</span>
            </button>
            <span className="text-[9px] text-[#999999] font-mono mt-1 font-semibold">
              Meituan Nail AI • Ver 1.4.15 • AI Cloud Node Online
            </span>
          </div>

        </div>
      )}

      {/* 2. SUB-PAGE: AI ASSISTANT CONFIG */}
      {expandedProfileView === "ai" && (
        <div className="flex-1 overflow-y-auto px-4.5 pt-4 pb-24 flex flex-col gap-4 no-scrollbar page-enter">
          <div className="flex items-center justify-between pb-3 border-b border-rose-50/70">
            <button
              onClick={() => setExpandedProfileView("none")}
              className="flex items-center gap-1 px-3 py-1.5 bg-neutral-100 hover:bg-neutral-250 text-[10.5px] font-black text-neutral-800 rounded-xl hover:bg-neutral-200 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回主菜单</span>
            </button>
            <span className="text-xs font-black text-neutral-800 flex items-center gap-1 font-sans">
              <Sparkles className="w-4.5 h-4.5 text-brand-orange" />
              <span>AI 智能特权核心高级设定</span>
            </span>
            <AIBadge />
          </div>

          <div className="bg-white rounded-2xl p-4.5 border border-neutral-150 shadow-3xs flex flex-col gap-4 font-sans">
            <div className="flex justify-between items-center pb-2 border-b border-rose-50">
              <div className="flex flex-col">
                <span className="text-xs font-black text-neutral-800">开启 AI 助手代理全挂机代管</span>
                <span className="text-[9.5px] text-text-placeholder mt-0.5">允许 AI 在极度空档时一键发送折扣闭环促销</span>
              </div>
              <button
                type="button"
                onClick={() => setAiAssistantEnabled(!aiAssistantEnabled)}
                className="focus:outline-none"
              >
                {aiAssistantEnabled ? (
                  <ToggleRight className="w-10 h-7 text-brand-orange fill-brand-orange/10" />
                ) : (
                  <ToggleLeft className="w-10 h-7 text-text-placeholder" />
                )}
              </button>
            </div>

            {/* Auto Discount Limit Slider */}
            {aiAssistantEnabled && (
              <div className="bg-amber-50/20 border border-brand-orange/10 p-3.5 rounded-xl space-y-2 animate-enter">
                <div className="flex justify-between items-center text-[10.5px] font-black text-neutral-800">
                  <span>AI 自动折算促销限制底线</span>
                  <span className="text-brand-orange font-mono text-[11.5px] bg-white px-2 py-0.5 rounded border border-brand-orange/20">
                    不低于 {aiDiscountLimit / 10} 折
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={90}
                  step={5}
                  value={aiDiscountLimit}
                  onChange={(e) => setAiDiscountLimit(Number(e.target.value))}
                  className="w-full accent-brand-orange cursor-pointer"
                />
                <span className="text-[9px] text-text-placeholder block leading-normal">
                  * 默认系统安全防御：AI 代理绝对不会分发低于设定打折度的卡券，以免产生财务穿水风险。
                </span>
              </div>
            )}

            {/* Setup Toggles list */}
            <div className="flex flex-col gap-3 pt-2 text-[11px] font-sans">
              <span className="text-[9.5px] text-text-placeholder font-black">⚙️ 赋予 AI 决策的执行动作域 / PERMISSIONS:</span>
              
              {/* Item 1 */}
              <div className="flex justify-between items-center py-1">
                <div className="flex flex-col font-sans">
                  <span className="font-bold text-[#1F2937]">自动大盘价格轻度重置</span>
                  <span className="text-[9.5px] text-text-placeholder font-sans">美甲客休期自发周中闲退让价</span>
                </div>
                <button
                  onClick={() => setAiRuleSet({ ...aiRuleSet, autoPrice: !aiRuleSet.autoPrice })}
                  className="focus:outline-none"
                >
                  {aiRuleSet.autoPrice ? <ToggleRight className="w-9 h-6.5 text-[#137333] fill-emerald-50" /> : <ToggleLeft className="w-9 h-6.5 text-text-placeholder" />}
                </button>
              </div>

              {/* Item 2 */}
              <div className="flex justify-between items-center py-1 font-sans">
                <div className="flex flex-col">
                  <span className="font-bold text-[#1F2937]">美团公域款式快捷免签</span>
                  <span className="text-[9.5px] text-text-placeholder font-sans">感知高人气趋势自动一键网店上架</span>
                </div>
                <button
                  onClick={() => setAiRuleSet({ ...aiRuleSet, autoAudit: !aiRuleSet.autoAudit })}
                  className="focus:outline-none"
                >
                  {aiRuleSet.autoAudit ? <ToggleRight className="w-9 h-6.5 text-[#137333] fill-emerald-50" /> : <ToggleLeft className="w-9 h-6.5 text-text-placeholder" />}
                </button>
              </div>

              {/* Item 3 */}
              <div className="flex justify-between items-center py-1">
                <div className="flex flex-col">
                  <span className="font-bold text-[#1F2937]">高危雷同及黑肤色公域避坑</span>
                  <span className="text-[9.5px] text-text-placeholder font-sans">预测退换率过高自动禁发敏感款式</span>
                </div>
                <button
                  onClick={() => setAiRuleSet({ ...aiRuleSet, autoClassify: !aiRuleSet.autoClassify })}
                  className="focus:outline-none"
                >
                  {aiRuleSet.autoClassify ? <ToggleRight className="w-9 h-6.5 text-[#137333] fill-emerald-50" /> : <ToggleLeft className="w-9 h-6.5 text-text-placeholder" />}
                </button>
              </div>

              <span className="text-[9.5px] text-text-placeholder font-black pt-2 pb-1 border-b border-neutral-100">
                🔔 自动运营闭环警报推送渠道:
              </span>

              {/* Item 4 */}
              <div className="flex justify-between items-center py-1">
                <span className="font-bold text-[#1F2937]">短信大流量商户备用通知</span>
                <button
                  onClick={() => setAiRuleSet({ ...aiRuleSet, alertSms: !aiRuleSet.alertSms })}
                  className="focus:outline-none"
                >
                  {aiRuleSet.alertSms ? <ToggleRight className="w-9 h-6.5 text-[#137333] fill-emerald-50" /> : <ToggleLeft className="w-9 h-6.5 text-text-placeholder" />}
                </button>
              </div>

              {/* Item 5 */}
              <div className="flex justify-between items-center py-1">
                <span className="font-bold text-[#1F2937]">微信服务公众号联动云推送</span>
                <button
                  onClick={() => setAiRuleSet({ ...aiRuleSet, alertWechat: !aiRuleSet.alertWechat })}
                  className="focus:outline-none"
                >
                  {aiRuleSet.alertWechat ? <ToggleRight className="w-9 h-6.5 text-[#137333] fill-emerald-50" /> : <ToggleLeft className="w-9 h-6.5 text-text-placeholder" />}
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                alert("🎉 AI 各项安全自动化调级托管设置保存成功！已立即套用至今日自动运营引擎大盘中。");
                setExpandedProfileView("none");
              }}
              className="w-full mt-3 py-2.5 bg-neutral-900 border hover:bg-neutral-850 text-white font-bold text-xs rounded-xl hover:shadow-xs active:scale-95 transition-all text-center cursor-pointer font-sans"
            >
              确认并保存 AI 规则配置
            </button>
          </div>
        </div>
      )}

      {/* 3. SUB-PAGE: LOGIN DEVICES & AUDIT LOGS */}
      {expandedProfileView === "devices" && (
        <div className="flex-1 overflow-y-auto px-4.5 pt-4 pb-24 flex flex-col gap-4 no-scrollbar page-enter">
          <div className="flex items-center justify-between pb-3 border-b border-rose-50/70">
            <button
              onClick={() => setExpandedProfileView("none")}
              className="flex items-center gap-1 px-3 py-1.5 bg-neutral-100 text-[10.5px] font-black text-neutral-800 rounded-xl hover:bg-neutral-200 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回主菜单</span>
            </button>
            <span className="text-xs font-black text-neutral-800 flex items-center gap-1 font-sans">
              <Laptop className="w-4.5 h-4.5 text-[#4F46E5]" />
              <span>安全设备与审计看板</span>
            </span>
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
          </div>

          {/* Current Device status */}
          <div className="bg-white rounded-2xl p-4.5 border border-neutral-150 shadow-3xs flex flex-col gap-3 font-sans">
            <span className="text-[10px] text-text-placeholder font-black block pb-1 border-b border-neutral-50">
              🖥️ 当前登入终端 (本机会话):
            </span>
            {deviceList.filter(d => d.current).map(dev => (
              <div key={dev.id} className="flex justify-between items-center gap-2">
                <div>
                  <h4 className="text-xs font-black text-neutral-800">{dev.name}</h4>
                  <p className="text-[10px] text-text-placeholder mt-0.5">IP 归属: {dev.ip} ({dev.location})</p>
                </div>
                <span className="text-[9.5px] font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-150 shrink-0 font-sans">
                  在线 - 当前设备
                </span>
              </div>
            ))}
          </div>

          {/* Other login list */}
          <div className="bg-white rounded-2xl p-4.5 border border-neutral-150 shadow-3xs flex flex-col gap-3.5 font-sans">
            <span className="text-[10px] text-text-placeholder font-black block pb-1 border-b border-neutral-50">
              📱 其他授权登录设备历史 (可远程销离授权):
            </span>
            <div className="flex flex-col gap-3">
              {deviceList.filter(d => !d.current).map(dev => (
                <div key={dev.id} className="flex justify-between items-center py-1 border-b border-dashed border-neutral-100 last:border-0">
                  <div>
                    <h4 className="text-xs font-black text-neutral-800 flex items-center gap-1.5">
                      <span>{dev.name}</span>
                      <span className="text-[8px] bg-neutral-100 text-neutral-600 px-1 rounded">iPadOS</span>
                    </h4>
                    <p className="text-[9.5px] text-text-placeholder mt-0.5">最后活跃于 {dev.time} | IP: {dev.ip}</p>
                  </div>
                  <button
                    onClick={() => handleKickDevice(dev.id, dev.name)}
                    className="text-[10.5px] font-black text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-150 px-2.5 py-1 rounded-xl transition-all cursor-pointer font-sans"
                  >
                    强制踢出
                  </button>
                </div>
              ))}
              {deviceList.filter(d => !d.current).length === 0 && (
                <div className="text-center py-4 text-[10px] text-text-placeholder">
                  暂无其他授权登录终端。
                </div>
              )}
            </div>
          </div>

          {/* Login security audits (Last 30 days) */}
          <div className="bg-white rounded-2xl p-4 border border-neutral-150 shadow-3xs flex flex-col gap-3 font-sans">
            <span className="text-[10px] text-text-placeholder font-black block border-b border-neutral-50 pb-1.5 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-brand-orange" />
              <span>近30天登录及核心安全行为日志:</span>
            </span>

            <div className="space-y-2.5 text-[10.5px] font-sans">
              <div className="flex justify-between items-start">
                <span className="text-text-placeholder font-mono text-[9px] shrink-0 mt-0.5">今天 11:24</span>
                <span className="text-text-secondary pl-3 flex-1">
                  工作室安全令牌更换成功，自动对齐
                </span>
                <span className="text-emerald-800 font-bold bg-emerald-50 px-1.5 py-0.1 rounded text-[9px]">
                  成功
                </span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-text-placeholder font-mono text-[9px] shrink-0 mt-0.5">昨天 09:32</span>
                <span className="text-text-secondary pl-3 flex-1">
                  主理人 娜娜 从 macOS 设备开启2FA会话防御
                </span>
                <span className="text-emerald-800 font-bold bg-emerald-50 px-1.5 py-0.1 rounded text-[9px]">
                  成功
                </span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-text-placeholder font-mono text-[9px] shrink-0 mt-0.5">06-05 14:12</span>
                <span className="text-text-secondary pl-3 flex-1">
                  AI 自动唤醒大盘成功调用公众号向潜在新客户派发体验卡
                </span>
                <span className="text-blue-800 font-bold bg-blue-50 px-1.5 py-0.1 rounded text-[9px]">
                  云执行
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. SUB-PAGE: STORE BASE QUALIFICATION & PHOTO MOCK */}
      {expandedProfileView === "store" && (
        <div className="flex-1 overflow-y-auto px-4.5 pt-4 pb-24 flex flex-col gap-4 no-scrollbar page-enter">
          <div className="flex items-center justify-between pb-3 border-b border-rose-50/70">
            <button
              onClick={() => setExpandedProfileView("none")}
              className="flex items-center gap-1 px-3 py-1.5 bg-neutral-100 text-[10.5px] font-black text-neutral-800 rounded-xl hover:bg-neutral-200 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回主菜单</span>
            </button>
            <span className="text-xs font-black text-neutral-800 flex items-center gap-1 font-sans">
              <Building className="w-4.5 h-4.5 text-[#DB2777]" />
              <span>商户资质和主页信息管理</span>
            </span>
            <AIBadge />
          </div>

          <div className="bg-white rounded-2xl p-4.5 border border-neutral-150 shadow-3xs flex flex-col gap-4 font-sans text-xs">
            <span className="text-[10px] text-text-placeholder font-black block pb-1 border-b border-neutral-50">
              🏡 门店网店公示基础信息:
            </span>

            {/* Inputs */}
            <div className="space-y-3 font-sans">
              <div className="flex flex-col gap-1">
                <label className="font-bold text-text-secondary text-[11px]">公示主称量牌匾</label>
                <input
                  type="text"
                  className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 text-[11.5px] focus:outline-none focus:border-brand-orange focus:bg-white font-medium"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-bold text-text-secondary text-[11px]">官方品类划分</label>
                <input
                  type="text"
                  className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 text-[11.5px] focus:outline-none focus:border-brand-orange focus:bg-white font-medium"
                  value={storeCategory}
                  onChange={(e) => setStoreCategory(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-bold text-text-secondary text-[11px]">详细经营物理地址</label>
                <input
                  type="text"
                  className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 text-[11.5px] focus:outline-none focus:border-brand-orange focus:bg-white font-medium"
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                />
              </div>

              {/* Status selectors */}
              <div className="flex flex-col gap-1 pt-1">
                <label className="font-bold text-text-secondary text-[11px]">当前线上营业状态</label>
                <div className="grid grid-cols-3 gap-2.5 font-sans mt-0.5">
                  {[
                    { key: "normal", label: "🟢 正常营业中" },
                    { key: "closed", label: "💤 临时闭市歇业" },
                    { key: "holiday", label: "🎉 法定大假班表" }
                  ].map(item => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setStoreStatus(item.key as "normal" | "closed" | "holiday")}
                      className={`py-2 px-1.5 rounded-xl border text-[10.5px] font-black text-center transition-all cursor-pointer ${
                        storeStatus === item.key ? "bg-rose-50 text-brand-orange border-brand-orange shadow-3xs" : "bg-neutral-50 border-neutral-150 text-text-secondary hover:bg-neutral-100"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1 pt-1">
                <label className="font-bold text-text-secondary text-[11px]">每日标准营业班表范围</label>
                <input
                  type="text"
                  className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 text-[11.5px] focus:outline-none focus:border-brand-orange focus:bg-white font-mono"
                  value={storeHours}
                  onChange={(e) => setStoreHours(e.target.value)}
                />
              </div>
            </div>

            {/* Store Photos list with mock upload */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] text-text-placeholder font-black block">
                🖼️ 网店照片公示橱窗 (展示中):
              </span>
              <div className="flex gap-3">
                {storePhotos.map((url, index) => (
                  <div key={index} className="relative w-16 h-16 rounded-xl border border-neutral-150 overflow-hidden shrink-0 group">
                    <img src={url} alt="Store inner view" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setStorePhotos(storePhotos.filter((_, i) => i !== index));
                        useUserActionStore.getState().recordAction({ type: "click", target: `我的-门店信息: 删除公示店面照片-${index}` });
                      }}
                      className="absolute inset-0 bg-black/40 text-white font-extrabold text-[10px] hidden group-hover:flex items-center justify-center transition-opacity"
                    >
                      删除
                    </button>
                  </div>
                ))}
                
                {/* Simulated file upload button */}
                <button
                  type="button"
                  onClick={() => {
                    const sampleImg = "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=300&auto=format&fit=crop&q=80";
                    setStorePhotos([...storePhotos, sampleImg]);
                    useUserActionStore.getState().recordAction({ type: "click", target: "我的-门店信息: 模拟点击上传一张公示环境图" });
                    alert("🎉 模拟图片已成功安全添加。线上美团展示审核预计在15分钟内完成。");
                  }}
                  className="w-16 h-16 bg-neutral-50 hover:bg-neutral-100 border border-dashed border-neutral-250 rounded-xl flex flex-col items-center justify-center gap-1 text-text-placeholder text-center cursor-pointer transition-colors"
                >
                  <Camera className="w-5 h-5 text-text-placeholder" />
                  <span className="text-[8.5px] font-black">加传照片</span>
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                alert("🎉 公示店铺与营业资质主页更新完，美联系统数据已瞬时刷新同步。");
                setExpandedProfileView("none");
              }}
              className="w-full py-2.5 bg-neutral-900 justify-center hover:bg-neutral-850 text-white font-bold rounded-xl active:scale-95 transition-all cursor-pointer font-sans"
            >
              更新并提交审核公示
            </button>
          </div>
        </div>
      )}

      {/* 5. SUB-PAGE: EMPLOYEES & DISPATCH AUDIT LOGS */}
      {expandedProfileView === "employees" && (
        <div className="flex-1 overflow-y-auto px-4.5 pt-4 pb-24 flex flex-col gap-4 no-scrollbar page-enter">
          <div className="flex items-center justify-between pb-3 border-b border-rose-50/70">
            <button
              onClick={() => setExpandedProfileView("none")}
              className="flex items-center gap-1 px-3 py-1.5 bg-neutral-100 text-[10.5px] font-black text-neutral-800 rounded-xl hover:bg-neutral-200 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回主菜单</span>
            </button>
            <span className="text-xs font-black text-neutral-800 flex items-center gap-1 font-sans">
              <Users className="w-4.5 h-4.5 text-emerald-800 animate-pulse" />
              <span>美甲师及技能档案管理</span>
            </span>
            <AIBadge />
          </div>

          <p className="text-[11px] text-text-secondary leading-normal font-sans">
            管理当前在店美甲顾问，编辑名画师评级与在册技能。<b>技师预警班期状态将按今日订单自动代扣调度。</b>
          </p>

          <div className="flex flex-col gap-3">
            {technicians.map((tech) => (
              <div
                key={tech.id}
                className="bg-white rounded-2xl p-4 border border-neutral-150 shadow-3xs flex flex-col gap-3.5 hover:border-emerald-300 transition-colors"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-neutral-50 rounded-full border border-neutral-150 shadow-sm flex items-center justify-center text-2.5xl cursor-pointer">
                      {tech.avatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-neutral-800">{tech.name}</span>
                        <span className="text-[9.5px] font-semibold bg-[#FEF3C7] text-[#92400e] border border-amber-200 px-1 rounded-sm font-sans flex items-center">
                          ★ {tech.rating}分
                        </span>
                        
                        {/* Interactive Level Badge */}
                        <span className="text-[8.5px] bg-emerald-50 text-emerald-800 border border-emerald-150 font-black px-1.5 py-0.2 rounded-full font-sans">
                          {employeeLevels[tech.id] || "高级签约讲师"}
                        </span>
                      </div>
                      <p className="text-[10px] text-text-placeholder font-medium mt-1 font-sans">在册擅长: {tech.specialty}</p>
                      <p className="text-[10px] text-text-placeholder font-mono leading-none mt-0.5">今天系统已排班服务次数: {tech.bookingsToday} 次</p>
                    </div>
                  </div>
                  
                  {/* Status Indicator */}
                  <span className={`text-[10.5px] font-black px-2.5 py-0.5 rounded-full ${
                    tech.status === "空闲" ? "bg-emerald-50 text-[#137333] border border-emerald-150" : "bg-amber-50 text-amber-700 border border-amber-150"
                  }`}>
                    {tech.status}
                  </span>
                </div>

                {/* Edit Employee Skill Rating Form */}
                <div className="flex items-center justify-end gap-2 border-t border-rose-50/50 pt-2.5 font-sans">
                  {editingTechId === tech.id ? (
                    <div className="flex items-center gap-2 w-full animate-enter">
                      <input
                        type="text"
                        placeholder="新顾问定级 (如: 首席画师)"
                        className="bg-neutral-50 px-2 py-1 text-[10px] border border-neutral-200 rounded-lg flex-1 focus:outline-none"
                        value={editingLevelInput}
                        onChange={(e) => setEditingLevelInput(e.target.value)}
                      />
                      <button
                        onClick={() => {
                          if (editingLevelInput) {
                            setEmployeeLevels({ ...employeeLevels, [tech.id]: editingLevelInput });
                            useUserActionStore.getState().recordAction({
                              type: "click",
                              target: `我的-名画师顾问级变定: 【${tech.name}】修改级别为 [${editingLevelInput}]`
                            });
                          }
                          setEditingTechId(null);
                        }}
                        className="px-2.5 py-1 bg-[#137333] text-white text-[10px] font-bold rounded-lg cursor-pointer"
                      >
                        保存
                      </button>
                      <button
                        onClick={() => setEditingTechId(null)}
                        className="px-2 py-1 bg-neutral-100 text-[#4B5563] text-[10px] rounded-lg"
                      >
                        放弃
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingTechId(tech.id);
                        setEditingLevelInput(employeeLevels[tech.id] || "高级签约讲师");
                      }}
                      className="text-[10px] font-black text-brand-orange hover:underline inline-flex items-center gap-0.5"
                    >
                      <Edit3 className="w-3 h-3 text-brand-orange" />
                      <span>修订顾问名册名衔</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Form helper box to Add Tech */}
          {showAddTechForm ? (
            <form onSubmit={handleAddNewTech} className="bg-white rounded-2xl p-4.5 border border-neutral-150 shadow-md flex flex-col gap-4 mt-1 animate-enter font-sans text-xs">
              <h3 className="font-extrabold text-xs text-text-primary pb-2 border-b border-rose-50">团队新血液一键扩约登记</h3>
              <div className="flex flex-col gap-3 font-sans">
                <div>
                  <label className="text-text-secondary font-bold text-[11px]">顾问大名 / 工艺花名 (*)</label>
                  <input
                    type="text"
                    required
                    placeholder="如: 阿秋老师"
                    value={newTechName}
                    onChange={(e) => setNewTechName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 mt-1 focus:border-brand-orange focus:bg-white font-sans"
                  />
                </div>
                <div>
                  <label className="text-text-secondary font-bold text-[11px]">在册擅长流派项目 (如: 彩釉花绘/高阶光华)</label>
                  <input
                    type="text"
                    required
                    placeholder="如: 手刷复刻重工业碎钻猫眼"
                    value={newTechSpecialty}
                    onChange={(e) => setNewTechSpecialty(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 mt-1 focus:border-brand-orange focus:bg-white font-sans"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold rounded-xl bg-neutral-900 border text-white hover:bg-neutral-850 active:scale-95 transition-all text-center cursor-pointer"
                >
                  确认网店派单签约
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddTechForm(false)}
                  className="px-4 py-2 text-xs text-text-secondary border border-neutral-150 rounded-xl hover:bg-neutral-100 transition-colors"
                >
                  取消
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setShowAddTechForm(true)}
              className="w-full py-3 border-2 border-dashed border-brand-orange/20 bg-rose-50/50 hover:bg-rose-50 text-brand-orange font-black text-xs rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all"
            >
              <Plus className="w-4 h-4 text-brand-orange" />
              <span>+ 招聘及登记新美甲顾问排班</span>
            </button>
          )}

          {/* Audit Operations Log of Employees */}
          <div className="bg-white rounded-2xl p-4 border border-neutral-150 shadow-3xs flex flex-col gap-3 font-sans mt-1">
            <span className="text-[10px] text-text-placeholder font-black block border-b border-rose-50 pb-1.5 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-brand-orange" />
              <span>今日商户后台技师及AI协同变更历史 (最新3条):</span>
            </span>

            <div className="divide-y divide-neutral-100">
              {localOperationLogs.map(log => (
                <div key={log.id} className="py-2.5 flex justify-between items-start gap-3 text-[10.5px] font-sans">
                  <div>
                    <div className="flex items-center gap-1.5 font-sans">
                      <span className="font-extrabold text-neutral-800">{log.user}</span>
                      <span className="text-text-placeholder font-mono text-[9px]">{log.time}</span>
                    </div>
                    <p className="text-text-secondary mt-0.5 leading-relaxed">{log.event}</p>
                  </div>
                  <span className="text-[8.5px] bg-rose-50 text-brand-orange border border-rose-100 font-bold px-1 py-0.2 rounded shrink-0">
                    {log.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. SUB-PAGE: DATA PRIVACY & COMPLIANCE DATA EXPORTS */}
      {expandedProfileView === "privacy" && (
        <div className="flex-1 overflow-y-auto px-4.5 pt-4 pb-24 flex flex-col gap-4 no-scrollbar page-enter">
          <div className="flex items-center justify-between pb-3 border-b border-rose-50/70">
            <button
              onClick={() => setExpandedProfileView("none")}
              className="flex items-center gap-1 px-3 py-1.5 bg-neutral-100 text-[10.5px] font-black text-neutral-800 rounded-xl hover:bg-neutral-200 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回主菜单</span>
            </button>
            <span className="text-xs font-black text-neutral-800 flex items-center gap-1 font-sans">
              <Landmark className="w-4.5 h-4.5 text-[#16A34A]" />
              <span>商户脱密安全合规中心</span>
            </span>
            <AIBadge />
          </div>

          <div className="bg-white rounded-2xl p-5 border border-neutral-150 shadow-3xs flex flex-col gap-4 text-center">
            <div className="w-11 h-11 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-800 border border-emerald-150 mx-auto shadow-sm">
              <Landmark className="w-5.5 h-5.5" />
            </div>
            
            <h3 className="font-extrabold text-sm text-neutral-800 tracking-tight">美团点评联盟高级隐私加密条约</h3>
            <p className="text-[11px] text-text-secondary font-sans leading-relaxed text-left">
              由于本项目接入了自适应 3D AR 试戴光影大模型以及敏感的门店营业流水包。出于安全隐私防范，所有常客数据均通过本地高防脱密，您可以尊享在符合《个人信息保护法》下，随时一键归包下载店铺款式库及操作底本：
            </p>

            <button
              onClick={() => {
                alert("🎉 安全脱密归档任务已完成！\n已动态打包生成: meituan-nailai-salon资质包-2026.json\n所有原创试戴甲、会员历史偏好已妥投发送至您本账号关联的签约邮箱。");
              }}
              className="w-full py-2.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-150 rounded-xl text-text-secondary text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5 text-text-placeholder" />
              <span>打包并安全导出全店大盘数据合规包</span>
            </button>

            <div className="bg-neutral-50 p-3.5 border border-neutral-150 rounded-xl text-left space-y-2 text-[10.5px]">
              <span className="text-[9.5px] text-text-placeholder font-black block">⚙️ 外放渠道授权可见性管理/ACCESS CONSENTS:</span>
              
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#374151]">允许美团点评向外部试跑数据</span>
                <span className="text-[#137333] font-bold">● 已开启</span>
              </div>
              <div className="flex justify-between items-center text-text-secondary pt-0.5">
                <span>每日云大盘安全备份副本</span>
                <span>● 已自动托管</span>
              </div>
            </div>

            <div className="flex gap-2 font-sans pt-1">
              <button
                onClick={() => {
                  alert("🎉 店铺隐私安全与加密条约已完全签署通过。数据安全服务将持续默默守护您的款式库。");
                  setExpandedProfileView("none");
                }}
                className="flex-1 py-2 text-xs font-black rounded-xl bg-neutral-900 hover:bg-neutral-850 text-white active:scale-95 transition-all shadow-3xs cursor-pointer text-center"
              >
                确认同意并留存备案
              </button>
              <button
                onClick={() => setExpandedProfileView("none")}
                className="px-4 py-2 border border-neutral-150 text-xs rounded-xl text-text-secondary hover:bg-neutral-100 transition-colors"
              >
                返回
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
