import { NextRequest, NextResponse } from "next/server";

const BASE_URL = "https://api.pharosnetwork.xyz";
const REFERER = "https://testnet.pharosnetwork.xyz";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const apiPath = "/" + path.join("/");
  const searchParams = request.nextUrl.searchParams.toString();
  const url = `${BASE_URL}${apiPath}${searchParams ? "?" + searchParams : ""}`;

  const headers: Record<string, string> = {
    Referer: REFERER,
    "Content-Type": "application/json",
  };

  const auth = request.headers.get("authorization");
  if (auth) {
    headers["Authorization"] = auth;
  }

  try {
    const res = await fetch(url, { headers, cache: "no-store" });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { code: -1, msg: "Failed to fetch from Pharos API" },
      { status: 502 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const apiPath = "/" + path.join("/");
  const searchParams = request.nextUrl.searchParams.toString();
  const url = `${BASE_URL}${apiPath}${searchParams ? "?" + searchParams : ""}`;

  const body = await request.text();

  const headers: Record<string, string> = {
    Referer: REFERER,
    "Content-Type": "application/json",
  };

  const auth = request.headers.get("authorization");
  if (auth) {
    headers["Authorization"] = auth;
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers,
      body,
      cache: "no-store",
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { code: -1, msg: "Failed to fetch from Pharos API" },
      { status: 502 }
    );
  }
}
