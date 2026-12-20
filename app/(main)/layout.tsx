import { Sidebar } from "@/components/sidebar/sidebar";
import { WalletProvider } from "@/contexts/walletContext";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <WalletProvider>
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </WalletProvider>
  );
}
