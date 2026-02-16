
export enum OrderStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  tokens: number;
  isAdmin: boolean;
  avatar: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  productId: number;
  productName: string;
  tokensSpent: number;
  status: OrderStatus;
  date: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'success' | 'error' | 'info';
  date: string;
  read: boolean;
}
