import { expect, it } from "vite-plus/test";
import zh from "@/assets/fonts/chars.json";
import ja from "@/assets/fonts/ja-chars.json";
import errors from "../errors.content";

it("keeps room query errors and their retry action in the home fonts", () => {
  const { http, loadFailed, retry } = errors.content;
  for (const message of [http.INTERNAL_SERVER_ERROR, loadFailed, retry]) {
    for (const char of message.translation.ja) {
      expect(ja.core).toContain(char);
      expect(ja.site).not.toContain(char);
    }
    for (const char of message.translation.zh) {
      expect(zh.glyphs + zh.core).toContain(char);
      expect(zh.site).not.toContain(char);
    }
  }
});
