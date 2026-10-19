import { type Dictionary, t } from "intlayer";

/**
 * Messages of the account form rules (same keys as
 * `zhValidationMessages` in @papergenerals/common).
 */
const validationContent = {
  key: "validation",
  content: {
    emailInvalid: t({
      zh: "请输入有效的邮箱地址",
      en: "Please enter a valid email address",
    }),
    passwordMin: t({
      zh: "密码至少需要 8 位",
      en: "Use at least 8 characters",
    }),
    passwordLower: t({
      zh: "密码需包含至少一个小写字母",
      en: "Add at least one lowercase letter",
    }),
    passwordUpper: t({
      zh: "密码需包含至少一个大写字母",
      en: "Add at least one capital letter",
    }),
    passwordDigit: t({
      zh: "密码需包含至少一个数字",
      en: "Add at least one number",
    }),
    passwordRequired: t({ zh: "请输入密码", en: "Please enter your password" }),
    passwordConfirmRequired: t({
      zh: "请再次输入密码",
      en: "Please type the password again",
    }),
    passwordMismatch: t({
      zh: "两次输入的密码不一致",
      en: "The two passwords don’t match",
    }),
    nameRequired: t({ zh: "请填写昵称", en: "Please pick a nickname" }),
    nameTooLong: t({
      zh: "昵称最多 20 个字",
      en: "Nicknames can be at most 20 characters",
    }),
  },
} satisfies Dictionary;

export default validationContent;
