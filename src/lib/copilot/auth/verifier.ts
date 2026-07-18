import { createClient } from "@supabase/supabase-js";

/**
 * Verifies admin authentication using the Bearer token header.
 * Checks against Supabase Auth to confirm user identity and admin email.
 */
export async function verifyAdminAuth(authHeader: string | null): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  const token = authHeader.substring(7);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bymvyalvifgzgljuwltu.supabase.co";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_xBlcwC6HflTNBDAvuP2ZPA_7aKPXS9P";
  const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);

  try {
    const { data: { user }, error } = await supabaseClient.auth.getUser(token);
    if (error || !user || user.email !== "admin@pgos.com") {
      return false;
    }
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Creates an authenticated Supabase client using the client's Bearer token.
 */
export function getAuthenticatedClient(authHeader: string | null) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bymvyalvifgzgljuwltu.supabase.co";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_xBlcwC6HflTNBDAvuP2ZPA_7aKPXS9P";

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    return createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
  }
  return createClient(supabaseUrl, supabaseAnonKey);
}
