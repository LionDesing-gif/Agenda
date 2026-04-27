import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isSameMonth,
  isToday,
  parse,
  startOfMonth,
  subMonths,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";

interface CalendarProps {
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
  availableDates?: Date[];
}

export function Calendar({ selectedDate, onSelectDate }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const firstDayOfMonth = startOfMonth(currentMonth);
  const lastDayOfMonth = endOfMonth(currentMonth);

  const daysInMonth = eachDayOfInterval({
    start: firstDayOfMonth,
    end: lastDayOfMonth,
  });

  const startingDayIndex = getDay(firstDayOfMonth);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  return (
    <div className="w-full max-w-sm border border-rose-100 rounded-xl overflow-hidden bg-white shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 bg-rose-50 border-b border-rose-100">
        <button
          onClick={prevMonth}
          className="p-1 hover:bg-rose-200 rounded-full transition-colors text-rose-700"
          type="button"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="font-medium text-rose-900 capitalize">
          {format(currentMonth, "MMMM yyyy", { locale: ptBR })}
        </h2>
        <button
          onClick={nextMonth}
          className="p-1 hover:bg-rose-200 rounded-full transition-colors text-rose-700"
          type="button"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-rose-400"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startingDayIndex }).map((_, index) => (
            <div key={`empty-${index}`} className="p-2" />
          ))}

          {daysInMonth.map((date, index) => {
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            const isPast = date < new Date() && !isToday(date);

            return (
              <button
                key={index}
                onClick={() => !isPast && onSelectDate(date)}
                disabled={isPast}
                type="button"
                className={`
                  p-2 text-sm font-serif rounded-sm w-full min-h-10 flex items-center justify-center mx-auto transition-colors border
                  ${isPast ? "text-gray-300 border-transparent cursor-not-allowed" : "hover:border-rose-300 border-transparent cursor-pointer text-gray-700 hover:bg-rose-50"}
                  ${isSelected ? "bg-rose-500 border-rose-500 text-white hover:bg-rose-600 shadow-md" : ""}
                  ${isToday(date) && !isSelected ? "border-rose-300 text-rose-600 bg-rose-50" : ""}
                `}
              >
                {format(date, "d")}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
