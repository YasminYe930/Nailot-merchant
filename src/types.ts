// TypeScript Shared Interfaces for Meituan Nail AI

export interface StyleItem {
  id: string;
  name: string;
  price: number;
  image: string;
  clicks: number;
  appointments: number;
  tags: string[];
  rating: number;
  aiRecommendation: string;
  skinTone: string;
  nailShape: string;
  styleStyle: string;
  riskLevel: string;
}

export interface Technician {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
  bookingsToday: number;
  status: string; // "空闲" | "忙碌中"
  rating: number;
}

export interface TodoTask {
  id: string;
  type: string; // "style" | "review" | "customer"
  text: string;
  count: number;
  resolved: boolean;
}

export interface GroupBuyDeal {
  id: string;
  name: string;
  origPrice: number;
  suggPrice: number;
  reason: string;
}

export interface CustomerPersona {
  id: string;
  name: string;
  avatar: string;
  ageGroup: string;
  visitCount: number;
  preferredStyles: string[];
  spendingHabit: string;
  lastVisitDate: string;
  avgSpend: number;
  nailCondition: string;
  preferredTech: string;
  marketingAIPrediction: string;
}

export interface DashboardData {
  success: boolean;
  stats: {
    aiContribution: string;
    todayAppointments: number;
    todayVirtualTryon: number;
    pendingTodos: number;
  };
  aiGreeting: string;
  todos: TodoTask[];
  funnel: {
    name: string;
    value: number;
    percent: string;
    sub: string;
  }[];
  hotStyles: StyleItem[];
}
