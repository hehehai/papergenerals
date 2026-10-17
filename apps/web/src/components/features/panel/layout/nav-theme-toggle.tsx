import { useTheme } from "@/components/shared/theme-provider";
import { Button } from "@/components/ui/button";

const themeLabelMap: Record<string, string> = {
  light: "浅色",
  dark: "深色",
  system: "跟随系统",
};

const themeIconMap: Record<string, string> = {
  light: "i-hugeicons-sun-01",
  dark: "i-hugeicons-moon-01",
  system: "i-hugeicons-computer-phone-sync",
};

export const NavThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const handleChange = () => {
    const nextTheme =
      theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(nextTheme);
  };

  const label = `切换主题（当前：${themeLabelMap[theme || "system"]}）`;

  return (
    <Button
      aria-label={label}
      className="bg-accent/60 text-base"
      onClick={handleChange}
      size="icon"
      title={label}
      variant="ghost"
    >
      <span className={themeIconMap[theme || "system"]} />
    </Button>
  );
};
