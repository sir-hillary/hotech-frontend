import { useState } from "react";
import {
  ShoppingBag,
  FileText,
  HeartPulse,
  Sparkles,
  BookOpen,
  Layers,
} from "lucide-react";
import { projects } from "../../data/projects";
import "./cover.css";
import { apiClient } from "../../api/client";

const marks: Record<string, typeof Layers> = {
  greencart: ShoppingBag,
  kuzacareer: FileText,
  meditrack: HeartPulse,
  smartgpt: Sparkles,
  smartblog: BookOpen,
};

export default function ProjectCover({
  project,
}: {
  project: {
    id: string;
    title: string;
    coverId?: string | null;
    imageUrl: string | null;
    repositoryUrl: string | null;
  };
}) {
  const [failed, setFailed] = useState("");
  const apiOrigin = apiClient.defaults.baseURL?.replace(/\/$/, "") ?? "";
  const image = project.coverId
    ? (import.meta.env.PROD ? "" : apiOrigin) +
      "/api/admin/projects/covers/" +
      project.coverId
    : project.imageUrl?.startsWith("/api/portfolio/covers/")
      ? apiOrigin + project.imageUrl
      : project.imageUrl;
  const source =
    image ||
    projects.find(
      (p) =>
        p.id === project.id ||
        (project.repositoryUrl &&
          p.repositoryUrl?.replace(/\.git$/, "").toLowerCase() ===
            project.repositoryUrl.toLowerCase()),
    )?.image;
  const Mark = marks[project.id] || Layers;
  return (
    <div className="project-cover" data-cover={project.id} aria-hidden="true">
      <div className="cover-orbit" />
      {source && source !== failed ? (
        <div className="cover-window">
          <span />
          <img
            src={source}
            loading="lazy"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setFailed(source)}
          />
        </div>
      ) : (
        <b>{project.title.slice(0, 2).toUpperCase() || "HO"}</b>
      )}
      <div className="cover-mark">
        <Mark strokeWidth={1.6} />
      </div>
    </div>
  );
}
