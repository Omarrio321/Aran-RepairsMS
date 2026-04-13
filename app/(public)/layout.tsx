import { PublicNavbar } from "@/components/features/shared/public-navbar";
import { PublicFooter } from "@/components/features/shared/public-footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
