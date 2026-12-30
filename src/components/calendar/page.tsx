import { CHECKED, calendarDays, LUNAR, todayIndia } from "@/lib/content/calendar-days";
import { GurudevaCalendar } from "./gurudeva-calendar";
import { KeepCalendar } from "./keep";

export async function CalendarPage() {
  const events = await calendarDays();
  return (
    <div className="bg-white">
      <div className="bg-[linear-gradient(180deg,#fff_0%,#fdf5e9_100%)]"><div className="mx-auto flex max-w-[1180px] flex-col gap-5 px-4 pb-7 pt-8 sm:px-6 sm:pt-10 lg:flex-row lg:items-end lg:justify-between">
        <div><h1 className="text-[27px] font-semibold leading-tight tracking-[-0.03em] text-[#211a15] sm:text-[36px]">Gurudeva calendar</h1><p className="mt-2 max-w-[520px] text-[14px] leading-relaxed text-[#5d534b] sm:text-[15px]">Ekādaśīs, festivals and the days of the ācāryas, with the moon and the time to break each fast.</p></div>
        <KeepCalendar light />
      </div></div>
      <div id="month" className="scroll-mt-20"><GurudevaCalendar events={events} lunar={LUNAR} checked={CHECKED} today={todayIndia()} /></div>
    </div>
  );
}
