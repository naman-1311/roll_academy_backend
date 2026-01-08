import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  // Handle preflight request
  if (req.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "http://localhost:3000",
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
        "Access-Control-Allow-Headers":
          "Content-Type, Authorization",
      },
    });
  }

  const res = NextResponse.next();

  res.headers.set(
    "Access-Control-Allow-Origin",
    "http://localhost:3000"
  );
  res.headers.set(
    "Access-Control-Allow-Credentials",
    "true"
  );

  return res;
}

export const config = {
  matcher: "/api/:path*",
};
