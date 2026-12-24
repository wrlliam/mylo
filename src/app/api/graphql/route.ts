import { createYoga } from "graphql-yoga";
import { env } from "@/env";
import type { CookieStore } from "@/lib/graphql/builder";
import { schema } from "@/lib/graphql/schema";
import { createContext } from "@/lib/graphql/context";
import { CHILD_SESSION_COOKIE } from "@/lib/auth/child";

const yoga = createYoga<{ cookieStore: CookieStore }>({
  schema,
  context: async ({ request, cookieStore }) => ({ ...(await createContext(request)), _cookieStore: cookieStore }),
  graphqlEndpoint: "/api/graphql",
  fetchAPI: { Response },
});

async function handler(request: Request): Promise<Response> {
  // childLogin and childLogout leave their cookie change here.
  const cookieStore: CookieStore = {};
  const response = await yoga.handleRequest(request, { cookieStore });
  if (!cookieStore.token && !cookieStore.clear) return response;

  const secure = env.BETTER_AUTH_URL.startsWith("https:") ? "; Secure" : "";
  const headers = new Headers(response.headers);
  headers.append(
    "Set-Cookie",
    cookieStore.token
      ? `${CHILD_SESSION_COOKIE}=${cookieStore.token}; Path=/; HttpOnly; SameSite=Lax; Expires=${cookieStore.expires!.toUTCString()}${secure}`
      : `${CHILD_SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
  );
  return new Response(response.body, { status: response.status, headers });
}

export { handler as GET, handler as POST };
