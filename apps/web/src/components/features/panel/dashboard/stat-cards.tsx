import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  icon: string;
  value: number;
  currentMonth: number;
  changePercent: number;
}

function StatCard({
  title,
  icon,
  value,
  currentMonth,
  changePercent,
}: StatCardProps) {
  const isPositive = changePercent >= 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 font-medium text-muted-foreground text-sm">
          <span className={cn(icon, "size-4")} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="font-semibold text-3xl tabular-nums">
          {value.toLocaleString()}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-sm">
          <span
            className={cn(
              "font-medium",
              isPositive ? "text-green-600" : "text-red-600"
            )}
          >
            {isPositive ? "+" : ""}
            {changePercent}%({currentMonth})
          </span>
          <span className="text-muted-foreground">vs Last Month</span>
        </div>
      </CardContent>
    </Card>
  );
}

interface StatCardsProps {
  data: {
    users: {
      total: number;
      currentMonth: number;
      previousMonth: number;
      changePercent: number;
    };
  };
}

function CountCard({
  title,
  icon,
  value,
}: {
  title: string;
  icon: string;
  value: number;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 font-medium text-muted-foreground text-sm">
          <span className={cn(icon, "size-4")} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="font-semibold text-3xl tabular-nums">
          {value.toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
}

export function StatCards({ data }: StatCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard
        changePercent={data.users.changePercent}
        currentMonth={data.users.currentMonth}
        icon="i-hugeicons-user-group"
        title="Total Users"
        value={data.users.total}
      />
      <CountCard
        icon="i-hugeicons-user-add-01"
        title="New This Month"
        value={data.users.currentMonth}
      />
      <CountCard
        icon="i-hugeicons-calendar-03"
        title="New Last Month"
        value={data.users.previousMonth}
      />
    </div>
  );
}
