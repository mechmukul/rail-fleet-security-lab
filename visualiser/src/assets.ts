/** Files in public/. Relative, so the built site works from any folder. */
export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path}`;
