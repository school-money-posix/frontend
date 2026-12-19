export function formatIban(iban: string) {
  return iban.replace(/(.{4})(?=.)/g, "$1 ");
}
