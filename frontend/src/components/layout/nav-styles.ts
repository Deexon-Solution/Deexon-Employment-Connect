/** Rounded track that holds the desktop links inside the floating bar. */
export const NAV_TRACK = "flex items-center gap-0.5 rounded-full bg-surface-sunken/70 p-1";

/** A desktop link: a soft pill that turns white when it is the current page. */
export const NAV_PILL =
  "flex min-h-10 items-center whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-semibold " +
  "text-secondary transition-[color,background-color,box-shadow] duration-200 " +
  "hover:bg-white/70 hover:text-ink min-[1140px]:px-4";

/** Extra classes for the current page's desktop link. */
export const NAV_PILL_ACTIVE = "bg-white text-ink shadow-[0_1px_3px_rgb(21_20_19/0.12)]";

/** A link inside the opened phone menu. */
export const MOBILE_LINK =
  "flex min-h-12 items-center rounded-[16px] px-4 text-[15px] font-semibold text-secondary " +
  "transition-colors hover:bg-surface hover:text-ink";

/** Extra classes for the current page's phone menu link. */
export const MOBILE_LINK_ACTIVE = "bg-surface-sunken text-ink";

/** Opened phone menu panel, shown inside the floating bar under its top row. */
export const MOBILE_PANEL =
  "menu-in grid gap-1 border-t border-border/60 px-2 pb-3 pt-2 min-[960px]:hidden";

/** The round menu button shown on phones. */
export const MENU_BUTTON =
  "grid size-11 shrink-0 place-items-center rounded-full bg-surface-sunken/80 " +
  "transition-colors hover:bg-surface-sunken";
