import React, { useEffect, useState } from "react";

const DeadlineCountdown = ({ dueDate }) => {
  const [remaining, setRemaining] = useState("");

  useEffect(() => {
    if (!dueDate) {
      setRemaining("No deadline");
      return;
    }

    const updateCountdown = () => {
      const now = new Date();
      const deadline = new Date(dueDate);
      const diff = deadline.getTime() - now.getTime();

      if (Number.isNaN(deadline.getTime())) {
        setRemaining("Invalid date");
      } else if (diff < 0) {
        setRemaining("Overdue");
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        );

        setRemaining(
          days > 0 ? `${days} days left` : `${hours} hours left`
        );
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000);

    return () => clearInterval(interval);
  }, [dueDate]);

  return (
    <span
      className={`deadline-countdown ${
        remaining === "Overdue" ? "overdue" : ""
      }`}
    >
      {remaining}
    </span>
  );
};

export default DeadlineCountdown;