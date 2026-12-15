// Creates sign-in cookies and checks them on each request.
const jwt = require("jsonwebtoken");
const { findUser } = require("../services/userService");

const COOKIE_NAME = "mj_token";

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return jwt.sign({ sub: String(userId) }, secret, { expiresIn: "7d" });
}

function verifyToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return jwt.verify(token, secret);
}

async function requireAuth(req, res, next) {
  let userId;
  try {
    const token = req.cookies[COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }
    userId = verifyToken(token).sub;
  } catch (e) {
    return res.status(401).json({ error: "Invalid or expired session" });
  }

  try {
    // sign ins from before the move to Postgres have a different kind of id
    const user = /^[0-9a-f-]{36}$/.test(userId) ? await findUser(userId) : null;
    if (!user) {
      return res.status(401).json({ error: "Invalid session" });
    }
    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}

function setAuthCookie(res, token) {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

module.exports = {
  requireAuth,
  signToken,
  setAuthCookie,
  clearAuthCookie,
};
