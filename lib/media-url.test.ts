import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { logoMediaUrl, mediaUrl } from "./media-url";

describe("mediaUrl", () => {
  it("encodes path segments and adds a cache-bust version", () => {
    assert.equal(mediaUrl("logos/tenant/a b.jpg", { version: 3 }), "/api/media/logos/tenant/a%20b.jpg?v=3");
    assert.equal(
      logoMediaUrl("logos/cmwsyr030000014kg6d1lbuw3.jpg", new Date(1_700_000_000_000)),
      "/api/media/logos/cmwsyr030000014kg6d1lbuw3.jpg?v=1700000000000",
    );
    assert.equal(logoMediaUrl("logos/tenant.png"), "/api/media/logos/tenant.png");
  });
});
