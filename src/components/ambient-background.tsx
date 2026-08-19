export const AmbientBackground = () => (
  <div
    aria-hidden
    className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
  >
    <div className="ambient-orb ambient-orb-a" />
    <div className="ambient-orb ambient-orb-b" />
    <div className="ambient-orb ambient-orb-c" />
    <div className="ambient-mesh" />
  </div>
);
