-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create tables table
CREATE TABLE IF NOT EXISTS tables (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  table_number INTEGER NOT NULL UNIQUE,
  occupied BOOLEAN DEFAULT FALSE,
  chairs INTEGER DEFAULT 4,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create menu_items table
CREATE TABLE IF NOT EXISTS menu_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('starter', 'breakfast', 'lunch', 'supper', 'dessert', 'beverage')),
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  total DECIMAL(10, 2) NOT NULL,
  paid BOOLEAN DEFAULT FALSE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create cashier_transactions table
CREATE TABLE IF NOT EXISTS cashier_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_tables_number ON tables(table_number);
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_table ON orders(table_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_cashier_transactions_order ON cashier_transactions(order_id);

-- Enable Row Level Security (RLS)
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cashier_transactions ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
-- Allow read access to all tables for authenticated users
CREATE POLICY "Allow read access to customers" ON customers
  FOR SELECT USING (true);

CREATE POLICY "Allow read access to tables" ON tables
  FOR SELECT USING (true);

CREATE POLICY "Allow read access to menu_items" ON menu_items
  FOR SELECT USING (true);

CREATE POLICY "Allow read access to orders" ON orders
  FOR SELECT USING (true);

CREATE POLICY "Allow read access to order_items" ON order_items
  FOR SELECT USING (true);

CREATE POLICY "Allow read access to cashier_transactions" ON cashier_transactions
  FOR SELECT USING (true);

-- Allow insert, update, delete for authenticated users (adjust as needed)
CREATE POLICY "Allow insert to customers" ON customers
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow insert to tables" ON tables
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow insert to menu_items" ON menu_items
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow insert to orders" ON orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow insert to order_items" ON order_items
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow insert to cashier_transactions" ON cashier_transactions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update to customers" ON customers
  FOR UPDATE USING (true);

CREATE POLICY "Allow update to tables" ON tables
  FOR UPDATE USING (true);

CREATE POLICY "Allow update to orders" ON orders
  FOR UPDATE USING (true);

CREATE POLICY "Allow delete to customers" ON customers
  FOR DELETE USING (true);

CREATE POLICY "Allow delete to tables" ON tables
  FOR DELETE USING (true);

CREATE POLICY "Allow delete to orders" ON orders
  FOR DELETE USING (true);
