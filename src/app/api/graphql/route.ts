import { createYoga, type Plugin } from "graphql-yoga";
import { env } from "@/env";
import type { CookieStore } from "@/lib/graphql/builder";
import { schema } from "@/lib/graphql/schema";
import { createContext } from "@/lib/graphql/context";
import { CHILD_SESSION_COOKIE } from "@/lib/auth/child";
import { readBody } from "@/lib/read-body";

// Far above what the app sends. They stop one request from asking for thousands of things.
const MAX_BYTES = 100_000;
const MAX_TOKENS = 600;

const limitTokens: Plugin = {
  onParse({ parseFn, setParseFn }) {
    setParseFn((source, options) => parseFn(source, { ...options, maxTokens: MAX_TOKENS }));
  },
};

const yoga = createYoga<{ cookieStore: CookieStore }>({
  schema,
  context: async ({ request, cookieStore }) => ({ ...(await createContext(request)), _cookieStore: cookieStore }),
  graphqlEndpoint: "/api/graphql",
  fetchAPI: { Response },
  plugins: [limitTokens],
  // Yoga lets every website in by default.
  cors: false,
  graphiql: false,
});

const refuse = (status: number, message: string) => Response.json({ errors: [{ message }] }, { status });

export async function POST(request: Request): Promise<Response> {
  // Cookies also come along from other sites on the same domain, like another.example.com, so check where it was sent from.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(env.BETTER_AUTH_URL).origin) return refuse(403, "Open Mylo on its own address");
  const body = await readBody(request, MAX_BYTES);
  if (!body) return refuse(413, "That is too much at once");

  // childLogin and childLogout leave their cookie change here.
  const cookieStore: CookieStore = {};
  const response = await yoga.handleRequest(
    new Request(request.url, { method: "POST", headers: request.headers, body: new Uint8Array(body) }),
    { cookieStore }
  );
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
