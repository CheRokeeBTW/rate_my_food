import crypto from "crypto";
import type { Request, Response } from "express";
import { VisitorIdentityService } from "../visitor-identity/visitor-identity.service.js";

const VISITOR_COOKIE = "visitor_id";

export async function getVisitorKey(
  req: Request,
  res: Response,
  visitorIdentityService: VisitorIdentityService,
) {

  let visitorId = req.cookies?.[VISITOR_COOKIE];

  if (!visitorId) {
    visitorId = crypto.randomUUID();

    res.cookie(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 24 * 365,
      path: "/",
    });
  }

  const authenticatedUserId = req.user?.sub;

  const userId = authenticatedUserId
    ?? await visitorIdentityService.resolveUserId(visitorId);

  return {
    userId,
    visitorId,
  };
}