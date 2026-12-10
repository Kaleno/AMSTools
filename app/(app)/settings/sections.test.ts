import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isSettingsSection,
  parseSettingsTab,
  settingsSaveLabel,
  settingsSavedToast,
} from "./sections";

describe("settings sections", () => {
  it("defaults unknown tabs to profil and recognizes writable sections", () => {
    assert.equal(parseSettingsTab(undefined), "profil");
    assert.equal(parseSettingsTab("CETAKAN"), "cetakan");
    assert.equal(parseSettingsTab("nope"), "profil");
    assert.equal(isSettingsSection("operasional"), true);
    assert.equal(isSettingsSection("website"), true);
    assert.equal(isSettingsSection("aplikasi"), false);
    assert.equal(settingsSaveLabel("akun"), "Simpan password");
    assert.equal(settingsSaveLabel("website"), "Simpan website");
    assert.equal(settingsSavedToast("profil"), "Profil tersimpan.");
    assert.equal(settingsSavedToast("website"), "Teks website tersimpan.");
    assert.equal(parseSettingsTab("website"), "website");
  });
});

