import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { loginSchema, signupSchema } from "../schemas";
import { createAdminClient } from "@/lib/appwrite";
import { sessionMiddleware } from "@/lib/session-middleware";
import { AUTH_COOKIE } from "../constants";
import { deleteCookie, setCookie } from "hono/cookie";
import { ID } from "node-appwrite";

const app = new Hono()
  .get("/current", sessionMiddleware, (c) => c.json({ data: c.get("user") }))
  .post("/login", zValidator("json", loginSchema), async (c) => {
    const { email, password } = c.req.valid("json");
    const { account } = await createAdminClient();
    const session = await account.createEmailPasswordSession(email, password);
    setCookie(c, AUTH_COOKIE, session.secret, { path: "/", httpOnly: true, secure: false, sameSite: "Strict", maxAge: 60 * 60 * 24 * 30 });
    return c.json({ data: session });
  })
  .post("/register", zValidator("json", signupSchema), async (c) => {
    const { name, email, password } = c.req.valid("json");
    const { account } = await createAdminClient();
    await account.create(ID.unique(), email, password, name);
    const session = await account.createEmailPasswordSession(email, password);
    setCookie(c, AUTH_COOKIE, session.secret, { path: "/", httpOnly: true, secure: false, sameSite: "Strict", maxAge: 60 * 60 * 24 * 30 });
    return c.json({ data: session });
  })
  .post("/logout", sessionMiddleware, async (c) => {
    const account = c.get("account");
    deleteCookie(c, AUTH_COOKIE);
    await account.deleteSession("current");
    return c.json({ data: { success: true } });
  })
  .post("/guest", async (c) => {
    const { account } = await createAdminClient();
    const guestId = ID.unique();
    const guestEmail = `guest_${guestId}@guest.local`;
    // Generate a strong password: at least 8 chars with uppercase, lowercase, number, special char
    const guestPassword = `Guest${Date.now()}${Math.random().toString(36).substring(2, 8)}!`;
    try {
      await account.create(guestId, guestEmail, guestPassword, "Guest User");
      const session = await account.createEmailPasswordSession(guestEmail, guestPassword);
      setCookie(c, AUTH_COOKIE, session.secret, { path: "/", httpOnly: true, secure: false, sameSite: "Strict", maxAge: 60 * 60 * 24 * 30 });
      return c.json({ data: session });
    } catch (error) {
      console.error("Guest login error:", error);
      return c.json({ error: "Failed to create guest session" }, 400);
    }
  });

export default app;
