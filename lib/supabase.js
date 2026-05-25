import { createClient } from '@supabase/supabase-js';

function getEnv(name) {
  const value = process.env[name];
  return value && value.trim() ? value : null;
}

const supabaseHelpers = {
  createSupabaseBrowserClient() {
  const url = getEnv('NEXT_PUBLIC_SUPABASE_URL');
  const anonKey = getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY');

  if (!url || !anonKey) {
    return null;
  }

  return createClient(url, anonKey);
  },

  createSupabaseServerClient() {
  const url = getEnv('NEXT_PUBLIC_SUPABASE_URL');
  const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');

  if (!url || !serviceRoleKey) {
    return null;
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  },

  getSupabaseConfig() {
    return {
      url: getEnv('NEXT_PUBLIC_SUPABASE_URL'),
      anonKey: getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
      serviceRoleKey: getEnv('SUPABASE_SERVICE_ROLE_KEY'),
      storageBucket: getEnv('S3_BUCKET'),
    };
  }
};

export default supabaseHelpers;
