import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const en = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "i18n", "en.json"), "utf8"));
const ar = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "i18n", "ar.json"), "utf8"));
const dict = { en, ar };

export function resolveLang(req, _res, next) {
  const xl = req.headers["x-lang"];
  const ql = req.query?.lang;
  const al = req.headers["accept-language"];
  const pick = String(xl || ql || al || "en").toLowerCase();
  req.lang = pick.startsWith("ar") ? "ar" : "en";
  req.t = (k) => dict[req.lang]?.[k] || dict.en?.[k] || k;
  next();
}
