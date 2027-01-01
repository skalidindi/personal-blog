import { useRef } from "react";

export const portraitSizes =
  "(max-width: 800px) 102px, (max-width: 1070px) calc(21.5vw - 20px), 210px";
export function sources(format: "webp" | "avif") {
  return [128, 224, 336, 448, 672]
    .map(
      (width) => "/images/santosh-" + width + "." + format + " " + width + "w",
    )
    .join(", ");
}

export function UserPortrait() {
  const flight = useRef<SVGAnimateMotionElement>(null);
  return (
    <figure
      className="postcard"
      onPointerEnter={(event) => {
        if (
          event.pointerType === "mouse" &&
          matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)")
            .matches
        )
          flight.current?.beginElement?.();
      }}
    >
      <picture>
        <source
          type="image/avif"
          srcSet={sources("avif")}
          sizes={portraitSizes}
        />
        <img
          alt="Self-portrait of Santosh Kalidindi"
          src="/images/santosh-448.webp"
          srcSet={sources("webp")}
          sizes={portraitSizes}
          width={448}
          height={509}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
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
        >
          <animateMotion
            ref={flight}
            begin="indefinite"
            dur="430ms"
            restart="whenNotActive"
            path="M0 0 Q-14 18 -38 28 Q-14 18 0 0"
            keyPoints="0;0.5;1"
            keyTimes="0;0.34;1"
            calcMode="spline"
            keySplines=".25 0 .3 1;.3 0 .2 1"
          />
        </path>
      </svg>
    </figure>
  );
}
