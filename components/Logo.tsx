'use client';

/**
 * Inline SVG VIT crest. Uses currentColor so it inherits text color
 * from the parent — white on dark navy nav/footer, navy on light bg.
 *
 * Default `text-white` here lines up with the navy header & footer
 * where the Logo is used. Pass a className override (e.g. `text-[#0A2A5E]`)
 * if you need it on a light background.
 */
const Logo = ({ className = '' }: { className?: string }) => {
  return (
    <svg
      viewBox="0 0 800 800"
      role="img"
      aria-label="VIT Alumni Association"
      className={`h-10 md:h-12 w-auto text-white ${className}`}
    >
      <defs>
        <path id="vit-topArc" d="M 80 400 A 320 320 0 0 1 720 400" fill="none" />
      </defs>
      <g fill="currentColor" stroke="currentColor">
        <circle cx="400" cy="400" r="380" fill="none" strokeWidth="14" />
        <circle cx="400" cy="400" r="360" fill="none" strokeWidth="3" />
        <circle cx="400" cy="400" r="240" fill="none" strokeWidth="3" />

        <text
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight={700}
          fontSize={46}
          letterSpacing={6}
          stroke="none"
        >
          <textPath href="#vit-topArc" startOffset="50%" textAnchor="middle">
            VELLORE INSTITUTE OF TECHNOLOGY
          </textPath>
        </text>

        <circle cx="400" cy="730" r="6" stroke="none" />
        <circle cx="370" cy="725" r="4" stroke="none" />
        <circle cx="430" cy="725" r="4" stroke="none" />

        <text
          x="400"
          y="430"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight={800}
          fontSize={220}
          letterSpacing={-4}
          stroke="none"
        >
          VIT
        </text>

        <line x1="280" y1="475" x2="520" y2="475" strokeWidth="3" />

        <text
          x="400"
          y="535"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontStyle="italic"
          fontSize={34}
          letterSpacing={2}
          stroke="none"
        >
          Alumni Network
        </text>
      </g>
    </svg>
  );
};

export default Logo;
