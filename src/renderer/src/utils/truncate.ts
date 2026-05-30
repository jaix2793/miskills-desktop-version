export const truncate = (text: string, max = 20) =>
  text.length > max ? text.slice(0, max) + "…" : text;
