export type Congestion = "여유" | "보통" | "혼잡";
export type Gender = "male" | "female" | "other";

export interface Bar {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  hours: string;
  description: string;
  is_solo_friendly: boolean;
  area: string;
  baseMaleCount: number;
  baseFemaleCount: number;
  isOpenNow: boolean;
}

export interface CheckIn {
  id: string;
  barId: string;
  gender: Gender;
  createdAt: number;
}

export interface Message {
  id: string;
  barId: string;
  nickname: string;
  content: string;
  createdAt: number;
}

export interface PointEntry {
  id: string;
  amount: number;
  type: "ad_watch" | "mission" | "used" | "review";
  barId?: string;
  createdAt: number;
}

export interface Coupon {
  id: string;
  barId: string;
  title: string;
  description: string;
  pointCost: number;
  createdAt: number;
}

export interface MyCoupon {
  id: string;
  couponId: string;
  barId: string;
  redeemCode: string;
  acquiredAt: number;
  usedAt: number | null;
}

export interface Review {
  id: string;
  barId: string;
  nickname: string;
  rating: number;
  soloFriendly: boolean;
  content: string;
  createdAt: number;
}

export interface BarStats {
  maleCount: number;
  femaleCount: number;
  congestion: Congestion;
}
