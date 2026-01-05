-- Academicy Design Database Schema

-- Users table (stores Discord user info and admin status)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discord_id TEXT UNIQUE NOT NULL,
  discord_username TEXT NOT NULL,
  discord_avatar TEXT,
  email TEXT,
  is_admin BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories for resources
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resources table (textures, fonts, PSDs, etc.)
CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  preview_url TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  file_type TEXT,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  download_count INTEGER DEFAULT 0,
  is_approved BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Downloads tracking
CREATE TABLE downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  ip_address TEXT,
  downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Site visits tracking
CREATE TABLE site_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  ip_address TEXT,
  page_visited TEXT,
  user_agent TEXT,
  visited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Login history
CREATE TABLE login_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  ip_address TEXT,
  user_agent TEXT,
  logged_in_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default categories
INSERT INTO categories (name, slug, icon) VALUES
  ('Elementos', 'elementos', 'puzzle'),
  ('Texturas', 'texturas', 'layers'),
  ('Fundos', 'fundos', 'image'),
  ('Fonts', 'fonts', 'type'),
  ('PSDs', 'psds', 'file-image');

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE login_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Allow public read access to users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow users to update their own data" ON users FOR UPDATE USING (auth.uid()::text = discord_id);

-- RLS Policies for categories (public read)
CREATE POLICY "Allow public read access to categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Allow admins to manage categories" ON categories FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE discord_id = auth.uid()::text AND is_admin = true)
);

-- RLS Policies for resources
CREATE POLICY "Allow public read access to approved resources" ON resources FOR SELECT USING (is_approved = true);
CREATE POLICY "Allow admins to manage all resources" ON resources FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE discord_id = auth.uid()::text AND is_admin = true)
);
CREATE POLICY "Allow admins to insert resources" ON resources FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE discord_id = auth.uid()::text AND is_admin = true)
);

-- RLS Policies for downloads
CREATE POLICY "Allow insert downloads" ON downloads FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow admins to view downloads" ON downloads FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE discord_id = auth.uid()::text AND is_admin = true)
);

-- RLS Policies for site_visits
CREATE POLICY "Allow insert visits" ON site_visits FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow admins to view visits" ON site_visits FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE discord_id = auth.uid()::text AND is_admin = true)
);

-- RLS Policies for login_history
CREATE POLICY "Allow insert login history" ON login_history FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow admins to view login history" ON login_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE discord_id = auth.uid()::text AND is_admin = true)
);

-- Create indexes for better performance
CREATE INDEX idx_resources_category ON resources(category_id);
CREATE INDEX idx_resources_uploaded_by ON resources(uploaded_by);
CREATE INDEX idx_downloads_resource ON downloads(resource_id);
CREATE INDEX idx_downloads_user ON downloads(user_id);
CREATE INDEX idx_site_visits_user ON site_visits(user_id);
CREATE INDEX idx_login_history_user ON login_history(user_id);
