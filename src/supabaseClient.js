import { createClient } from '@supabase/supabase-js';

const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Read temporary keys from localStorage if env variables are placeholders
const localUrl = localStorage.getItem('temp_supabase_url') || '';
const localKey = localStorage.getItem('temp_supabase_key') || '';

// Determine active credentials
const activeUrl = localUrl || envUrl;
const activeKey = localKey || envKey;

// Check if credentials are valid and not placeholders
export const isConfigured = 
  activeUrl && 
  activeKey && 
  !activeUrl.includes('your-supabase-url') && 
  !activeKey.includes('your-supabase-anon-key-placeholder');

// Initialize client (use placeholder if not configured to prevent startup crashes)
export const supabase = createClient(
  isConfigured ? activeUrl : 'https://placeholder-project.supabase.co', 
  isConfigured ? activeKey : 'placeholder-anon-key'
);

// Helper methods to set keys dynamically from the UI
export const saveTemporaryKeys = (url, key) => {
  localStorage.setItem('temp_supabase_url', url.trim());
  localStorage.setItem('temp_supabase_key', key.trim());
  window.location.reload();
};

export const clearTemporaryKeys = () => {
  localStorage.removeItem('temp_supabase_url');
  localStorage.removeItem('temp_supabase_key');
  window.location.reload();
};
