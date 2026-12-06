import {
  ADMIN_COOKIE_NAME,
  LEGACY_ADMIN_COOKIE_NAME,
} from "@/lib/session";
import { ok } from "@/lib/response";

export async function POST() {
  const res = ok({ message: "Logged out successfully." }, 200);

  for (const name of [ADMIN_COOKIE_NAME, LEGACY_ADMIN_COOKIE_NAME]) {
    res.cookies.set({
      name,
      value: "",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }

  return res;
}
