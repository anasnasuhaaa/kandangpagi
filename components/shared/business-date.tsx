import { formatDate, formatDateShort } from "@/lib/format";

export function BusinessDateValue({ day }: { day: string }) {
  return <time dateTime={day} title={`${formatDate(day)} WIB`}>{formatDateShort(day)}</time>;
}
