import { createContext, useContext } from "react";
import { useWindowDimensions } from "react-native";

/**
 * Below this window height (small phones such as 360x640, a phone held sideways, and most
 * phones once the browser bars take their share), lessons use their compact layout, so the
 * answers fit on the first screen without scrolling (UX-01, DSGN-01): a pre-reader does not
 * know the page scrolls. At 700 px, heights from 700 to about 800 still hid answers
 * (DSGN-R2-01); 390x844 and taller fit without it.
 */
export const COMPACT_HEIGHT = 820;

/**
 * Height a screen gives away above the lesson (the demo tour's bar, components/tour/TourBar),
 * so the lesson chooses its layout for the room that is really left.
 */
export const ReservedHeight = createContext(0);

export function useCompact(): boolean {
  const reserved = useContext(ReservedHeight);
  return useWindowDimensions().height - reserved < COMPACT_HEIGHT;
}
