import React, { useState } from "react";
import { 
  Sparkles, 
  Smartphone, 
  Printer, 
  Share2, 
  Plus, 
  Trash2, 
  Copy, 
  CheckCircle, 
  TrendingUp, 
  Image as ImageIcon, 
  Award, 
  Users, 
  DollarSign, 
  Check, 
  Ticket, 
  Building, 
  ArrowRight,
  RefreshCw,
  Gift,
  ThumbsUp,
  FileText
} from "lucide-react";
import { StyleItem, GroupBuyDeal } from "../../types";
import { AIBadge } from "../AIElements";
import { useUserActionStore } from "../../stores/userActionStore";

interface AssetAndPromoSectionProps {
  styles: StyleItem[];
  groupbuys: GroupBuyDeal[];
}

export const AssetAndPromoSection: React.FC<AssetAndPromoSectionProps> = ({
  styles,
  groupbuys
}) => {
  // Preset or compiled packages for display
  const packageList = groupbuys.length > 0 
    ? groupbuys.map(g => ({ id: g.id, name: g.name, price: g.suggPrice, origPrice: g.origPrice, type: "groupbuy" }))
    : [
        { id: "p1", name: "【青春引流】简约凝胶纯色美甲/睫毛体验套餐", price: 39, origPrice: 120, type: "groupbuy" },
        { id: "p2", name: "【招牌爆款】日系极光碎钻冰透猫眼套餐", price: 88, origPrice: 198, type: "groupbuy" },
        { id: "p3", name: "【轻奢进阶】仿生睫毛嫁接+手部胶原SPA", price: 158, origPrice: 320, type: "groupbuy" }
      ];

  const staffList = [
    { id: "s1", name: "娜娜", title: "资深顾问/美甲总监", avatar: "👩‍🎨" },
    { id: "s2", name: "小雪", title: "创意美睫顾问", avatar: "👩" },
    { id: "s3", name: "丽丽", title: "高级美甲师", avatar: "👩‍🎤" },
    { id: "s4", name: "阿惠", title: "美肤SPA技师", avatar: "👩‍💼" }
  ];

  // -------------------------------------------------------------
  // STATE DEFINITIONS
  // -------------------------------------------------------------
  
  // Tab within this section (Asset Store, Paid Boost, Review closed-loop, Alliance)
  const [activeTab, setActiveTab] = useState<"assets" | "boost" | "receipt" | "alliance">("assets");

  // 1. Asset Store States
  const [selectedPackage, setSelectedPackage] = useState<string>(packageList[0]?.id || "p1");
  const [selectedStaff, setSelectedStaff] = useState<string>("s1");
  const [isPosterGenerating, setIsPosterGenerating] = useState<boolean>(false);
  const [generatedPoster, setGeneratedPoster] = useState<any | null>(null);

  // 2. Paid Boost States
  const [boostPackageId, setBoostPackageId] = useState<string>(packageList[0]?.id || "p1");
  const [boostMethod, setBoostMethod] = useState<"cpt_top" | "cpc_feed" | "cpm_banner">("cpt_top");
  const [dailyBudget, setDailyBudget] = useState<number>(100);
  const [durationDays, setDurationDays] = useState<number>(7);
  const [isBoostStarting, setIsBoostStarting] = useState<boolean>(false);
  const [activeCampaigns, setActiveCampaigns] = useState<any[]>([
    {
      id: "b-1",
      packageName: "【招牌爆款】日系极光碎钻冰透猫眼套餐",
      methodName: "美团详情页置顶推荐 (CPT)",
      budget: "¥100 / 日",
      days: 7,
      spent: "¥200",
      impressions: 4820,
      clicks: 654,
      conversions: 89,
      status: "running"
    },
    {
      id: "b-2",
      packageName: "【青春引流】简约美睫修护首单特惠",
      methodName: "美团首选商圈精准大图推送 (CPC)",
      budget: "¥50 / 日",
      days: 5,
      spent: "¥250",
      impressions: 9840,
      clicks: 1210,
      conversions: 154,
      status: "completed"
    }
  ]);

  // Social Share states
  const [shareTarget, setShareTarget] = useState<string | null>(null);

  // 3. Receipt System / Feedback Loop States
  const [hasFeedbackCoupon, setHasFeedbackCoupon] = useState<boolean>(true);
  const [feedbackCouponVal, setFeedbackCouponVal] = useState<number>(10);
  const [ratingsCount, setRatingsCount] = useState<number>(284);
  const [storeRating, setStoreRating] = useState<number>(4.7);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [printedReceipts, setPrintedReceipts] = useState<any[]>([]);

  // 4. Alliance States
  const [newPartnerName, setNewPartnerName] = useState<string>("");
  const [newPartnerType, setNewPartnerType] = useState<string>("美发理发");
  const [allianceCouponType, setAllianceCouponType] = useState<"voucher_exch" | "co_brand_package">("voucher_exch");
  const [discountDesc, setDiscountDesc] = useState<string>("对方客群享本店美甲8折，本店顾客赠送对方30元理发券");
  const [partners, setPartners] = useState<any[]>([
    {
      id: "p-alliance-1",
      name: "雅丝造型高端沙龙",
      type: "美发理发",
      method: "互换优惠券",
      details: "享美甲85折 ｜ 互赠 ¥25 体验抵用券",
      dispatched: 120,
      redeemed: 34,
      referralCount: 22,
      status: "active"
    },
    {
      id: "p-alliance-2",
      name: "Manner Coffee (大学城店)",
      type: "轻餐咖啡",
      method: "联名套餐组合",
      details: "推出「指尖星空猫眼 + 丝绒拿铁」特惠联名 ¥99",
      dispatched: 85,
      redeemed: 52,
      referralCount: 41,
      status: "active"
    },
    {
      id: "p-alliance-3",
      name: "佐登妮丝女子美容会所",
      type: "美容Spa",
      method: "互换优惠券",
      details: "买睫毛送价值88元深海保湿SPA体验券 ｜ 互绑互推",
      dispatched: 45,
      redeemed: 12,
      referralCount: 8,
      status: "active"
    }
  ]);

  // -------------------------------------------------------------
  // EVENT HANDLERS
  // -------------------------------------------------------------

  // 1. Generate Individual Staff Poster
  const handleGenerateStaffPoster = () => {
    setIsPosterGenerating(true);
    const pkg = packageList.find(p => p.id === selectedPackage) || packageList[0];
    const staff = staffList.find(s => s.id === selectedStaff) || staffList[0];

    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-素材管理: 开始为导购[${staff.name}]生产[${pkg.name}]专属带参海报`
    });

    setTimeout(() => {
      setIsPosterGenerating(false);
      setGeneratedPoster({
        id: `poster-${Date.now()}`,
        staffName: staff.name,
        staffTitle: staff.title,
        staffAvatar: staff.avatar,
        packageName: pkg.name,
        price: pkg.price,
        origPrice: pkg.origPrice,
        qrCodeValue: `https://meituan.com/deal/${pkg.id}?staff=${staff.name}&utm_source=staff_qr`,
        pitchCopy: `💎 美甲/美睫师【${staff.name}】精选推荐：🎉 ${pkg.name} 现已线上发售！\n原价 ¥${pkg.origPrice}，扫我的专属优惠推荐码立享特惠价仅需 ¥${pkg.price}！\n💅 匠心雕琢、不伤本甲。支持线上扫码直约我的黄金波谷空闲段，享受无痛轻熟体验！✨`
      });
      alert(`✨ 海报与推广话术生成成功！\n\n已成功为美甲师「${staff.name}」打通美团带参分销链。该导购分享出去的订单都会计入专属提成并被追踪引客。`);
    }, 1500);
  };

  // 2. Start Ads Boost Campaign
  const handleStartAdsBoost = () => {
    setIsBoostStarting(true);
    const pkg = packageList.find(p => p.id === boostPackageId) || packageList[0];
    
    let methodName = "美团详情页置顶推荐 (CPT)";
    if (boostMethod === "cpc_feed") {
      methodName = "首选商圈精准大图推送 (CPC)";
    } else if (boostMethod === "cpm_banner") {
      methodName = "美团首页大盘轮播推荐 (CPM)";
    }

    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-付费推广: 投放[${pkg.name}]广告`,
      metadata: { method: boostMethod, budget: dailyBudget, days: durationDays }
    });

    setTimeout(() => {
      setIsBoostStarting(false);
      const newCampaign = {
        id: `b-${Date.now()}`,
        packageName: pkg.name,
        methodName: methodName,
        budget: `¥${dailyBudget} / 日`,
        days: durationDays,
        spent: "¥0 (今日新启动)",
        impressions: 0,
        clicks: 0,
        conversions: 0,
        status: "running"
      };
      
      setActiveCampaigns([newCampaign, ...activeCampaigns]);
      alert(`🎉 恭喜，广告投放计划已通过美团商户通系统审核！\n\n我们将于今日 13:00 起在商圈同城公域对「${pkg.name}」实施置顶投放。每日预算上限为 ¥${dailyBudget}，预估可多引入 ${(dailyBudget * 12).toLocaleString()} 次公域点击！`);
    }, 1200);
  };

  // 3. Print Check Receipt with feedback loop
  const handlePrintReceipt = () => {
    setIsPrinting(true);
    const selectedPkg = packageList[Math.floor(Math.random() * packageList.length)];
    const staff = staffList[Math.floor(Math.random() * staffList.length)];

    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-数据闭环: 联动打印小票评价有礼`
    });

    setTimeout(() => {
      setIsPrinting(false);
      const receiptNo = `R-${Math.floor(100000 + Math.random() * 900000)}`;
      const newReceipt = {
        id: `r-${Date.now()}`,
        receiptNo,
        date: new Date().toLocaleString("zh-CN", { hour12: false }),
        staffName: staff.name,
        packageName: selectedPkg.name,
        price: selectedPkg.price,
        couponOff: hasFeedbackCoupon ? feedbackCouponVal : 0,
        ratingAdded: false
      };

      setPrintedReceipts([newReceipt, ...printedReceipts]);
      alert(`🧾 小票已模拟出纸打印！\n已在小票底层智能追加核销评价专属防重核销码，引导客户通过微信或美团评价，以100%返利激励打通“消费客流 ➔ 星级评分”的数据闭环！`);
    }, 1300);
  };

  // Simulate customer submitting evaluation
  const handleSimulateCustomerReview = (receiptId: string) => {
    setPrintedReceipts(prev => prev.map(r => {
      if (r.id === receiptId && !r.ratingAdded) {
        // Increment global score & counts
        setRatingsCount(c => c + 1);
        setStoreRating(rate => Math.min(5.0, Number((rate + 0.01).toFixed(2))));
        alert("🎉 模拟真实消费者提交评价：[⭐⭐⭐⭐⭐ 五星好评]\n\n\"美甲师态度极好，细节修剪得太到位了！在小票扫码拿到了无门槛返返红包，下周和闺蜜还要来！\"\n\n✔️ 评价自动抓取，商盟星级分跃升并开始推高大众点评“美甲美睫人气榜”检索权重！");
        return { ...r, ratingAdded: true };
      }
      return r;
    }));

    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-数据闭环: 模拟客户评价星级反馈`
    });
  };

  // 4. Create Cross-Industry Alliance Partner
  const handleCreateAlliance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerName.trim()) {
      alert("请输入异业合作伙伴店名");
      return;
    }

    useUserActionStore.getState().recordAction({
      type: "click",
      target: `运营-异业联盟: 新增合作伙伴[${newPartnerName}]`,
      metadata: { type: newPartnerType, couponType: allianceCouponType }
    });

    const newPartner = {
      id: `p-alliance-${Date.now()}`,
      name: newPartnerName,
      type: newPartnerType,
      method: allianceCouponType === "voucher_exch" ? "互换优惠券" : "联名套餐组合",
      details: discountDesc,
      dispatched: 0,
      redeemed: 0,
      referralCount: 0,
      status: "active"
    };

    setPartners([newPartner, ...partners]);
    setNewPartnerName("");
    alert(`🤝 异业商业联盟联盟成功确立！\n\n已与「${newPartnerName}」建立自动优惠券交换机，并在美团、大众点评联合发起营销曝光，开辟多渠道异地导流客源。`);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-border-light shadow-sm flex flex-col gap-6 w-full">
      
      {/* Block Header */}
      <div className="flex flex-col gap-1 border-b border-neutral-100 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-orange animate-bounce" />
            <span className="text-[14px] font-black text-text-primary">素材、推广与闭环异业管理系统</span>
          </div>
          <AIBadge />
        </div>
        <p className="text-[11px] text-text-secondary leading-normal">
          打造引流、裂变、核销与联盟增长的公域获客闭环。营销爆破四维一体，提高复购与曝光。
        </p>
      </div>

      {/* Internal Navigation Tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-gray-100/80 rounded-2xl shrink-0 font-sans text-center">
        <button
          type="button"
          onClick={() => setActiveTab("assets")}
          className={`py-2 text-[10.5px] font-black rounded-xl transition-all flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer ${
            activeTab === "assets" ? "bg-white text-text-primary shadow-xs" : "text-text-secondary hover:text-text-primary"
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5 shrink-0" />
          <span>营销素材库</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("boost")}
          className={`py-2 text-[10.5px] font-black rounded-xl transition-all flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer ${
            activeTab === "boost" ? "bg-white text-text-primary shadow-xs" : "text-text-secondary hover:text-text-primary"
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 shrink-0" />
          <span>推广工具箱</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("receipt")}
          className={`py-2 text-[10.5px] font-black rounded-xl transition-all flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer ${
            activeTab === "receipt" ? "bg-white text-text-primary shadow-xs" : "text-text-secondary hover:text-text-primary"
          }`}
        >
          <Printer className="w-3.5 h-3.5 shrink-0" />
          <span>评价闭环(小票)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("alliance")}
          className={`py-2 text-[10.5px] font-black rounded-xl transition-all flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer ${
            activeTab === "alliance" ? "bg-white text-text-primary shadow-xs" : "text-text-secondary hover:text-text-primary"
          }`}
        >
          <Building className="w-3.5 h-3.5 shrink-0" />
          <span>异业合作联盟</span>
        </button>
      </div>

      {/* -------------------------------------------------------------
          TAB CONTENT 1: ASSET STORE (素材库 & 个人专属海报及话术)
          ------------------------------------------------------------- */}
      {activeTab === "assets" && (
        <div className="space-y-5 page-enter font-sans">
          <div className="bg-orange-50/40 p-3 rounded-2xl border border-dashed border-brand-orange/20 flex gap-2">
            <Award className="w-4.5 h-4.5 text-brand-orange shrink-0 mt-0.5" />
            <p className="text-[11px] text-brand-orange font-medium leading-relaxed">
              <strong>导购裂变追踪：</strong>您可以为单名美甲美睫顾问生成附带专属身份参数标记的优惠海报和推广话术契机，当顾客扫下海报二维码进入美团核销，将自动追踪引客转化率，实现业绩极速回扣追踪。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Setting Box */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-text-primary uppercase tracking-wider flex items-center gap-1">
                ⚙️ 配置导购推广海报
              </h3>

              {/* Select Package */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-text-secondary">第一步：选择需要推广的套餐产品</label>
                <select
                  value={selectedPackage}
                  onChange={(e) => {
                    setSelectedPackage(e.target.value);
                    setGeneratedPoster(null);
                  }}
                  className="w-full border border-border-light rounded-xl px-3 py-2 text-xs bg-white text-text-primary font-medium focus:border-brand-orange focus:outline-none"
                >
                  {packageList.map(pkg => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} (特惠价: ¥{pkg.price})
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Staff */}
              <div className="flex flex-col gap-1.5 font-sans">
                <label className="text-[11px] font-bold text-text-secondary">第二步：选择导购美甲师</label>
                <div className="grid grid-cols-2 gap-2">
                  {staffList.map(staff => (
                    <button
                      key={staff.id}
                      type="button"
                      onClick={() => {
                        setSelectedStaff(staff.id);
                        setGeneratedPoster(null);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                        selectedStaff === staff.id
                          ? "border-neutral-900 bg-neutral-900 text-white shadow-3xs"
                          : "border-border-light bg-neutral-50/40 hover:bg-neutral-100 text-text-primary"
                      }`}
                    >
                      <span className="text-sm">{staff.avatar}</span>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-black truncate">{staff.name}</span>
                        <span className={`text-[9px] truncate ${selectedStaff === staff.id ? "text-neutral-300" : "text-text-placeholder"}`}>
                          {staff.title}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Trigger */}
              <button
                type="button"
                onClick={handleGenerateStaffPoster}
                disabled={isPosterGenerating}
                className="w-full py-2.5 rounded-xl bg-brand-orange text-white text-xs font-black hover:bg-neutral-900 transition-all shadow-3xs hover:shadow-2xs active:scale-97 shrink-0 cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isPosterGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>正在注入大盘算法制图中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>智能出图 ➔ 生成专属二维码海报与推广话术</span>
                  </>
                )}
              </button>
            </div>

            {/* Poster Output Visualization Preview */}
            <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-150 flex flex-col justify-center items-center min-h-[300px] relative overflow-hidden">
              {isPosterGenerating && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-3xs flex flex-col items-center justify-center gap-3 z-10 font-sans">
                  <div className="w-8 h-8 rounded-full border-2 border-brand-orange border-t-transparent animate-spin" />
                  <span className="text-xs text-text-primary font-bold">美团私域海报合规裁切中...</span>
                </div>
              )}

              {generatedPoster ? (
                <div className="w-full space-y-4 font-sans page-enter">
                  <div className="flex items-center justify-between pb-1 border-b border-dashed border-neutral-200">
                    <span className="text-[10px] text-text-placeholder font-black">PROMOTIONAL Poster Preview</span>
                    <span className="text-[9px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-bold border border-emerald-100">
                      带专属参数 QR-Track Ready
                    </span>
                  </div>

                  {/* Flyer Ticket Card layout */}
                  <div className="bg-white rounded-2xl border border-neutral-200/80 p-4 shadow-3xs flex flex-col gap-4 relative overflow-hidden max-w-sm mx-auto">
                    {/* Top Watermark tag */}
                    <div className="absolute top-0 right-0 bg-brand-orange text-white font-black text-[8px] py-0.5 px-3 rounded-bl-xl tracking-wide uppercase">
                      匠心严选
                    </div>

                    {/* Partner Header info */}
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{generatedPoster.staffAvatar}</span>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-black text-text-primary">{generatedPoster.staffName}</span>
                          <span className="text-[8.5px] bg-neutral-100 px-1.5 py-0.2 rounded font-black text-text-secondary">
                            {generatedPoster.staffTitle}
                          </span>
                        </div>
                        <span className="text-[8px] text-text-placeholder">为你精配时尚指画与专属特惠</span>
                      </div>
                    </div>

                    {/* Package Body info */}
                    <div className="bg-neutral-50/60 p-3 rounded-xl border border-neutral-100 flex flex-col gap-1">
                      <h4 className="text-xs font-black text-text-primary leading-snug line-clamp-2">
                        {generatedPoster.packageName}
                      </h4>
                      <div className="flex justify-between items-baseline pt-1">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-black text-brand-orange">¥{generatedPoster.price}</span>
                          <span className="text-[9px] text-text-placeholder line-through">原价 ¥{generatedPoster.origPrice}</span>
                        </div>
                        <span className="text-[8px] text-brand-orange font-bold">美甲师专属特权单额</span>
                      </div>
                    </div>

                    {/* Bottom QR grid */}
                    <div className="grid grid-cols-3 gap-3 items-center pt-2 border-t border-dashed border-neutral-150">
                      {/* Fake Custom Professional QR design */}
                      <div className="col-span-1 bg-white p-1 rounded-lg border border-neutral-200 aspect-square flex flex-col items-center justify-center relative shadow-3xs">
                        <div className="grid grid-cols-4 gap-0.5 w-full h-full opacity-90 p-0.5">
                          {Array.from({ length: 16 }).map((_, i) => (
                            <div 
                              key={i} 
                              className={`rounded-2xs ${
                                (i % 3 === 0 || i % 7 === 0 || i === 0 || i === 3 || i === 12 || i === 15)
                                  ? "bg-neutral-900" 
                                  : "bg-transparent"
                              }`} 
                            />
                          ))}
                        </div>
                        <span className="absolute text-[8px] bg-white font-extrabold text-brand-orange px-0.8 py-0.2 select-none border border-neutral-100 rounded-sm scale-90">
                          {generatedPoster.staffName}
                        </span>
                      </div>

                      <div className="col-span-2 text-left space-y-1">
                        <span className="text-[9px] text-text-placeholder leading-none flex items-center gap-1 font-bold">
                          🎯 扫一扫绑定核销关系
                        </span>
                        <p className="text-[8px] text-text-secondary leading-normal">
                          美团、微信扫码，直飞【{generatedPoster.staffName}】服务排程通道，核销后自动绑定顾问锁客返佣链。
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Custom Written Pitch to Copy */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[10px] font-black text-text-secondary block">
                      💬 导购朋友圈/老客社群定向裂变推广话术
                    </span>
                    <div className="bg-white p-3 rounded-xl border border-neutral-150 text-[10.5px] text-text-primary leading-relaxed relative pr-8 whitespace-pre-wrap">
                      {generatedPoster.pitchCopy}
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedPoster.pitchCopy);
                          alert("🎉 推广话术已成功复制至剪贴板，可立即发给对应员工分享朋友圈或发送粉丝群！");
                        }}
                        className="absolute right-2.5 top-2.5 p-1 rounded-lg hover:bg-neutral-100 text-text-placeholder hover:text-text-primary transition-colors cursor-pointer"
                        title="复制推广话术"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => alert("💾 专属营销海报长图已拼接并生成，正在导出到手机相册 (JPG / 2.4MB) ... \n已绑定该导购专属带参二维码，可分发给员工推广。")}
                      className="flex-1 py-1.5 rounded-xl border border-neutral-300 hover:bg-neutral-100 font-bold text-text-primary text-[10px] transition-all text-center cursor-pointer flex items-center justify-center gap-1 shrink-0"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      下载海报长图
                    </button>
                    <button
                      type="button"
                      onClick={() => alert(`🎉 已通过微信商盟系统一键群发专属话术至该导购的分销渠道！关联微信扫码率已就绪。`)}
                      className="flex-1 py-1.5 rounded-xl bg-neutral-950 text-white font-black hover:bg-brand-orange text-[10px] transition-all text-center cursor-pointer flex items-center justify-center gap-1 shrink-0"
                    >
                      <Share2 className="w-3.5 h-3.5 text-white" />
                      一键发布/群发
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-2 max-w-xs font-sans">
                  <span className="text-3xl text-text-placeholder block">🎨</span>
                  <span className="text-xs font-black text-text-primary block">专属裂变海报未生成</span>
                  <p className="text-[10px] text-text-placeholder leading-normal">
                    在左侧选择推广组合与指定的导购顾问，一键出海报长图和防封推广话术，并打通分销佣金核算链路。
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB CONTENT 2: PROMO AD TOOLS (推广工具 & 美团公域商业曝光)
          ------------------------------------------------------------- */}
      {activeTab === "boost" && (
        <div className="space-y-5 page-enter font-sans">
          <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 p-3 rounded-2xl flex items-start gap-2.5">
            <ThumbsUp className="w-4.5 h-4.5 text-[#10B981] mt-0.5 shrink-0" />
            <div className="text-[11px] leading-relaxed">
              <strong>美团商户通强力获客：</strong>对于生成的高转化套餐，可直接在营销台一键申请美团前台广告置顶。付费导流结合 AI 黄金配图，可倍增点击率，将自然流量转化为到店爆单预约！
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Setting Form */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-text-primary uppercase tracking-wider flex items-center gap-1">
                🚀 创立付费公域推广曝光
              </h3>

              {/* Target Package */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-text-secondary">第一步：选择需要投放的爆款方案</label>
                <select
                  value={boostPackageId}
                  onChange={(e) => setBoostPackageId(e.target.value)}
                  className="w-full border border-border-light rounded-xl px-3 py-2 text-xs bg-white text-text-primary font-medium focus:border-brand-orange focus:outline-none"
                >
                  {packageList.map(pkg => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Method Target */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-text-secondary">第二步：选择公域投放展示模型</label>
                <select
                  value={boostMethod}
                  onChange={(e: any) => setBoostMethod(e.target.value)}
                  className="w-full border border-border-light rounded-xl px-3 py-2 text-xs bg-white text-text-primary font-medium focus:border-brand-orange focus:outline-none"
                >
                  <option value="cpt_top">CPT 详情页置顶推荐 (垄断曝光/独享权重)</option>
                  <option value="cpc_feed">CPC 搜索直达定向大图推送 (高回扣/精准画像)</option>
                  <option value="cpm_banner">CPM 大盘轮播高亮展示 (快速拉升客流量)</option>
                </select>
              </div>

              {/* Budget Settings */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-text-secondary flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-text-placeholder" /> 每日曝光预算 (元)
                  </label>
                  <input
                    type="number"
                    value={dailyBudget}
                    onChange={(e) => setDailyBudget(Math.max(10, Number(e.target.value)))}
                    className="border border-border-light bg-white rounded-xl px-3 py-1.5 text-xs text-text-primary font-sans focus:outline-none focus:border-brand-orange"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-text-secondary">连续推广周期 (天)</label>
                  <input
                    type="number"
                    value={durationDays}
                    onChange={(e) => setDurationDays(Math.max(1, Number(e.target.value)))}
                    className="border border-border-light bg-white rounded-xl px-3 py-1.5 text-xs text-text-primary font-sans focus:outline-none focus:border-brand-orange"
                  />
                </div>
              </div>

              {/* Forecast calculations indicator */}
              <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-100/80 space-y-2">
                <span className="text-[10px] font-bold text-text-secondary uppercase">📈 AI 投放效能预估指标</span>
                <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                  <div>投入总额: <strong className="font-mono text-brand-orange text-xs font-black">¥{dailyBudget * durationDays}</strong></div>
                  <div>连续曝光天数: <strong className="text-text-primary font-bold">{durationDays} 天</strong></div>
                  <div className="col-span-2 text-emerald-800 font-bold border-t border-dashed border-neutral-200/50 pt-1.5 mt-0.5 flex items-center gap-1">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping" />
                    预估将拉升曝光 PV: <span className="font-mono text-xs font-black">+{((dailyBudget * durationDays) * 15).toLocaleString()} 客户</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartAdsBoost}
                disabled={isBoostStarting}
                className="w-full py-2.5 rounded-xl bg-neutral-900 text-white text-xs font-black hover:bg-brand-orange transition-all shrink-0 cursor-pointer text-center"
              >
                {isBoostStarting ? "正在开启商业通道中..." : "一键启动付费曝光计划 / 详情页置顶推送"}
              </button>
            </div>

            {/* Existing Active Ad campaigns list & metrics */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-text-primary uppercase tracking-wider flex items-center justify-between pb-1">
                <span>⏱️ 在线投放监控看板 ({activeCampaigns.length})</span>
                <span className="text-[9px] bg-red-50 text-brand-error px-2 py-0.5 rounded font-mono font-bold">● LIVE</span>
              </h3>

              <div className="space-y-3 max-h-[340px] overflow-y-auto no-scrollbar">
                {activeCampaigns.map((ad) => (
                  <div key={ad.id} className="bg-white rounded-2xl border border-neutral-200/70 p-3.5 space-y-3 shadow-3xs relative overflow-hidden">
                    {/* Running status badge */}
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-text-primary truncate max-w-[190px]">
                        {ad.packageName}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[8.5px] font-black shrink-0 ${
                        ad.status === "running"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-100"
                          : "bg-neutral-100 text-text-placeholder border border-neutral-200"
                      }`}>
                        {ad.status === "running" ? "投放中" : "推广结束"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] bg-neutral-50/70 p-2 rounded-xl">
                      <div>广告方式: <strong className="text-text-primary block font-bold">{ad.methodName}</strong></div>
                      <div>预算上限: <strong className="text-brand-orange block font-bold font-mono">{ad.budget}</strong></div>
                      <div className="col-span-2 border-t border-dashed border-neutral-200/40 pt-1 mt-0.5 flex justify-between text-[9px] text-[#059669] font-semibold">
                        <span>已用金额: <strong className="font-mono text-text-primary">{ad.spent}</strong></span>
                        <span>累计投放周期: <strong className="text-text-primary">{ad.days} 天</strong></span>
                      </div>
                    </div>

                    {/* Metric Bars */}
                    {ad.status === "running" ? (
                      <div className="grid grid-cols-3 gap-2.5 text-center bg-white border border-neutral-100/80 p-2 rounded-xl shadow-3xs">
                        <div className="space-y-0.5">
                          <span className="text-[8px] text-text-placeholder uppercase block">曝光曝光PV</span>
                          <span className="text-xs font-black text-text-primary font-mono">{ad.impressions}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[8px] text-text-placeholder uppercase block">精准点击数</span>
                          <span className="text-xs font-black text-brand-orange font-mono">{ad.clicks}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[8px] text-text-placeholder uppercase block">进店成交转化</span>
                          <span className="text-xs font-black text-emerald-800 font-mono">+{ad.conversions}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2.5 text-center bg-neutral-50 border border-neutral-100/50 p-2 rounded-xl">
                        <div className="space-y-0.5">
                          <span className="text-[8px] text-text-placeholder uppercase block">曝光PV</span>
                          <span className="text-xs font-black text-text-placeholder font-mono">{ad.impressions}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[8px] text-text-placeholder uppercase block">点击数</span>
                          <span className="text-xs font-black text-text-placeholder font-mono">{ad.clicks}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[8px] text-text-placeholder uppercase block">带来订单额</span>
                          <span className="text-xs font-black text-text-placeholder font-mono">+{ad.conversions}</span>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-1.5 pt-1 border-t border-dashed border-neutral-150">
                      <button
                        type="button"
                        onClick={() => {
                          if (ad.status === "running") {
                            setActiveCampaigns(prev => prev.map(a => a.id === ad.id ? { ...a, status: "completed" } : a));
                            alert("广告投放已暂停暂停/终止，剩余预算将全额退回您的商户零钱。");
                          } else {
                            setActiveCampaigns(prev => prev.filter(a => a.id !== ad.id));
                            alert("已清除历史推广记录。");
                          }
                        }}
                        className="text-[9px] font-bold border border-neutral-200 px-2.5 py-1 rounded-lg bg-white text-text-secondary hover:bg-neutral-100 cursor-pointer"
                      >
                        {ad.status === "running" ? "结束/暂停" : "清除记录"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Social Platforms Quick Share */}
              <div className="bg-neutral-50/70 p-3.5 rounded-2xl border border-neutral-150 space-y-3 font-sans">
                <span className="text-[9.5px] font-black text-text-secondary uppercase tracking-wider block">
                  🌐 一键快捷裂变推流到主流社交朋友圈
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShareTarget("wechat");
                      useUserActionStore.getState().recordAction({ type: "click", target: "推广-分享微信渠道" });
                    }}
                    className="p-2 bg-white hover:bg-emerald-50 rounded-xl border border-neutral-250 transition-all flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="text-lg">💬</span>
                    <span className="text-[9.5px] font-bold text-text-primary">微信好友</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareTarget("moments");
                      useUserActionStore.getState().recordAction({ type: "click", target: "推广-分享微信朋友圈" });
                    }}
                    className="p-2 bg-white hover:bg-amber-50 rounded-xl border border-neutral-250 transition-all flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="text-lg">✨</span>
                    <span className="text-[9.5px] font-bold text-text-primary">微信朋友圈</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareTarget("xhs");
                      useUserActionStore.getState().recordAction({ type: "click", target: "推广-分享小红书" });
                    }}
                    className="p-2 bg-white hover:bg-red-50 rounded-xl border border-neutral-250 transition-all flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="text-lg">📕</span>
                    <span className="text-[9.5px] font-bold text-text-primary">小红书种草</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Social share preview simulation modal */}
          {shareTarget && (
            <div className="fixed inset-0 bg-[#0c0a09]/55 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
              <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-neutral-200/80 shadow-2xl relative page-enter">
                <h3 className="text-xs font-black text-text-primary mb-3 text-center uppercase tracking-wider flex items-center justify-center gap-1">
                  <span>🚀 拼配社交渠道一键裂变分享</span>
                </h3>

                <p className="text-[10px] text-text-secondary leading-normal mb-4">
                  已根据您的所选套餐和员工二维码自动转译出微信朋友圈专属卡片。点击“立即分享”将直飞美团大联盟接口发布！
                </p>

                {/* Mock Phone post view */}
                <div className="bg-neutral-900 text-white rounded-2xl p-4.5 space-y-3 shadow-sm border border-neutral-800 text-left font-sans">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💅</span>
                    <div>
                      <span className="text-[10.5px] font-black block">美人盟美甲美睫特惠精配卡</span>
                      <span className="text-[8px] text-text-placeholder">拼单/秒杀大爆品发售</span>
                    </div>
                  </div>
                  <p className="text-[9.5px] leading-relaxed text-neutral-200">
                    「经典日系冰透细碎流光猫眼美甲 💅」\n仅特惠¥88！大学城白领专属波谷解压臻品。
                  </p>
                  <div className="bg-white text-neutral-900 rounded-xl p-2 flex items-center justify-between text-[9px] border border-neutral-100">
                    <div>
                      <span className="font-bold text-[#E65100]">点我拼单抢约 [2人成团]</span>
                      <span className="text-[7.5px] text-text-placeholder block">来自大众点评星级商户通</span>
                    </div>
                    <span className="text-lg">✨</span>
                  </div>
                </div>

                <div className="flex gap-2.5 mt-5">
                  <button
                    type="button"
                    onClick={() => setShareTarget(null)}
                    className="flex-1 py-1.8 bg-neutral-100 hover:bg-neutral-200 rounded-xl font-bold text-[10px] text-text-secondary transition-all cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareTarget(null);
                      alert("🎉 成功分享至社交网络渠道！正在跟踪裂变点击，点击UV和新增到店预约将实时反馈于您的运营统计中心。");
                    }}
                    className="flex-1 py-1.8 bg-brand-orange hover:bg-neutral-950 text-white font-black rounded-xl text-[10px] transition-all cursor-pointer"
                  >
                    立即分享
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB CONTENT 3: CLOSED LOOP RECEIPT (数据闭环 & 退款评价引导小票)
          ------------------------------------------------------------- */}
      {activeTab === "receipt" && (
        <div className="space-y-5 page-enter font-sans">
          <div className="bg-amber-50/45 p-3 rounded-2xl border border-dashed border-brand-yellow/30 flex gap-2">
            <Gift className="w-4.5 h-4.5 text-brand-orange shrink-0 mt-0.5" />
            <p className="text-[11px] text-text-secondary leading-relaxed">
              <strong>“核销-评价”数据闭环：</strong>收银系统核销时，打印机将会联动在大众点评小票底层自动加印“评价有礼返券”专属带参码。老客收到后扫码打出 5 星好评，系统将自动返现，从而高速沉淀高星积分，大增商铺在公域大盘的人气指数。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Control & Live metrics */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-text-primary uppercase tracking-wider flex items-center gap-1">
                🧾 核销单据加印逻辑
              </h3>

              {/* Set Discount trigger */}
              <div className="bg-neutral-50/50 p-4 rounded-2xl border border-neutral-150 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-text-primary flex items-center gap-1.5 cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={hasFeedbackCoupon}
                      onChange={(e) => setHasFeedbackCoupon(e.target.checked)}
                      className="rounded border-neutral-300 text-brand-orange focus:ring-brand-orange w-3.5 h-3.5"
                    />
                    <span>打印时附带「星级好评评价有礼」返币</span>
                  </label>
                  <AIBadge />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10.5px] font-bold text-text-secondary">评价核销返券金额 (元)</label>
                  <input
                    type="number"
                    value={feedbackCouponVal}
                    disabled={!hasFeedbackCoupon}
                    onChange={(e) => setFeedbackCouponVal(Math.max(1, Number(e.target.value)))}
                    className="border border-border-light bg-white rounded-xl px-3 py-1.5 text-xs text-text-primary font-sans focus:outline-none focus:border-brand-orange disabled:opacity-50"
                  />
                  <span className="text-[9px] text-text-placeholder leading-relaxed mt-0.5">
                    * 顾客完成评价后，其五星好评在美团常驻3日，系统将全自动将 ¥{feedbackCouponVal} 无门槛专属返现抵用券归集到该点评顾客账号，下次回头客率暴增 48%！
                  </span>
                </div>
              </div>

              {/* Trigger click simulated print */}
              <button
                type="button"
                onClick={handlePrintReceipt}
                disabled={isPrinting}
                className="w-full py-2.5 rounded-xl bg-brand-orange hover:bg-neutral-900 text-white text-xs font-black transition-all shadow-3xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                {isPrinting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>高速向小票机出单中...</span>
                  </>
                ) : (
                  <>
                    <Printer className="w-4 h-4 text-white" />
                    <span>一键联动出单 🧾 模拟收银并打印防伪评价小票</span>
                  </>
                )}
              </button>

              {/* Live closed data Closed Loop Gauge Metrics */}
              <div className="bg-white rounded-2xl border border-neutral-150 p-4 space-y-3 shadow-3xs font-sans">
                <span className="text-[10px] font-black text-text-secondary uppercase block">
                  📊 大美团同城排行与星级闭环增长指标
                </span>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-neutral-50/70 p-2.5 rounded-xl">
                    <span className="text-[8.5px] text-text-placeholder block uppercase">店铺综合星级评级</span>
                    <strong className="text-lg font-black text-brand-orange font-mono">
                      {storeRating.toFixed(2)} <span className="text-xs text-text-secondary font-medium">/ 5分</span>
                    </strong>
                    <span className="text-[8px] text-emerald-800 block font-semibold mt-1">
                      (已排商圈前 4.6% 档 📈)
                    </span>
                  </div>

                  <div className="bg-neutral-50/70 p-2.5 rounded-xl">
                    <span className="text-[8.5px] text-text-placeholder block uppercase font-sans">累计收到精选评价</span>
                    <strong className="text-lg font-black text-[#1F2937] font-mono">
                      {ratingsCount} <span className="text-xs text-text-secondary font-medium font-sans">条</span>
                    </strong>
                    <span className="text-[8px] text-brand-orange block font-semibold mt-1 font-sans">
                      (小票好评转化率 81.2%)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Thermal Receipt Simulator Printing Outputs */}
            <div className="bg-[#1f1d1a]/5 text-[#f5f5f4] rounded-2xl p-4.5 border border-neutral-300 min-h-[300px] flex flex-col justify-between relative shadow-inner overflow-hidden font-mono text-xs">
              {/* Receipt Background tear-off teeth visual element at top */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-neutral-200/25 flex justify-between select-none">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div key={i} className="w-2.5 h-1 bg-white rotate-45 shrink-0" />
                ))}
              </div>

              {isPrinting && (
                <div className="absolute inset-0 bg-[#0c0a09]/80 backdrop-blur-3xs flex flex-col items-center justify-center gap-3 z-10 text-white">
                  <Printer className="w-7 h-7 text-brand-orange animate-pulse" />
                  <span className="text-xs font-bold font-sans">联动大盘小票热敏印刷中...</span>
                </div>
              )}

              {printedReceipts.length > 0 ? (
                <div className="space-y-4 pt-2 pb-1 text-[#292524] font-mono leading-relaxed select-text">
                  <span className="text-[8px] text-neutral-400 block text-right">热敏防伪票本: {printedReceipts[0].receiptNo}</span>
                  
                  <div className="text-center font-sans">
                    <h4 className="font-black text-xs text-neutral-800 tracking-wider">★ 美丽商盟智能美学沙龙 ★</h4>
                    <span className="text-[8.5px] text-neutral-500 block">连接美团大盘收银引擎就绪</span>
                  </div>

                  {/* Receipt Lines */}
                  <div className="border-t border-b border-dashed border-neutral-300 py-1.5 space-y-1 text-[10px]">
                    <div className="flex justify-between">
                      <span>单据属性:</span>
                      <span>美团线上核销单</span>
                    </div>
                    <div className="flex justify-between">
                      <span>核销时刻:</span>
                      <span className="text-[9px]">{printedReceipts[0].date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>负责美甲师:</span>
                      <span className="font-bold">{printedReceipts[0].staffName}</span>
                    </div>
                  </div>

                  {/* Order Details */}
                  <div className="space-y-1.5 text-[10px]">
                    <span className="font-bold">服务/核销项目:</span>
                    <div className="flex justify-between font-bold text-neutral-800">
                      <span className="line-clamp-1 max-w-[180px]">{printedReceipts[0].packageName}</span>
                      <span>¥{printedReceipts[0].price}</span>
                    </div>
                  </div>

                  {/* Feedback incentivization Code block inside receipt */}
                  {printedReceipts[0].couponOff > 0 && (
                    <div className="bg-amber-50/50 rounded-xl border border-dashed border-brand-orange/40 p-2 space-y-1 text-center text-[10px] font-sans">
                      <span className="font-black text-brand-orange tracking-wider block text-[10.5px]">💬 顾客五星评价返现激励 💬</span>
                      <p className="text-[8.5px] text-[#292524] leading-normal font-sans">
                        微信/美团官方APP扫码此小票码, 并提交本次服务的 [美图好评⭐] 满 15 字，美团系统自动送 <strong>¥{printedReceipts[0].couponOff}元无门槛电子优惠券</strong>
                      </p>
                      
                      {/* Interactive Customer Simulated evaluation Trigger */}
                      <button
                        type="button"
                        onClick={() => handleSimulateCustomerReview(printedReceipts[0].id)}
                        disabled={printedReceipts[0].ratingAdded}
                        className={`mt-2 w-full py-1 rounded-lg text-[9px] font-black transition-all cursor-pointer block border shadow-3xs ${
                          printedReceipts[0].ratingAdded
                            ? "bg-neutral-100 text-[#059669] border-[#10B981]/20 cursor-not-allowed"
                            : "bg-neutral-900 label-white text-white hover:bg-brand-orange hover:border-brand-orange border-neutral-900"
                        }`}
                      >
                        {printedReceipts[0].ratingAdded ? (
                          <span className="flex items-center justify-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5 text-[#10B981]" />
                            <span>顾客评价圆满完成 (返券已划拨)</span>
                          </span>
                        ) : (
                          <span>模拟：顾客使用美团扫票评价</span>
                        )}
                      </button>
                    </div>
                  )}

                  <div className="text-center text-[8px] text-neutral-400 font-sans border-t border-dashed border-neutral-200 pt-1.5">
                    感谢客官捧场，期待下次为您定制指尖星沙！
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-2 max-w-xs m-auto font-sans text-neutral-600">
                  <span className="text-3xl text-neutral-400 block font-mono">🧾</span>
                  <span className="text-xs font-black block">收银出票联动空闲</span>
                  <p className="text-[10px] text-neutral-400 leading-normal">
                    点击左侧“联动出单”按钮，模拟店内技师接待收款，出纸小票自带评价自动溯源有礼，完成高转化数据运营闭环。
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          TAB CONTENT 4: ALLIANCE / MULTI COLLAB (异业联盟)
          ------------------------------------------------------------- */}
      {activeTab === "alliance" && (
        <div className="space-y-5 page-enter font-sans">
          <div className="bg-indigo-50 text-indigo-900 border border-indigo-100 p-3 rounded-2xl flex items-start gap-2.5">
            <Building className="w-4.5 h-4.5 text-indigo-700 mt-0.5 shrink-0" />
            <div className="text-[11px] leading-relaxed">
              <strong>同城异业联名引流：</strong>单打独斗不如强强联合！系统支持与周边高质美容会馆、美发沙龙、精品咖啡馆、名媛瑜伽建立“异业商业联盟”。互发拼单互斥优惠券，在彼此美团/大众点评商户通页互相置顶引客，倍数扩大本商圈新客曝光面！
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Creator form */}
            <form onSubmit={handleCreateAlliance} className="space-y-4">
              <h3 className="text-xs font-black text-text-primary uppercase tracking-wider flex items-center gap-1 leading-normal">
                🤝 注册/缔结新异业联盟合作伙伴
              </h3>

              {/* Partner Name input */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-text-secondary">联盟合作伙伴店名</label>
                <input
                  type="text"
                  placeholder="如: 曼恩奢华名发沙龙、Soul 普拉提瑜伽馆"
                  value={newPartnerName}
                  onChange={(e) => setNewPartnerName(e.target.value)}
                  className="border border-border-light bg-white rounded-xl px-3 py-1.8 text-xs text-text-primary font-sans focus:outline-none focus:border-brand-orange"
                />
              </div>

              {/* Partner type drop */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-text-secondary">所属高客流业态</label>
                  <select
                    value={newPartnerType}
                    onChange={(e) => setNewPartnerType(e.target.value)}
                    className="w-full border border-border-light rounded-xl px-3 py-1.8 text-xs bg-white text-text-primary font-medium focus:outline-none"
                  >
                    <option value="美发理发">美容美发</option>
                    <option value="轻餐咖啡">精致咖啡 / 甜点</option>
                    <option value="美容Spa">高级护理 / 水疗</option>
                    <option value="服装服饰">高端服装定制</option>
                    <option value="瑜伽普拉提">名媛瑜伽 / 体态训练</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-text-secondary">合作类型</label>
                  <select
                    value={allianceCouponType}
                    onChange={(e: any) => setAllianceCouponType(e.target.value)}
                    className="w-full border border-border-light rounded-xl px-3 py-1.8 text-xs bg-white text-text-primary font-medium focus:outline-none"
                  >
                    <option value="voucher_exch">互换引客优惠券</option>
                    <option value="co_brand_package">合作推出【联名特惠】</option>
                  </select>
                </div>
              </div>

              {/* Coop Description */}
              <div className="flex flex-col gap-1 font-sans">
                <label className="text-[11px] font-bold text-text-secondary">
                  合作契机及优惠规则描述
                </label>
                <textarea
                  value={discountDesc}
                  onChange={(e) => setDiscountDesc(e.target.value)}
                  placeholder="如：美指沙龙送对方30元烫染全折券，对方返推享美甲8.5折。核销结果由大盘API实时对账结算..."
                  rows={2}
                  className="border border-border-light bg-white rounded-xl px-3 py-2 text-xs text-text-primary font-sans focus:outline-none focus:border-brand-orange"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-neutral-900 border border-neutral-900 text-white text-xs font-black hover:bg-brand-orange hover:border-brand-orange cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-white" />
                <span>发起联名合作 ｜ 确立同盟</span>
              </button>
            </form>

            {/* List Active Partners */}
            <div className="space-y-4 font-sans">
              <h3 className="text-xs font-black text-text-primary uppercase tracking-wider block pb-1 border-b border-neutral-100">
                ⭐ 当前线上活跃异业同盟商圈 ({partners.length})
              </h3>

              <div className="space-y-3 max-h-[340px] overflow-y-auto no-scrollbar font-sans">
                {partners.map(p => (
                  <div key={p.id} className="bg-neutral-50/70 hover:bg-neutral-50 transition-all border border-neutral-250 rounded-2xl p-3.5 space-y-2.5 relative shadow-3xs">
                    {/* Header line partner */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-lg">
                          {p.type === "轻餐咖啡" ? "☕" : p.type === "美容Spa" ? "🌸" : p.type === "美发理发" ? "💈" : "🛍️"}
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-black text-text-primary truncate">{p.name}</span>
                          <span className="text-[8.5px] bg-neutral-150 rounded px-1.5 py-0.2 self-start font-bold mt-0.5">
                            {p.type} ｜ {p.method}
                          </span>
                        </div>
                      </div>

                      <span className="text-[8px] text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-1.5 py-0.5 font-bold shrink-0">
                        合作生效中
                      </span>
                    </div>

                    {/* Description rules details */}
                    <p className="text-[10px] text-text-secondary leading-relaxed bg-white p-2 rounded-xl border border-neutral-100/50">
                      <strong>互换方案:</strong> {p.details}
                    </p>

                    {/* Stats details line */}
                    <div className="grid grid-cols-3 gap-1 pt-1.5 text-center text-[10px] border-t border-dashed border-neutral-200">
                      <div>
                        <span className="text-text-placeholder block text-[8px] uppercase">互派券数</span>
                        <span className="font-mono text-text-primary font-bold">{p.dispatched}</span>
                      </div>
                      <div>
                        <span className="text-text-placeholder block text-[8px] uppercase">对方引流回执</span>
                        <span className="font-mono text-brand-orange font-bold">+{p.referralCount}</span>
                      </div>
                      <div>
                        <span className="text-text-placeholder block text-[8px] uppercase">互核成功转化</span>
                        <span className="font-mono text-emerald-800 font-bold">{p.redeemed} 单</span>
                      </div>
                    </div>

                    {/* Interactive alliance push voucher simulation */}
                    <div className="flex justify-end gap-1.5 pt-1 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={() => {
                          setPartners(prev => prev.map(pt => pt.id === p.id ? { ...pt, dispatched: pt.dispatched + 10, referralCount: pt.referralCount + 2 } : pt));
                          alert(`🎉 成功联动群发对方代金券！\n已通过美团异业大联盟联合推送至双方注册老客群，并在双方店铺底栏置顶展示！`);
                        }}
                        className="text-[9px] font-black bg-neutral-900 border border-neutral-900 text-white px-3 py-1.2 rounded-lg hover:bg-brand-orange hover:border-brand-orange transition-all cursor-pointer"
                        title="推券入美团联盟展示位"
                      >
                        互推优惠/一键群发
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => {
                          setPartners(prev => prev.filter(pt => pt.id !== p.id));
                          alert("该异业联盟已解除，合作券下架，核销关系终止。");
                        }}
                        className="text-[9px] font-bold border border-neutral-200 px-2.5 py-1.2 rounded-lg bg-white text-text-secondary hover:bg-red-50 hover:text-brand-error hover:border-red-100 transition-all cursor-pointer shadow-3xs"
                      >
                        终止同盟
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
