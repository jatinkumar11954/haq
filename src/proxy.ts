import { NextResponse, type NextRequest } from "next/server";
import { contentPolicy } from "@/lib/server/content-policy";

const HEADER = "Content-Security-Policy";

/** Gives every page view its own one-time script code. Next.js reads it from the request header. */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = contentPolicy(nonce, process.env.NODE_ENV === "development");
  const headers = new Headers(request.headers);
  headers.set(HEADER, policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set(HEADER, policy);
  return response;
}

export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"] };
