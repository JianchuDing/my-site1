import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseConfig, SupabaseConfigurationError } from "@/lib/supabase/config";

export async function updateSession(request: NextRequest) {
  let config;

  try {
    config = getSupabaseConfig();
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      // Keep public pages usable while the project is being configured.
      return NextResponse.next({ request });
    }
    throw error;
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([key, value]) => {
          supabaseResponse.headers.set(key, value);
        });
      },
    },
  });

  // Keep this call directly after createServerClient. getClaims verifies the
  // token and refreshes it when needed; never rely on getSession() here.
  await supabase.auth.getClaims();

  // Return the response built by setAll so refreshed cookies reach both
  // Server Components and the browser.
  return supabaseResponse;
}
