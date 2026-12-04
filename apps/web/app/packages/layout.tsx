import { CustomerChrome } from "@/components/layout/customer-chrome";

export default function PackagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CustomerChrome>
      <div className="flex-1">{children}</div>
    </CustomerChrome>
  );
}
