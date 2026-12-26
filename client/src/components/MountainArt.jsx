// A small mountain picture. The number changes its shape.
export default function MountainArt({ number }) {
  return (
    <svg className="art" viewBox="0 0 240 80" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx={30 + ((number * 53) % 180)} cy="20" r="9" />
      <path d={`M0 80V${50 + (number % 3) * 6}L55 ${30 + (number % 4) * 6}L105 64L155 ${14 + (number % 5) * 5}L210 62L240 48V80Z`} />
    </svg>
  );
}
