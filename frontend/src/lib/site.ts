export const siteName = "DX Connect";

// The team fills these in when the official contact and social accounts are ready.
export const social = { linkedin: "", instagram: "", facebook: "", x: "" };
export const supportEmail = "";
export const supportPhone = "";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);
