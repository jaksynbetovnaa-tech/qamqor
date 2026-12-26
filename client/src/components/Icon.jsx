// Line icons. Every icon is one SVG path.
const PATHS = {
  home: 'M3 12l9-9 9 9M5 10v10h14V10',
  mood: 'M8 14s1.500 2 4 2 4-2 4-2M9 9h.01M15 9h.01M12 21a9 9 0 100-18 9 9 0 000 18z',
  breath: 'M3 8h11a3 3 0 10-3-3M3 12h16a3 3 0 11-3 3M3 16h7a2.500 2.500 0 11-2.500 2.500',
  body: 'M4.300 6.300a4.500 4.500 0 000 6.400L12 20.400l7.700-7.700a4.500 4.500 0 00-6.400-6.400L12 7.600l-1.300-1.300a4.500 4.500 0 00-6.400 0z',
  air: 'M3 15a4 4 0 004 4h9a5 5 0 10-.1-10 5 5 0 10-9.800 2.100A4 4 0 003 15z',
  go: 'M17.700 16.700L13.400 20.900a2 2 0 01-2.800 0l-4.300-4.200a8 8 0 1111.400 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z',
  habits: 'M9 12l2 2 4-4M12 21a9 9 0 100-18 9 9 0 000 18z',
  chat: 'M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.400-4 8-9 8a9.900 9.900 0 01-4.300-1L3 20l1.400-3.700A7.300 7.300 0 013 12c0-4.400 4-8 9-8s9 3.600 9 8z',
  family: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-2a5 5 0 015-5h4a5 5 0 015 5v2M16 3.500a4 4 0 010 7.500M22 21v-2a5 5 0 00-4-4.900',
  doctor: 'M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zM12 12v6M9 15h6',
  report: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.600l6.400 6.400V19a2 2 0 01-2 2z',
  moon: 'M20.400 15.400A9 9 0 018.600 3.600 9 9 0 1020.400 15.400z',
};

export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
