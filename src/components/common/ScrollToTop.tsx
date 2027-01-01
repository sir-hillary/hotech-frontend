import { useEffect, useRef } from "react";
import { useLocation, type Location } from "react-router-dom";

const ScrollToTop = () => {
  const location = useLocation();
  const previousLocationRef = useRef<Location | null>(null);

  useEffect(() => {
    const previousLocation = previousLocationRef.current;
    const previousState =
      typeof previousLocation?.state === "object" &&
      previousLocation.state !== null
        ? (previousLocation.state as Record<string, unknown>)
        : {};
    const backgroundLocation = location.state as
      | { backgroundLocation?: unknown }
      | null;
    const returnedToBackground =
      typeof previousState.backgroundLocation === "object" &&
      previousState.backgroundLocation !== null &&
      "key" in previousState.backgroundLocation &&
      previousState.backgroundLocation.key === location.key;

    if (location.hash === "#selected-work" && location.pathname === "/") {
      document.getElementById("selected-work")?.scrollIntoView();
    } else if (!backgroundLocation?.backgroundLocation && !returnedToBackground) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
    }

    previousLocationRef.current = location;
  }, [location]);

  return null;
};

export default ScrollToTop;