import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowDown, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import {
  SiReact,
  SiTypescript,
  SiNodedotjs,
  SiPostgresql,
  SiMongodb,
} from "react-icons/si";
import Globe from "../Globe/Globe";

const tools = [
  [SiReact, "React"],
  [SiTypescript, "TypeScript"],
  [SiNodedotjs, "Node.js"],
  [SiPostgresql, "PostgreSQL"],
  [SiMongodb, "MongoDB"],
] as const;

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Nairobi",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function NairobiTime() {
  const [time, setTime] = useState(() => clock.format(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setTime(clock.format(new Date())), 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="origin-label">
      <MapPin size={14} /> Nairobi, Kenya <span>/</span> {time} EAT
    </div>
  );
}

export default function Hero() {
  return (
    <>
      <section className="studio-hero" aria-labelledby="hero-heading">
        <div className="studio-wrap studio-grid">
          <div className="studio-intro">
            <p className="eyeline">Independent software studio</p>
            <h1 id="hero-heading">
              Build smarter.
              <br />
              <span>Work simpler</span>
              <i>.</i>
            </h1>
            <p className="intro-text">
              We build custom web apps, dashboards and automations that help
              teams spend less time on manual work.
            </p>
            <div className="studio-actions">
              <Link className="solid-link" to="/contact">
                Start a project <ArrowUpRight size={19} />
              </Link>
              <a className="plain-link" href="#selected-work">
                Explore our work <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <div className="globe-stage">
            <div aria-hidden="true" className="orbit">
              <b />
              <b />
              <b />
              <b />
            </div>
            <Globe />
            <NairobiTime />
          </div>
        </div>
      </section>
      <div className="tech-band">
        <div className="studio-wrap">
          <span>Our toolkit</span>
          {tools.map(([Icon, name]) => (
            <div key={name}>
              <Icon aria-hidden="true" />
              {name}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
