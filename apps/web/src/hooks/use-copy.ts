import { useCallback, useState } from "react";

type CopiedValue = string | null;

type CopyFn = (text: string) => Promise<boolean>;

export function useCopy() {
  const [copiedText, setCopiedText] = useState<CopiedValue>(null);
  const [error, setError] = useState<Error | null>(null);

  const copy: CopyFn = useCallback(async (text) => {
    if (!navigator?.clipboard) {
      const clipboardError = new Error("当前浏览器不支持剪贴板");
      setError(clipboardError);
      return false;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setError(null);
      return true;
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error("复制失败");
      setCopiedText(null);
      setError(nextError);
      return false;
    }
  }, []);

  return { copiedText, copy, error };
}
