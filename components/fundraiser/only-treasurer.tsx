export function OnlyTreasurer() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
      <h1 className="text-xl font-semibold">Treasurers only</h1>
      <p className="text-sm text-muted-foreground">
        Only the class treasurer can create and edit fundraisers.
      </p>
    </main>
  );
}
