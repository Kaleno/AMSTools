import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ownPasswordChangeMessage,
  settingsOwnPasswordMessage,
  unrestrictedPasswordChangeMessage,
} from "./own-password";

const ok = {
  currentPassword: "OldPass1!",
  newPassword: "NewPass1!",
  confirmPassword: "NewPass1!",
  currentMatches: true,
};

describe("forced password change", () => {
  it("allows a new password without the current one only while the change is required", () => {
    assert.equal(unrestrictedPasswordChangeMessage(true), null);
  });

  it("rejects the no-current-password action for a normal session", () => {
    assert.equal(
      unrestrictedPasswordChangeMessage(false),
      "Password saat ini wajib diisi. Gunakan menu akun untuk mengganti password.",
    );
  });
});

describe("own password change", () => {
  it("accepts a matching current password and a policy-compliant new password", () => {
    assert.equal(ownPasswordChangeMessage(ok), null);
  });

  it("requires the current password before checking the new one", () => {
    assert.equal(
      ownPasswordChangeMessage({ ...ok, currentPassword: "", currentMatches: false }),
      "Password saat ini wajib diisi.",
    );
    assert.equal(
      ownPasswordChangeMessage({ ...ok, currentMatches: false, newPassword: "weak" }),
      "Password saat ini salah.",
    );
  });

  it("requires the new password twice and enforces the policy", () => {
    assert.equal(
      ownPasswordChangeMessage({ ...ok, newPassword: "", confirmPassword: "" }),
      "Password baru dan konfirmasi wajib diisi.",
    );
    assert.equal(
      ownPasswordChangeMessage({ ...ok, confirmPassword: "NewPass2!" }),
      "Konfirmasi password tidak sama.",
    );
    assert.match(
      ownPasswordChangeMessage({ ...ok, newPassword: "password", confirmPassword: "password" }) ?? "",
      /huruf besar/,
    );
  });
});

describe("owner settings password", () => {
  it("leaves company settings alone when every password field is empty", () => {
    assert.equal(
      settingsOwnPasswordMessage({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
        currentMatches: false,
      }),
      null,
    );
  });

  it("requires the current password once a new password is entered", () => {
    assert.equal(
      settingsOwnPasswordMessage({ ...ok, currentPassword: "", currentMatches: false }),
      "Password saat ini wajib diisi.",
    );
    assert.equal(
      settingsOwnPasswordMessage({ ...ok, currentMatches: false }),
      "Password saat ini salah.",
    );
    assert.equal(settingsOwnPasswordMessage(ok), null);
  });
});
