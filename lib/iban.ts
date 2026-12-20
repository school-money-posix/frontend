export function formatIban(iban: string) {
  return iban.replace(/(.{4})(?=.)/g, "$1 ");
}

export function formatIbanInput(value: string) {
  const iban = value.replace(/[^a-z\d]/gi, "").toUpperCase();
  return formatIban(/^\d/.test(iban) ? `PL${iban}` : iban);
}
