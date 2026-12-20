import { PencilSimpleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatIban } from "@/lib/iban";
import type { User } from "@/types/user";

export function PayoutAccountCard({ user }: { user: User }) {
  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardContent>
        <h2 className="font-medium text-muted-foreground">External account</h2>
        <p className="text-base font-medium">
          {user.payoutIban ? formatIban(user.payoutIban) : "No account added"}
        </p>
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
            {user.payoutIban && `${user.firstName} ${user.lastName}`}
          </p>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/profile">
              <PencilSimpleIcon />
              {user.payoutIban ? "Change" : "Add"}
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
