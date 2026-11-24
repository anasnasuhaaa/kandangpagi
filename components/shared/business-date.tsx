import { businessTimeZone, formatDate, jakartaStart } from "@/lib/format";

const shortDate = new Intl.DateTimeFormat("id-ID", {
  timeZone: businessTimeZone, day: "numeric", month: "short", year: "numeric",
});

export function BusinessDateValue({ day }: { day: string }) {
  return <time dateTime={day} title={`${formatDate(day)} WIB`}>{shortDate.format(jakartaStart(day))}</time>;
}
