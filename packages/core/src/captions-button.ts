// Whether the open video has no captions, read from how YouTube's CC button looks. Its label can't tell: it is in the
// page's language, and on a watch page it says "unavailable" at first for a video with captions too (measured
// 2026-12-22).

// iconOpacity: the fill-opacity of the CC icon, which a watch page sets to 0.3 for a video without captions (and to
// nothing otherwise). ariaDisabled: the CC button's aria-disabled, which Shorts set to "true" for one (and hide the
// button). null when the attribute isn't there
export type CaptionsButtonLook = { iconOpacity: string | null; ariaDisabled: string | null; adShowing: boolean };

// During an ad the button may be showing the ad's captions, not the video's, so it says nothing about the video
export const captionsUnavailable = ({ iconOpacity, ariaDisabled, adShowing }: CaptionsButtonLook): boolean =>
  !adShowing && (ariaDisabled === 'true' || (iconOpacity !== null && Number(iconOpacity) < 1));
