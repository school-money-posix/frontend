"use client";

import { notFound } from "next/navigation";
import { AccessCodeCard } from "@/components/class/access-code-card";
import { ChildrenTab } from "@/components/class/children-tab";
import { ClassConversationTab } from "@/components/class/class-conversation-tab";
import { ClassHeader } from "@/components/class/class-header";
import { ComingSoon } from "@/components/class/coming-soon";
import { FundraisersTab } from "@/components/class/fundraisers-tab";
import { JoinRequestsCard } from "@/components/class/join-requests-card";
import { TreasurerPanel } from "@/components/class/treasurer-panel";
import { LoadingScreen } from "@/components/loading-screen";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from "@/contexts/userContext";
import { useClass } from "@/hooks/use-class";
import { useClassConversation } from "@/hooks/use-class-conversation";
import { useClassFundraisers } from "@/hooks/use-class-fundraisers";

export function ClassView({ classId }: { classId: number }) {
  const { user } = useUser();
  const { state, reload } = useClass(classId);
  const classConversation = useClassConversation(classId);
  const unreadCount =
    classConversation?.status === "ready"
      ? classConversation.conversation.unreadCount
      : 0;
  const { state: fundraisers, reload: reloadFundraisers } =
    useClassFundraisers(classId);

  if (!state || !user) {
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
  const myChildIds = new Set(
    children
      .filter((child) => child.parents.some(({ id }) => id === user.id))
      .map(({ id }) => id),
  );

  const changeChildren = () => {
    reload();
    reloadFundraisers();
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <ClassHeader details={details} />
      {details.isTreasurer &&
        !details.isBlocked &&
        details.accessCode &&
        details.accessCodeGeneratedAt && (
          <TreasurerPanel pendingCount={joinRequests.length}>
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
          </TreasurerPanel>
        )}
      <Tabs defaultValue="fundraisers" className="gap-4">
        <TabsList className="self-start">
          <TabsTrigger value="fundraisers">Fundraisers</TabsTrigger>
          <TabsTrigger value="conversation">
            Chat
            {unreadCount > 0 && (
              <Badge>
                {unreadCount}
                <span className="sr-only"> unread</span>
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="children">Children</TabsTrigger>
        </TabsList>
        <TabsContent value="fundraisers">
          <FundraisersTab fundraisers={fundraisers} myChildIds={myChildIds} />
        </TabsContent>
        <TabsContent value="conversation">
          {classConversation?.status === "ready" && (
            <ClassConversationTab
              conversation={classConversation.conversation}
            />
          )}
          {classConversation?.status === "error" && (
            <p
              role="alert"
              className="py-10 text-center text-sm text-destructive"
            >
              Couldn&apos;t load the class chat. Please try again.
            </p>
          )}
          {!classConversation && (
            <p
              role="status"
              className="py-10 text-center text-sm text-muted-foreground"
            >
              Loading the chat…
            </p>
          )}
        </TabsContent>
        <TabsContent value="children">
          <ChildrenTab
            items={children}
            classDetails={details}
            fundraisers={fundraisers}
            userId={user.id}
            onChanged={changeChildren}
          />
        </TabsContent>
      </Tabs>
    </main>
  );
}
