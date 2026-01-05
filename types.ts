export interface User {
  id: string
  discord_id: string
  discord_username: string
  discord_avatar: string | null
  email: string | null
  is_admin: boolean
  created_at: string
  last_login: string
}

export interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
  created_at: string
}

export interface Resource {
  id: string
  title: string
  description: string | null
  category_id: string | null
  preview_url: string
  file_url: string
  file_size: number | null
  file_type: string | null
  uploaded_by: string | null
  download_count: number
  is_approved: boolean
  created_at: string
  updated_at: string
  category?: Category
  uploader?: User
}

export interface Download {
  id: string
  resource_id: string
  user_id: string | null
  ip_address: string | null
  downloaded_at: string
  resource?: Resource
  user?: User
}

export interface SiteVisit {
  id: string
  user_id: string | null
  ip_address: string | null
  page_visited: string | null
  user_agent: string | null
  visited_at: string
  user?: User
}

export interface LoginHistory {
  id: string
  user_id: string
  ip_address: string | null
  user_agent: string | null
  logged_in_at: string
  user?: User
}
