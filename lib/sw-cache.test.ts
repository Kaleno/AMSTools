import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { LOGOUT_CACHE_HEADER, LOGOUT_CACHE_HEADER_VALUE } from "./logout-cache";

const swPath = join(dirname(fileURLToPath(import.meta.url)), "../public/sw.js");

type CacheView = {
  method: string;
  mode: string;
  sameOrigin: boolean;
  pathname: string;
  search: string;
  hasRscHeader: boolean;
  accept: string;
};

function loadWorker() {
  const self = {
    addEventListener() {},
    location: { origin: "https://ams.example" },
  };
  const context = vm.createContext({
    self,
    URL,
    URLSearchParams,
    Response,
    Headers,
  });
  vm.runInContext(readFileSync(swPath, "utf8"), context);
  return self as typeof self & {
    shouldCacheRequest: (view: CacheView) => boolean;
    isCacheableResponse: (response: Response, pathname: string) => boolean;
    CACHE_NAME: string;
  };
}

function view(partial: Partial<CacheView>): CacheView {
  return {
    method: "GET",
    mode: "cors",
    sameOrigin: true,
    pathname: "/dashboard",
    search: "",
    hasRscHeader: false,
    accept: "*/*",
    ...partial,
  };
}

describe("service worker cache", () => {
  const worker = loadWorker();

  it("bumps the cache name so the previous cache is deleted on activate", () => {
    assert.equal(worker.CACHE_NAME, "ams-tools-v3");
    const source = readFileSync(swPath, "utf8");
    assert.match(source, /keys\.filter\(\(key\) => key !== CACHE\)/);
    assert.match(source, /event\.data\.type !== "LOGOUT"/);
    assert.match(source, /caches\.delete\(key\)/);
  });

  it("caches only static assets", () => {
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/_next/static/chunks/app.js" })), true);
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/images/favicon-32x32.png" })), true);
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/manifest.webmanifest" })), true);
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/favicon.ico" })), true);
    assert.equal(
      worker.shouldCacheRequest(view({ pathname: "/offline", accept: "text/html", mode: "cors" })),
      true,
    );
  });

  it("never caches RSC payloads, HTML, media, exports, or other app data", () => {
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/invoices/abc", search: "?_rsc=1" })), false);
    assert.equal(
      worker.shouldCacheRequest(view({ pathname: "/_next/static/chunks/app.js", hasRscHeader: true })),
      false,
    );
    assert.equal(
      worker.shouldCacheRequest(view({ pathname: "/dashboard", accept: "text/html" })),
      false,
    );
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/dashboard", mode: "navigate" })), false);
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/api/invoices" })), false);
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/api/media/tenant/logo.png" })), false);
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/media/tenant/logo.png" })), false);
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/products/export" })), false);
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/reports/history/export" })), false);
    assert.equal(worker.shouldCacheRequest(view({ pathname: "/invoices/abc" })), false);
    assert.equal(
      worker.shouldCacheRequest(view({ pathname: "/_next/static/chunks/app.js", sameOrigin: false })),
      false,
    );
    assert.equal(
      worker.shouldCacheRequest(view({ pathname: "/_next/static/chunks/app.js", method: "POST" })),
      false,
    );
  });

  it("refuses to store an HTML response that is not the offline page", () => {
    const html = new Response("<html></html>", { headers: { "content-type": "text/html; charset=utf-8" } });
    const script = new Response("console.log(1)", { headers: { "content-type": "application/javascript" } });
    assert.equal(worker.isCacheableResponse(html, "/dashboard"), false);
    assert.equal(worker.isCacheableResponse(html, "/offline"), true);
    assert.equal(worker.isCacheableResponse(script, "/_next/static/chunks/app.js"), true);
    assert.equal(worker.isCacheableResponse(new Response("no", { status: 500 }), "/images/favicon.ico"), false);
  });
});

describe("logout cache header", () => {
  it("asks the browser to clear the HTTP cache", () => {
    assert.equal(LOGOUT_CACHE_HEADER, "Clear-Site-Data");
    assert.equal(LOGOUT_CACHE_HEADER_VALUE, '"cache"');
  });
});
