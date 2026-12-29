export type HeaderLink = {
  label: string;
  href: string;
  anchor?: boolean;
};

export const HEADER_LINKS: readonly HeaderLink[] = [
  { label: "Method", href: "#method", anchor: true },
  { label: "Polling", href: "/polls" },
  { label: "Dashboard", href: "/dashboard" },
];

export const MOBILE_MENU_ID = "mobile-navigation";
