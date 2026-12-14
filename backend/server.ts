import { DatabaseSync } from "node:sqlite";
import express from "express";
import { resolve } from "node:path";
import { createApp } from "./app.ts";
const app = createApp(
  new DatabaseSync(process.env.ICC_DB || "icc.db"),
  process.env.SEED_DEMO === "1",
);
const dist = resolve("../frontend/dist");
app.use(express.static(dist));
app.get("/{*path}", (_, res) => res.sendFile(resolve(dist, "index.html")));
app.listen(
  Number(process.env.PORT || 3001),
  process.env.RENDER ? "0.0.0.0" : "127.0.0.1",
);
