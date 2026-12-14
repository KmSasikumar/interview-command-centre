import express from "express";
import type { DatabaseSync } from "node:sqlite";
import { store } from "./store.ts";
import { fields, enums, validDate, validLink } from "./parser.ts";
const errors = {
  INVALID_JSON: [400, "Request body is not valid JSON."],
  INVALID_INPUT: [400, "Request input is invalid."],
  ITEM_NOT_FOUND: [404, "Item not found."],
  ROUTE_NOT_FOUND: [404, "API route not found."],
  PAYLOAD_TOO_LARGE: [413, "Request body exceeds 256 KiB."],
  UNSUPPORTED_MEDIA_TYPE: [415, "Use application/json."],
  INTERNAL_ERROR: [500, "An unexpected error occurred."],
} as const;
function valid(k: string, v: unknown) {
  if (v === null) return k !== "rawText";
  if (
    typeof v !== "string" ||
    !v.trim() ||
    v.includes("\0") ||
    !v.isWellFormed()
  )
    return false;
  if (Object.hasOwn(enums, k))
    return enums[k as keyof typeof enums].includes(v);
  if (k === "link") return validLink(v);
  if (k === "eventAt" || k === "deadlineAt") return validDate(v);
  return (
    [...v].length <= (k === "rawText" ? 20000 : k === "prepNote" ? 2000 : 200)
  );
}
export function createApp(
  db: DatabaseSync,
  seed = false,
  clock = () => new Date().toISOString(),
) {
  const app = express(),
    data = store(db, seed, clock);
  const read = express.raw({ type: () => true, limit: "256kb" });
  app.use("/api", (req, res) => {
    res.set("Cache-Control", "no-store");
    function fail(code: keyof typeof errors, field: string | null = null) {
      const [status, message] = errors[code];
      res.status(status).json({ error: { code, message, field } });
    }
    const method = req.method;
    const path = req.path.replace(/\/$/, "");
    const idMatch = /^\/items\/([^/]+)$/.exec(path);
    const route = method + " " + (idMatch ? "/items/:id" : path);
    if (
      ![
        "GET /items",
        "POST /items",
        "GET /items/:id",
        "DELETE /items/:id",
        "PATCH /items/:id",
        "GET /reminders",
        "GET /export",
        "DELETE /data",
        "GET /config",
      ].includes(route)
    )
      return fail("ROUTE_NOT_FOUND");
    read(req, res, (err?: any) => {
      try {
        if (err)
          return fail(
            err.status === 413 ? "PAYLOAD_TOO_LARGE" : "INVALID_INPUT",
          );
        const post = method === "POST",
          patch = method === "PATCH";
        const invalid: string[] = [];
        const q = new URLSearchParams(req.url.split(/\?(.*)/)[1]);
        const options = { ...enums, view: ["all", "missing"] };
        for (const [k, v] of q)
          if (
            route !== "GET /items" ||
            q.getAll(k).length > 1 ||
            !Object.hasOwn(options, k) ||
            !options[k as keyof typeof options].includes(v)
          )
            invalid.push(k);
        let body: Record<string, string | null> = {};
        if (post || patch) {
          if (!req.is("application/json"))
            return fail("UNSUPPORTED_MEDIA_TYPE");
          try {
            body = JSON.parse(req.body?.toString() ?? "");
          } catch {
            return fail("INVALID_JSON");
          }
          if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body) ||
            (patch && !Object.keys(body).length)
          )
            return fail("INVALID_INPUT");
          const allowed = post
            ? ["rawText", "channel"]
            : [...fields, "prepNote"];
          if (post && !Object.hasOwn(body, "rawText")) invalid.push("rawText");
          for (const k of Object.keys(body)) {
            const value = body[k];
            if (
              typeof value === "string" &&
              ["company", "role", "link", "prepNote"].includes(k)
            )
              body[k] = value.trim();
            if (!allowed.includes(k) || !valid(k, body[k])) invalid.push(k);
          }
        } else if (req.body?.length) return fail("INVALID_INPUT");
        const id = Number(idMatch?.[1]);
        if (
          idMatch &&
          (!/^[1-9]\d*$/.test(idMatch[1]) || !Number.isSafeInteger(id))
        )
          invalid.push("id");
        if (invalid.length) return fail("INVALID_INPUT", invalid.sort()[0]);
        if (idMatch && !data.find(id)) return fail("ITEM_NOT_FOUND");
        switch (route) {
          case "GET /config":
            return res.json({ demo: seed || !!process.env.RENDER });
          case "GET /items":
            return res.json({ items: data.list(Object.fromEntries(q)) });
          case "GET /items/:id":
            return res.json({ item: data.detail(id) });
          case "GET /reminders":
            return res.json({ reminders: data.reminders() });
          case "GET /export":
            return res.json(data.exportData());
          case "POST /items": {
            const item = data.create(body.rawText!, body.channel);
            return res
              .status(201)
              .location("/api/items/" + item.id)
              .json({ item });
          }
          case "PATCH /items/:id":
            return res.json({ item: data.patch(id, body) });
          case "DELETE /items/:id":
            data.remove(id);
            break;
          case "DELETE /data":
            data.clear();
            break;
        }
        res.status(204).end();
      } catch {
        fail("INTERNAL_ERROR");
      }
    });
  });
  return app;
}
