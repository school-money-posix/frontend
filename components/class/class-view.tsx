"use client";

import { notFound } from "next/navigation";
import { AccessCodeCard } from "@/components/class/access-code-card";
import { ChildrenTab } from "@/components/class/children-tab";
import { ClassHeader } from "@/components/class/class-header";
import { ComingSoon } from "@/components/class/coming-soon";
import { JoinRequestsCard } from "@/components/class/join-requests-card";
import { LoadingScreen } from "@/components/loading-screen";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useClass } from "@/hooks/use-class";

export function ClassView({ classId }: { classId: number }) {
  const { state, reload } = useClass(classId);

  if (!state) {
    return <LoadingScreen />;
  }
  if (state.status === "not-found") {
    notFound();
  }
  if (state.status === "error") {
    return (
      <p role="alert" className="p-10 text-sm text-destructive">
        Something went wrong. Please try again.
      </p>
    );
  }
  const { details, children, joinRequests } = state.data;

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <ClassHeader details={details} />
      {details.isTreasurer &&
        details.accessCode &&
        details.accessCodeGeneratedAt && (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <AccessCodeCard
              classId={details.id}
              code={details.accessCode}
              generatedAt={details.accessCodeGeneratedAt}
              onChanged={reload}
            />
            <JoinRequestsCard
              classId={details.id}
              requests={joinRequests}
              onChanged={reload}
            />
          </div>
        )}
      <Tabs defaultValue="children" className="gap-4">
        <TabsList className="self-start">
          <TabsTrigger value="fundraisers">Fundraisers</TabsTrigger>
          <TabsTrigger value="chat">Chat</TabsTrigger>
          <TabsTrigger value="children">Children</TabsTrigger>
        </TabsList>
        <TabsContent value="fundraisers">
          <ComingSoon />
        </TabsContent>
        <TabsContent value="chat">
          <ComingSoon />
        </TabsContent>
        <TabsContent value="children">
          <ChildrenTab
            items={children}
            classId={details.id}
            classTitle={details.name}
            isTreasurer={details.isTreasurer}
            onChanged={reload}
          />
        </TabsContent>
      </Tabs>
    </main>
  );
}
