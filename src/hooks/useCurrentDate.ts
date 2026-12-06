import { useEffect, useState } from "react";

export function useCurrentDate() {
  const [date, setDate] = useState(() => new Date());

  useEffect(() => {
    function refreshDate() {
      const now = new Date();

      setDate((previous) =>
        previous.toDateString() === now.toDateString()
          ? previous
          : now
      );
    }

    const interval = window.setInterval(refreshDate, 1000 * 60);

    window.addEventListener("focus", refreshDate);

    document.addEventListener(
      "visibilitychange",
      refreshDate
    );

    return () => {
      window.clearInterval(interval);

      window.removeEventListener("focus", refreshDate);

      document.removeEventListener(
        "visibilitychange",
        refreshDate
      );
    };
  }, []);

  return date;
}