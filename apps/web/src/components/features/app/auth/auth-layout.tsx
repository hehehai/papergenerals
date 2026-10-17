import { Link } from "@tanstack/react-router";

export const AuthLayout = ({ children }: React.PropsWithChildren) => (
  <div className="min-h-screen w-full">
    <main className="flex min-h-screen w-full flex-col p-4">
      <header className="flex shrink-0 items-center justify-between">
        <Link
          className="dd-focus inline-flex items-center gap-1.5 px-2 py-1 font-cute text-pencil text-xl transition-colors hover:text-ink"
          to="/"
        >
          <span aria-hidden="true">←</span> 返回
        </Link>
      </header>
      <div className="mb-10 flex grow items-center justify-center">
        {children}
      </div>
    </main>
  </div>
);
