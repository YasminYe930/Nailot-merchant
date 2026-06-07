import React from "react";
import { Sparkles, Loader2 } from "lucide-react";

// ✨ Elegant, high-contrast AI mini tag with warm styling
export const AIBadge: React.FC = () => {
  return (
    <div className="inline-flex items-center gap-1 bg-[#FFF9E6] text-[#D49E00] font-sans font-bold text-xs px-2.5 py-0.5 rounded-full border border-[#FFEBA6]/50">
      <Sparkles className="w-3 h-3 fill-[#D49E00]" />
      <span>AI</span>
    </div>
  );
};

// Generates warm glow card with an elegant recommendation
interface AIAdviceCardProps {
  advice: string;
  onActionClick?: () => void;
  actionText?: string;
}

export const AIAdviceCard: React.FC<AIAdviceCardProps> = ({ advice, onActionClick, actionText = "立即应用" }) => {
  return (
    <div className="bg-[#FFF9E6] border border-[#FFEBA6]/50 rounded-[16px] p-4 flex flex-col gap-3 relative overflow-hidden transition-all duration-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:scale-[1.01] w-full h-auto min-h-[130px] shrink-0 flex-none shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
      {/* Absolute faint backing shine */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFC20E]/5 rounded-full blur-2xl pointer-events-none" />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#FFC20E]/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-[#FF6A00] fill-[#FF6A00]" />
          </div>
          <span className="font-semibold text-sm text-[#1A1A1A]">AI 智能经营建议</span>
        </div>
        <AIBadge />
      </div>
      
      <p className="text-[#666666] text-sm leading-relaxed whitespace-pre-line break-words">
        {advice}
      </p>

      {onActionClick && (
        <div className="flex justify-end mt-1">
          <button
            id="apply-advice-btn"
            onClick={onActionClick}
            className="text-xs font-semibold px-3.5 py-1.5 rounded-[12px] bg-[#FF6A00] text-white hover:bg-[#FF8533] active:bg-[#E65F00] transition-all shadow-sm active:scale-95 cursor-pointer border-0"
          >
            {actionText}
          </button>
        </div>
      )}
    </div>
  );
};

// Skeleton Screen with beautiful warm pulse loading
export const SkeletonPulse: React.FC<{ heightClassName?: string }> = ({ heightClassName = "h-24" }) => {
  return (
    <div className={`w-full rounded-[16px] bg-white p-4 flex flex-col gap-3 animate-pulse border border-[#EEEEEE] shadow-[0_4px_16px_rgba(0,0,0,0.06)]`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-100" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="h-4 bg-gray-100 rounded w-1/3" />
          <div className="h-3 bg-gray-100 rounded w-1/2" />
        </div>
      </div>
      <div className={`w-full ${heightClassName} bg-gray-50 rounded-[12px]`} />
    </div>
  );
};

// Loading Dialog overlay for AI Generation states
export const AILoadingOverlay: React.FC<{ message?: string }> = ({ message = "AI 正在思考并打标款式资产..." }) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#1a1a1a]/40 backdrop-blur-xs flex items-center justify-center p-6">
      <div className="bg-white rounded-[16px] p-6 max-w-xs w-full shadow-[0_8px_24px_rgba(0,0,0,0.08)] flex flex-col items-center text-center gap-4 border border-[#EEEEEE]">
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-[#FFC20E]/10 flex items-center justify-center ai-pulse-glow">
            <Loader2 className="w-8 h-8 text-[#FF6A00] animate-spin" />
          </div>
          <Sparkles className="w-5 h-5 text-[#FFC20E] absolute -top-1 -right-1 fill-[#FFC20E] animate-bounce" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-[#1A1A1A] text-base">智能云脑分析中</p>
          <p className="text-xs text-[#666666]">{message}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#FFC20E] animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2.5 h-2.5 rounded-full bg-[#FF6A00] animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2.5 h-2.5 rounded-full bg-[#FFC20E] animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};
