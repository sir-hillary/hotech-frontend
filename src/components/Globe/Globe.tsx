import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import "./globe.css";

export default function Globe() {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<
    ReturnType<typeof import("./scene").mountGlobe> | undefined
  >(undefined);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const sync = useRef(() => {});
  const pausedRef = useRef(false);
  useEffect(() => {
    const element = host.current;
    if (
      !element ||
      !window.WebGL2RenderingContext ||
      !window.IntersectionObserver ||
      !window.ResizeObserver
    )
      return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const network = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (network.connection?.saveData) return;
    let visible = false,
      disposed = false,
      loading = false;
    function refresh() {
      const active =
        visible && !document.hidden && !motion.matches && !pausedRef.current;
      scene.current?.setActive(active);
      if (!active || loading || scene.current) return;
      loading = true;
      import("./scene")
        .then(({ mountGlobe }) => {
          if (disposed || !host.current) return;
          scene.current = mountGlobe(host.current, setReady);
          refresh();
        })
        .catch(() => {
          /* The static globe remains visible when WebGL cannot start. */
        });
    }
    sync.current = refresh;
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      refresh();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", refresh);
    motion.addEventListener("change", refresh);
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      motion.removeEventListener("change", refresh);
      scene.current?.dispose();
      scene.current = undefined;
    };
  }, []);
  return (
    <div className="hotech-globe" ref={host} data-ready={ready}>
      <img alt="" src="/brand/hero-globe.webp" width="510" height="460" />
      {ready && (
        <button
          type="button"
          aria-label={paused ? "Play 3D animation" : "Pause 3D animation"}
          onClick={() => {
            pausedRef.current = !paused;
            setPaused(!paused);
            sync.current();
          }}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </div>
  );
}
