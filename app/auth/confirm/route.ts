import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";

/**
 * Handles both confirmation link formats Supabase can produce for SSR:
 * an OTP token hash (the template recommended for PKCE), or a PKCE code
 * from the default confirmation redirect.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  if (tokenHash && type) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });

      if (!error) {
        redirect("/notes?notice=confirmed");
      }
    } catch (error) {
      // Next.js redirects are thrown; only real verification failures should
      // fall through to the readable login-page error below.
      if (error && typeof error === "object" && "digest" in error) {
        throw error;
      }
    }
  } else if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error) {
        redirect("/notes?notice=confirmed");
      }
    } catch (error) {
      if (error && typeof error === "object" && "digest" in error) {
        throw error;
      }
    }
  }

  redirect("/login?notice=confirm-failed");
}
