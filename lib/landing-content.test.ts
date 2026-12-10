import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LANDING_CATEGORY_LABELS,
  LANDING_DEFAULT_HERO_HEADLINE,
  LANDING_DEFAULT_TAGLINE,
  LANDING_DEFAULTS,
  parseLandingCategoryBlurbs,
  parseLandingHighlights,
  resolveLandingCopy,
  serializeLandingCategoryBlurbs,
  waMeLink,
} from "./landing-content";

describe("landing content", () => {
  it("falls back to PDF defaults and parses blurbs", () => {
    const copy = resolveLandingCopy({});
    assert.equal(copy.heroHeadline, LANDING_DEFAULT_HERO_HEADLINE);
    assert.equal(copy.tagline, LANDING_DEFAULT_TAGLINE);
    assert.notEqual(copy.heroHeadline, copy.tagline);
    assert.equal(copy.heroText, LANDING_DEFAULTS.heroText);
    assert.match(LANDING_DEFAULTS.aboutText, /PT\. Abadi Multi Supply Teknindo/);
    assert.equal(LANDING_DEFAULTS.aboutText.includes("CV."), false);
    assert.deepEqual(copy.highlights, [...LANDING_DEFAULTS.highlights]);
    assert.equal(copy.categoryBlurbs.packaging, LANDING_DEFAULTS.categoryBlurbs.packaging);
    assert.equal(LANDING_CATEGORY_LABELS.accesories, "Accessories");
    assert.equal(waMeLink("0821 2999 9231"), "https://wa.me/6282129999231");
    assert.equal(
      serializeLandingCategoryBlurbs({ packaging: "  Baru  " }),
      JSON.stringify({ ...LANDING_DEFAULTS.categoryBlurbs, packaging: "Baru" }),
    );
    assert.equal(parseLandingHighlights("A\n\nB").join("|"), "A|B");
    assert.equal(parseLandingCategoryBlurbs("{not-json").electrical, LANDING_DEFAULTS.categoryBlurbs.electrical);
  });

  it("keeps custom hero headline separate from tagline", () => {
    const copy = resolveLandingCopy({
      landingHeroHeadline: "CUSTOM HEADLINE",
      tagline: "CUSTOM TAGLINE",
    });
    assert.equal(copy.heroHeadline, "CUSTOM HEADLINE");
    assert.equal(copy.tagline, "CUSTOM TAGLINE");
  });
});
