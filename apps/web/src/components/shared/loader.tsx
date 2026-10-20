import { PageLoader } from "@/components/doodle/page-loader";

/** Full-page loading state (route pending, `ssr: false` pages). */
export default function Loader() {
  return (
    <div className="flex h-full items-center justify-center pt-8">
      <PageLoader />
    </div>
  );
}
