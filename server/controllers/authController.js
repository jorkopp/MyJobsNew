// Creates accounts and signs people in and out.
const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");
const { createUser, findLogin } = require("../services/userService");
const { signToken, setAuthCookie, clearAuthCookie } = require("../middleware/auth");
const { verifyGoogleIdToken } = require("../config/firebaseAdmin");

function toUserResponse(user) {
  return {
    id: user.id,
    email: user.email,
    profile: user.profile,
  };
}

async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await createUser({ email, passwordHash });
    if (!user) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }
    const token = signToken(user.id);
    setAuthCookie(res, token);
    return res.status(201).json({
      user: toUserResponse(user),
    });
  } catch (e) {
    next(e);
  }
}

async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, password } = req.body;
    const user = await findLogin(email);
    if (user && !user.passwordHash) {
      return res
        .status(400)
        .json({ error: "This account uses Google sign-in. Continue with Google." });
    }
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const token = signToken(user.id);
    setAuthCookie(res, token);
    return res.json({
      user: toUserResponse(user),
    });
  } catch (e) {
    next(e);
  }
}

async function googleLogin(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { idToken } = req.body;
    const payload = await verifyGoogleIdToken(idToken);
    if (!payload?.email || !payload.email_verified) {
      return res.status(401).json({ error: "Google account email is not verified" });
    }

    const created = await createUser({ email: payload.email, authProvider: "google" });
    const isNew = !!created;
    const user = created || (await findLogin(payload.email));

    if (user.passwordHash) {
      return res.status(409).json({
        error: "An account with this email already exists. Sign in with email/password.",
      });
    }

    const token = signToken(user.id);
    setAuthCookie(res, token);
    return res.json({ user: toUserResponse(user), isNew });
  } catch (e) {
    if (e.code === "auth/id-token-expired" || e.code === "auth/invalid-id-token") {
      return res.status(401).json({ error: "Google sign-in token is invalid or expired" });
    }
    next(e);
  }
}

async function logout(req, res) {
  clearAuthCookie(res);
  res.json({ ok: true });
}

function me(req, res) {
  res.json({ user: toUserResponse(req.user) });
}

module.exports = { register, login, googleLogin, logout, me };
