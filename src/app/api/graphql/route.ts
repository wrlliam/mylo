import { createYoga } from "graphql-yoga";
import { schema } from "@/lib/graphql/schema";
import { createContext } from "@/lib/graphql/context";
import { CHILD_SESSION_COOKIE } from "@/lib/auth/child";

export const runtime = "nodejs";

type CookieStore = {
  token?: string;
  expires?: Date;
  clear?: boolean;
};

const yoga = createYoga({
  schema,
  context: ({ request, params }) => {
    const cookieStore: CookieStore = {};
    return { ...createContext(request), _cookieStore: cookieStore };
  },
  graphqlEndpoint: "/api/graphql",
  fetchAPI: { Response },
});

async function handler(request: Request): Promise<Response> {
  const cookieStore: CookieStore = {};

  // Attach cookie store to context via a closure
  const yogaWithCookies = createYoga({
    schema,
    context: async ({ request: req }) => {
      const ctx = await createContext(req);
      return { ...ctx, _cookieStore: cookieStore };
    },
    graphqlEndpoint: "/api/graphql",
    fetchAPI: { Response },
  });

  const response = await yogaWithCookies.handleRequest(request, {});

  // If childLogin was called, set the session cookie
  if (cookieStore.token && cookieStore.expires) {
    const headers = new Headers(response.headers);
    headers.append(
      "Set-Cookie",
      `${CHILD_SESSION_COOKIE}=${encodeURIComponent(cookieStore.token)}; Path=/; HttpOnly; SameSite=Lax; Expires=${cookieStore.expires.toUTCString()}`
    );
    return new Response(response.body, { status: response.status, headers });
  }

  if (cookieStore.clear) {
    const headers = new Headers(response.headers);
    headers.append(
      "Set-Cookie",
      `${CHILD_SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
    );
    return new Response(response.body, { status: response.status, headers });
  }

  return response;
}

export { handler as GET, handler as POST };
