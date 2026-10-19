import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/{-$locale}/(auth)/login")({
  component: RouteComponent,
});

function RouteComponent() {
  const { locale } = Route.useParams();
  // Redirect to the proper signin page (same language)
  return <Navigate params={{ locale }} to="/{-$locale}/signin" />;
}
