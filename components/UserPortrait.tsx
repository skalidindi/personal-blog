import { useRef } from "react";

import { SFClock } from "./SFClock";

// Coordinates relative to the resting plane. The trail and motion share one curve.
const route =
  "M-235 40C-187 86 -84 81 -86 26C-88 -15 -141 9 -113 39C-89 64 -29 39 0 0";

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
  function fly() {
    if (matchMedia("(prefers-reduced-motion: no-preference)").matches)
      flight.current?.beginElement?.();
  }
  return (
    <figure
      className="postcard"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") fly();
      }}
      onPointerUp={(event) => {
        if (event.pointerType === "touch" || event.pointerType === "pen") fly();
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
        <g transform="translate(239 30)">
          <path strokeDasharray="5 6" strokeWidth="2" d={route} />
          <g className="paper-plane">
            <animateMotion
              id="postcardFlight"
              ref={flight}
              begin="indefinite"
              dur="900ms"
              restart="whenNotActive"
              path={route}
              rotate="auto"
              keyPoints="0;1"
              keyTimes="0;1"
              calcMode="spline"
              keySplines=".24 .12 .60 1"
            />
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                begin="postcardFlight.begin"
                dur="900ms"
                values="37;37;53.36"
                keyTimes="0;.7;1"
              />
              <path
                strokeWidth="2.8"
                d="m-16 -6 56-17-25 50-10-24-21-9Zm21 9 35-26M5 3l-3 16 8-6"
              >
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  begin="postcardFlight.begin"
                  dur="900ms"
                  values="0;.76;.78;1"
                  keyTimes="0;.12;.72;1"
                />
              </path>
            </g>
          </g>
        </g>
      </svg>
      <SFClock />
    </figure>
  );
}
