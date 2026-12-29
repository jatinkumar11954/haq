/** One set of line icons, all with the same stroke. Always decorative: the words beside them carry the meaning. */
const PATHS = {
  paper: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5",
  hide: "M3 3l18 18M10.600 5.100A10 10 0 0 1 12 5c6 0 9.500 7 9.500 7a17 17 0 0 1-2.700 3.600M6.200 6.800A16.500 16.500 0 0 0 2.500 12S6 19 12 19a9.500 9.500 0 0 0 4.800-1.300M9.900 9.900a3 3 0 0 0 4.200 4.200",
  proof: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
  policy: "M4 19.500A2.500 2.500 0 0 1 6.500 17H20V2H6.500A2.500 2.500 0 0 0 4 4.500zM4 19.500A2.500 2.500 0 0 0 6.500 22H20v-5M9 7h7M9 11h5",
  hospital: "M4 21V6l8-4 8 4v15M2 21h20M12 8v6M9 11h6M10 21v-4h4v4",
  chat: "M21 12a8 8 0 0 1-8 8H4l2.200-3.200A8 8 0 1 1 21 12zM9 11h.01M13 11h.01M17 11h.01",
  speaker: "M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
