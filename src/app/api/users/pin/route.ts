import { auth } from "@/lib/auth";
import { getAccountFromIdHeader } from "@/lib/auth/utils";
import { db } from "@/lib/db";
import { parentAccount } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z, ZodError } from "zod";

const postSchema = z.object({
  updatedPin: z.string(),
  accountId: z.string(),
});

type SchemaProps = z.infer<typeof postSchema>;

export async function POST(request: NextRequest) {
  const data = (await request.json()) as SchemaProps;
  try {
    const body = postSchema.parse(data);

    const user = await db
      .select()
      .from(parentAccount)
      .where(eq(parentAccount.id, body.accountId));
    if (!user || !user[0])
      return new NextResponse(
        JSON.stringify({
          ok: false,
          message: "Unauthorized access.",
        }),
        {
          status: 404,
        }
      );

    await db
      .update(parentAccount)
      .set({
        pin: body.updatedPin,
      })
      .where(eq(parentAccount.id, body.accountId));

    return new NextResponse(
      JSON.stringify({
        ok: true,
        message: "Pin set.",
      }),
      {
        status: 200,
      }
    );
  } catch (error) {
    const e = error as ZodError;
    return new NextResponse(
      JSON.stringify({
        ok: false,
        message: e.message,
      }),
      {
        status: 400,
      }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = await request.headers.get("Authorization");

    if (!authHeader)
      return new NextResponse(
        JSON.stringify({
          ok: false,
          data: "Unauthorized",
        }),
        {
          status: 401,
        }
      );

    const data = await getAccountFromIdHeader(authHeader, true);

    if (!data || !data.session || !data.user)
      return new NextResponse(
        JSON.stringify({
          ok: false,
          data: "Unauthorized request.",
        }),
        {
          status: 401,
        }
      );

    const databaseParentAccount = await db.query.parentAccount.findFirst({
      where: eq(parentAccount.id, data.user.id),
    });

    if (!databaseParentAccount)
      return new NextResponse(
        JSON.stringify({
          ok: false,
          data: "Unauthorized request.",
        }),
        {
          status: 401,
        }
      );

    return new NextResponse(
      JSON.stringify({
        ok: true,
        data: databaseParentAccount.pin,
      }),
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error in GET /api/users/pin:", error);
    return new NextResponse(
      JSON.stringify({
        ok: false,
        data: "An error occurred",
        error: error instanceof Error ? error.message : String(error),
      }),
      {
        status: 500,
      }
    );
  }
}
