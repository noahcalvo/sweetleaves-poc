import { NextResponse } from "next/server";
import {
  AGE_GATE_COOKIE_NAME,
  createAgeGateToken,
  getAgeGateMaxAgeSeconds,
} from "../../../../lib/age-gate";

export async function POST() {
  const token = await createAgeGateToken();
  const response = NextResponse.json({ ok: true });

  response.cookies.set({
    name: AGE_GATE_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: getAgeGateMaxAgeSeconds(),
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });

  response.cookies.set({
    name: AGE_GATE_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
