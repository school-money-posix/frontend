import { Sidebar } from "@/components/sidebar/sidebar";
import { UnreadMessagesProvider } from "@/contexts/unreadMessagesContext";
import { WalletProvider } from "@/contexts/walletContext";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <WalletProvider>
      <UnreadMessagesProvider>
        <div className="flex flex-1">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        </div>
      </UnreadMessagesProvider>
    </WalletProvider>
  );
}
