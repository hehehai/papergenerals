import type { SVGProps } from "react";

/**
 * Placeholder mark: a hand-drawn red 兵 piece on notebook paper.
 * Keep in sync with public/favicon.svg and public/images/logo.{svg,png}.
 */
function Logo({
  title = "Paper Generals",
  ...props
}: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    <svg
      fill="none"
      height="1em"
      viewBox="0 0 120 120"
      width="1em"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <title>{title}</title>
      <path
        d="M60 7C89 6 114 30 113 59C112 89 90 113 60 113C30 114 7 90 8 60C8 31 31 8 60 7Z"
        fill="#FBF3DF"
      />
      <path
        d="M60 7C89 6 114 30 113 59C112 89 90 113 60 113C30 114 7 90 8 60C8 31 31 8 60 7Z"
        stroke="#2B3F8F"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="5"
      />
      <path
        d="M57 10C86 8 111 33 110 61C109 88 87 111 58 110"
        opacity=".45"
        stroke="#2B3F8F"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path
        d="M61 19C84 18 102 37 102 60C103 83 84 102 60 101C37 102 18 84 19 60C18 37 37 20 61 19Z"
        stroke="#D9432B"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <g
        stroke="#D9432B"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="6.5"
      >
        <path d="M71 30Q59 35 46 37" />
        <path d="M47 37L47.5 70" />
        <path d="M47.5 50.5L73 49.5" />
        <path d="M61.5 50.5L61 70" />
        <path d="M35 70.5Q60 68 85 70" />
        <path d="M52 78Q47.5 85.5 40 90" />
        <path d="M68 78Q74 84.5 80.5 89.5" />
      </g>
    </svg>
  );
}

export default Logo;
