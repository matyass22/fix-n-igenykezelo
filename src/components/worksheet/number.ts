// A munkalap száma a jegy azonosítójának utolsó 8 karaktere. Az eleje az időbélyeg, ezért az közeli jegyeknél
// szinte azonos lenne; a vége véletlen, így rövid és jól megkülönböztethető
export function worksheetNumber(ticketId: string) {
  return ticketId.slice(-8).toUpperCase();
}
