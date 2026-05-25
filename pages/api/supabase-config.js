import supabaseHelpers from '../../lib/supabase';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const config = supabaseHelpers.getSupabaseConfig();
  const serverClient = supabaseHelpers.createSupabaseServerClient();

  return res.status(200).json({
    configured: Boolean(config.url && config.anonKey && config.serviceRoleKey),
    projectUrl: config.url,
    storageBucket: config.storageBucket,
    serverClientReady: Boolean(serverClient),
  });
}

