/**
 * POST /api/join
 *
 * Lets a team member add (or update) their own profile on the Team page.
 * The browser sends their details and a small photo; this function checks the
 * invite code, cleans the input, and commits the photo and profile to the site
 * repository. That commit makes GitHub Actions rebuild and publish the site.
 *
 * Environment variables (set them in the Vercel project settings):
 *   GITHUB_TOKEN    Fine-grained token for the site repository only,
 *                   with "Contents: Read and write". Never put it in the site.
 *   INVITE_CODE     The secret in the invite link (/join?invite=...).
 *                   Change it to stop old links working.
 *   GITHUB_REPO     Optional. Default: chasecareservices/alphagroupofdevelopers.github.io
 *   ALLOWED_ORIGIN  Optional. Default: https://alphagroupofdevelopers.com
 */
import { timingSafeEqual } from "node:crypto";

const REPO = process.env.GITHUB_REPO || "chasecareservices/alphagroupofdevelopers.github.io";
const BRANCH = "main";
const JOINED_PATH = "client/src/data/teamJoined.json";
const PHOTO_DIR = "client/public/team";
const MAX_PHOTO_BYTES = 600 * 1024;
const MAX_JOINED = 40;

const LIMITS = { name: [2, 60], role: [2, 80], bio: [20, 600], background: [0, 140], expertise: [0, 140] };

export default async function handler(req, res) {
  const allowed = (process.env.ALLOWED_ORIGIN || "https://alphagroupofdevelopers.com").split(",").map((s) => s.trim());
  const origin = req.headers.origin || "";
  if (allowed.includes(origin)) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });

  if (!process.env.GITHUB_TOKEN || !process.env.INVITE_CODE) {
    return res.status(500).json({ error: "The sign-up service is not set up yet. Tell the site admin." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  if (!body || typeof body !== "object") return res.status(400).json({ error: "Send the form as JSON." });

  if (!sameSecret(String(body.invite || ""), process.env.INVITE_CODE)) {
    return res.status(403).json({ error: "This invite link is not valid. Ask the team lead for a new one." });
  }

  const checked = validate(body);
  if (checked.error) return res.status(400).json({ error: checked.error });
  const member = checked.member;

  try {
    if (checked.photo) {
      const path = `${PHOTO_DIR}/${member.id}.${checked.photo.ext}`;
      await putFile(path, checked.photo.base64, `Add team photo for ${member.name}`);
      member.image = `/team/${member.id}.${checked.photo.ext}`;
    }
    const action = await saveMember(member);
    return res.status(200).json({ ok: true, id: member.id, action });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "Could not save your profile right now. Please try again in a minute." });
  }
}

function sameSecret(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function clean(v) {
  return String(v ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u2028-\u202E\u2060-\u206F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function httpsUrl(v, hosts) {
  const s = clean(v);
  if (!s) return "";
  try {
    const u = new URL(s);
    if (u.protocol !== "https:") return null;
    if (hosts && !hosts.some((h) => u.hostname === h || u.hostname.endsWith("." + h))) return null;
    return u.toString().slice(0, 200);
  } catch {
    return null;
  }
}

export function validate(body) {
  const m = {};
  for (const [key, [min, max]] of Object.entries(LIMITS)) {
    const v = clean(body[key]);
    if (v.length < min || v.length > max) {
      const label = { name: "Name", role: "Role", bio: "Bio", background: "Background", expertise: "Expertise" }[key];
      return { error: min > 0 ? `${label} must be ${min} to ${max} characters.` : `${label} can be at most ${max} characters.` };
    }
    if (v) m[key] = v;
  }

  const linkedin = httpsUrl(body.linkedin, ["linkedin.com"]);
  if (linkedin === null) return { error: "LinkedIn must be a https://linkedin.com/... link." };
  const github = httpsUrl(body.github, ["github.com"]);
  if (github === null) return { error: "GitHub must be a https://github.com/... link." };
  const email = clean(body.email).toLowerCase();
  if (email && (email.length > 120 || !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/.test(email))) {
    return { error: "That email address does not look right." };
  }
  if (linkedin) m.linkedin = linkedin;
  if (github) m.github = github;
  if (email) m.email = email;

  let photo = null;
  if (body.photo) {
    const match = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(body.photo));
    if (!match) return { error: "The photo must be a WebP, JPEG or PNG image." };
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length > MAX_PHOTO_BYTES) return { error: "The photo is too large. Pick a smaller one." };
    const ext = { webp: "webp", jpeg: "jpg", png: "png" }[match[1]];
    const magic = {
      webp: bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP",
      jpg: bytes[0] === 0xff && bytes[1] === 0xd8,
      png: bytes.subarray(1, 4).toString("ascii") === "PNG",
    }[ext];
    if (!magic) return { error: "The photo file is not a real image." };
    photo = { ext, base64: bytes.toString("base64") };
  }

  const slug = m.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "member";
  m.id = `tm-j-${slug}-${Date.now().toString(36)}`;
  // Keep the same key order as the rest of the team data.
  const ordered = {};
  for (const k of ["id", "name", "role", "image", "background", "expertise", "bio", "linkedin", "github", "email"]) {
    if (m[k] !== undefined) ordered[k] = m[k];
  }
  return { member: ordered, photo };
}

async function gh(path, init = {}) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "alpha-join-api",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  return r;
}

async function getFile(path) {
  const r = await gh(`contents/${path}?ref=${BRANCH}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`GET ${path}: ${r.status} ${await r.text()}`);
  const j = await r.json();
  return { sha: j.sha, text: Buffer.from(j.content, "base64").toString("utf8") };
}

async function putFile(path, base64, message, sha) {
  const r = await gh(`contents/${path}`, {
    method: "PUT",
    body: JSON.stringify({ message, content: base64, branch: BRANCH, ...(sha ? { sha } : {}) }),
  });
  if (!r.ok) {
    const e = new Error(`PUT ${path}: ${r.status} ${await r.text()}`);
    e.status = r.status;
    throw e;
  }
}

/** Adds the member to teamJoined.json, or replaces their earlier entry (same name). Retries if two people save at once. */
async function saveMember(member) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const file = await getFile(JOINED_PATH);
    let list = [];
    try { list = file ? JSON.parse(file.text) : []; } catch { list = []; }
    if (!Array.isArray(list)) list = [];
    const i = list.findIndex((x) => String(x?.name || "").toLowerCase() === member.name.toLowerCase());
    const action = i >= 0 ? "updated" : "added";
    if (i >= 0) {
      if (!member.image && list[i].image) member.image = list[i].image;
      list[i] = { ...member, id: list[i].id };
    } else {
      if (list.length >= MAX_JOINED) throw new Error("Too many pending sign-ups; the admin needs to publish first.");
      list.push(member);
    }
    const text = JSON.stringify(list, null, 2) + "\n";
    try {
      await putFile(JOINED_PATH, Buffer.from(text).toString("base64"), `${action === "added" ? "Add" : "Update"} ${member.name} on the Team page`, file?.sha);
      return action;
    } catch (e) {
      if (e.status === 409 || e.status === 422) continue; // someone else saved first; read again
      throw e;
    }
  }
  throw new Error("Could not save after several tries.");
}
