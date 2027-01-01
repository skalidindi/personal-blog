import { useEffect, useRef } from "react";

export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const line = bar.current!;
    const page = line.closest("main")!;
    const article = page.querySelector("article")!;
    let distance = 0;

    function update() {
      const fraction =
        distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      line.style.transform = "scaleX(" + fraction + ")";
    }

    function measure() {
      distance =
        article.getBoundingClientRect().bottom +
        window.scrollY -
        window.innerHeight;
      update();
    }

    const observer = new ResizeObserver(measure);
    observer.observe(page);
    observer.observe(article);
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return <div ref={bar} aria-hidden="true" className="reading-progress" />;
}
