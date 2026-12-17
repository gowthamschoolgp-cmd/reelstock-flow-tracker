// Created by the Lovable Auth integration. Edit to tune SDK options; it is
// only re-created when deleted.
import { createAuthServer, type AuthServer } from "@lovable.dev/lovable-auth-js/server";

import { AUTH_SETUP } from "@/integrations/auth/setup";

let instance: AuthServer | null = null;

export function getAuth(): AuthServer {
  if (!instance) {
    instance = createAuthServer({
      setup: AUTH_SETUP,
      trustRequestOrigin: true,
      errorURL: "/",
      hooks: {
        session: {
          create: {
            // Saves the person's name and email so the owner can approve them as a worker.
            before: async ({ user }) => {
              try {
                const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
                const { error } = await supabaseAdmin.from("profiles").upsert(
                  {
                    user_id: user.id,
                    display_name: user.name ?? user.email ?? null,
                    email: user.email ?? null,
                  },
                  // A session without name or email must not blank a saved profile.
                  { onConflict: "user_id", ignoreDuplicates: !user.email && !user.name },
                );
                if (error) console.error("Could not save the user profile", error);
              } catch (error) {
                console.error("Could not save the user profile", error);
              }
            },
          },
        },
      },
    });
  }
  return instance;
}
