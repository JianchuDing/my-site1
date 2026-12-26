export class SupabaseConfigurationError extends Error {
  constructor() {
    super("Supabase 还没有配置。请先在 .env.local 中填写两个公开变量，然后重启开发服务器。");
    this.name = "SupabaseConfigurationError";
  }
}

type SupabaseConfig = {
  url: string;
  publishableKey: string;
};

/**
 * The only place where Supabase connection settings are read.
 * Both values are public by design; access control lives in RLS policies.
 */
export function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new SupabaseConfigurationError();
  }

  return { url, publishableKey };
}
