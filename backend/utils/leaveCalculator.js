const CompanyHoliday = require("../models/CompanyHoliday");

const dateKey = (date) => {
  const d = new Date(date);

  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
};

const calculateLeaveDays = async (
  startDate,
  endDate,
  leaveType
) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    throw new Error("Invalid leave dates");
  }

  if (start > end) {
    throw new Error("End date cannot be before start date");
  }

  if (!["Full Day", "Half Day"].includes(leaveType)) {
    throw new Error("Invalid leave type");
  }

  if (
    leaveType === "Half Day" &&
    dateKey(start) !== dateKey(end)
  ) {
    throw new Error(
      "Half-day leave must be for one date only"
    );
  }

  if (leaveType === "Half Day") {
    return 0.5;
  }

  const startDay = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate()
  );

  const endDay = new Date(
    end.getFullYear(),
    end.getMonth(),
    end.getDate()
  );

  const nextDay = new Date(endDay);
  nextDay.setDate(nextDay.getDate() + 1);

  const holidays = await CompanyHoliday.find({
    date: {
      $gte: startDay,
      $lt: nextDay
    }
  }).select("date");

  const holidaySet = new Set(
    holidays.map((holiday) => dateKey(holiday.date))
  );

  let totalDays = 0;

  const current = new Date(startDay);

  while (current <= endDay) {
    const day = current.getDay();

    const isWeekend = day === 0 || day === 6;
    const isHoliday = holidaySet.has(dateKey(current));

    if (!isWeekend && !isHoliday) {
      totalDays++;
    }

    current.setDate(current.getDate() + 1);
  }

  return totalDays;
};

module.exports = {
  calculateLeaveDays
};