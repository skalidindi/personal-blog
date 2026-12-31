import Image from "next/image";

export function UserPortrait() {
  return (
    <figure className="postcard">
      <Image
        alt="Self-portrait of Santosh Kalidindi"
        src="/santosh.jpg"
        width={480}
        height={560}
        priority
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 290 125"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          strokeDasharray="5 6"
          strokeWidth="2"
          d="M4 70C52 116 155 111 153 56C151 15 98 39 126 69C150 94 210 69 239 30"
        />
        <path
          strokeWidth="2.8"
          d="m223 24 56-17-25 50-10-24-21-9Zm21 9 35-26M244 33l-3 16 8-6"
        />
      </svg>
    </figure>
  );
}
