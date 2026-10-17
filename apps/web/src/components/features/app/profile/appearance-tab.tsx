import { DoodleSegmented } from "@/components/doodle";
import { PanelHeading } from "@/components/features/app/account/settings-panel";
import { useTheme } from "@/components/shared/theme-provider";
import { cn } from "@/lib/utils";

const themes = [
  { value: "light", icon: "i-hugeicons-sun-01", label: "浅色" },
  { value: "dark", icon: "i-hugeicons-moon-01", label: "深色" },
  {
    value: "system",
    icon: "i-hugeicons-computer-phone-sync",
    label: "跟随系统",
  },
] as const;

type ThemeValue = (typeof themes)[number]["value"];

export function AppearanceTab() {
  const { theme, setTheme } = useTheme();

  return (
    <section>
      <PanelHeading description="选择你喜欢的界面主题。棋盘和笔记本页面始终是纸张的浅色。">
        主题
      </PanelHeading>
      <DoodleSegmented<ThemeValue>
        aria-label="主题"
        onValueChange={setTheme}
        options={themes.map(({ value, icon, label }) => ({
          value,
          label: (
            <>
              <span className={cn(icon, "size-4")} />
              {label}
            </>
          ),
        }))}
        tone="yellow"
        value={(theme as ThemeValue | undefined) ?? "system"}
      />
    </section>
  );
}
