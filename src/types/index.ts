// Types for the Restaurant POS Application

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
}

export interface Table {
  id: string;
  table_number: number;
  occupied: boolean;
  chairs: number;
  created_at: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  order_items: OrderItem[];
  total: number;
  paid: boolean;
  customer_id?: string;
  table_id?: string;
  created_at: string;
  status: "pending" | "completed" | "cancelled";
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: "starter" | "breakfast" | "lunch" | "supper" | "dessert" | "beverage";
  description: string;
  image_url?: string;
}

export interface CashierTransaction {
  id: string;
  order_id: string;
  amount: number;
  payment_method: string;
  created_at: string;
}

// Database table names
export type DatabaseTables = {
  customers: Customer;
  tables: Table;
  orders: Order;
  order_items: OrderItem;
  menu_items: MenuItem;
  cashier_transactions: CashierTransaction;
};
