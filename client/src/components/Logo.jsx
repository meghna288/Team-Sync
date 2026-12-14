
function Logo({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        width="40"
        height="40"
        rx="12"
        fill="#0D9488"
      />

      <path
        d="M11 13H22C26 13 29 16 29 20C29 24 26 27 22 27H11"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <path
        d="M29 13H18C14 13 11 16 11 20C11 24 14 27 18 27H29"
        stroke="#99F6E4"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default Logo;
