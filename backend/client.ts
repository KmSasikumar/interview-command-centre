import inject from "light-my-request";
import type { Express } from "express";
import assert from "node:assert/strict";
export default function request(app: Express) {
  function method(method: string) {
    return (url: string) => {
      let payload: string | undefined,
        contentType = "";
      async function run() {
        const res = await inject(app, {
          method,
          url,
          payload,
          headers: contentType ? { "content-type": contentType } : {},
        });
        return {
          status: res.statusCode,
          body: res.payload ? res.json() : undefined,
        };
      }
      return {
        type(t: string) {
          contentType = "application/" + t;
          return this;
        },
        send(body: unknown) {
          payload = typeof body === "string" ? body : JSON.stringify(body);
          contentType ||=
            typeof body === "string" ? "text/plain" : "application/json";
          return this;
        },
        run,
        async expect(status: number, body?: unknown) {
          const r = await run();
          assert.equal(r.status, status);
          if (body) assert.deepEqual(r.body, body);
          return r;
        },
      };
    };
  }
  return {
    get: method("GET"),
    post: method("POST"),
    patch: method("PATCH"),
    delete: method("DELETE"),
  };
}
