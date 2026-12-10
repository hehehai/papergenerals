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
      ja: "有効なメールアドレスを入力してください",
    }),
    passwordMin: t({
      zh: "密码至少需要 8 位",
      en: "Use at least 8 characters",
      ja: "パスワードは 8 文字以上で入力してください",
    }),
    passwordLower: t({
      zh: "密码需包含至少一个小写字母",
      en: "Add at least one lowercase letter",
      ja: "小文字の英字を 1 文字以上含めてください",
    }),
    passwordUpper: t({
      zh: "密码需包含至少一个大写字母",
      en: "Add at least one capital letter",
      ja: "大文字の英字を 1 文字以上含めてください",
    }),
    passwordDigit: t({
      zh: "密码需包含至少一个数字",
      en: "Add at least one number",
      ja: "数字を 1 文字以上含めてください",
    }),
    passwordRequired: t({
      zh: "请输入密码",
      en: "Please enter your password",
      ja: "パスワードを入力してください",
    }),
    passwordConfirmRequired: t({
      zh: "请再次输入密码",
      en: "Please type the password again",
      ja: "確認のためパスワードを再入力してください",
    }),
    passwordMismatch: t({
      zh: "两次输入的密码不一致",
      en: "The two passwords don’t match",
      ja: "入力されたパスワードが一致しません",
    }),
    nameRequired: t({
      zh: "请填写昵称",
      en: "Please pick a nickname",
      ja: "ニックネームを入力してください",
    }),
    nameTooLong: t({
      zh: "昵称最多 20 个字",
      en: "Nicknames can be at most 20 characters",
      ja: "ニックネームは 20 文字以内で入力してください",
    }),
  },
} satisfies Dictionary;

export default validationContent;
