import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Pencil, Plus, Star, X } from "lucide-react";
import { apiClient } from "../../../api/client";
import { getApiErrorMessage } from "../../../api/apiError";
import ProjectCover from "../../../components/portfolio/ProjectCover";
import CoverPicker, { type CoverChange } from "./CoverPicker";
import "./studioProjects.css";

interface Entry {
  id: string;
  revision: number;
  title: string;
  category: string;
  description: string;
  techStack: string[];
  demoUrl: string | null;
  repositoryUrl: string | null;
  coverId?: string | null;
  imageUrl: string | null;
  featured: boolean;
  published: boolean;
  displayOrder: number;
}
const endpoint = "/api/admin/projects";
const blank: Entry = {
  id: "",
  revision: 0,
  title: "",
  category: "",
  description: "",
  techStack: [],
  demoUrl: null,
  repositoryUrl: null,
  imageUrl: null,
  featured: false,
  published: false,
  displayOrder: 0,
};
const compare = (a: Entry, b: Entry) =>
  Number(b.published) - Number(a.published) ||
  Number(b.featured) - Number(a.featured) ||
  a.displayOrder - b.displayOrder ||
  (a.id === b.id ? 0 : a.id < b.id ? -1 : 1);
const filters = ["All", "Published", "Drafts", "Homepage"] as const;

export default function StudioProjects() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [edit, setEdit] = useState<Entry | null>(null);
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(true);
  const [problem, setProblem] = useState("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    apiClient
      .get<{ projects: Entry[] }>(endpoint, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setEntries(data.projects.sort(compare));
        setReady(true);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setProblem(getApiErrorMessage(e));
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, []);
  const visible = entries.filter(
    (p) =>
      (filter === "All" ||
        (filter === "Drafts"
          ? !p.published
          : filter === "Homepage"
            ? p.published && p.featured
            : p.published)) &&
      [p.title, p.category, ...p.techStack]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );
  function open(p: Entry | null) {
    setEdit(p);
    setProblem("");
    setNotice("");
    window.scrollTo({ top: 0 });
  }
  async function save(p: Entry, coverUpload?: string | null) {
    if (busy) return;
    setBusy(true);
    setProblem("");
    setNotice("");
    const { id, revision, ...body } = p;
    delete body.coverId;
    const payload = { ...body, coverUpload };
    try {
      const { data } = id
        ? await apiClient.patch<{ project: Entry }>(
            endpoint + "/" + encodeURIComponent(id),
            { ...payload, revision },
            { timeout: 60000 },
          )
        : await apiClient.post<{ project: Entry }>(endpoint, payload, {
            timeout: 60000,
          });
      setEntries((current) =>
        [...current.filter((row) => row.id !== id), data.project].sort(compare),
      );
      if (edit) {
        setFilter("All");
        setSearch("");
        setEdit(null);
      }
      setNotice(
        data.project.title +
          (p.published ? " is published." : " saved as a draft."),
      );
      window.scrollTo({ top: 0 });
    } catch (e) {
      setProblem(getApiErrorMessage(e, "Could not save this project."));
    } finally {
      setBusy(false);
    }
  }
  if (edit)
    return (
      <Editor
        entry={edit}
        busy={busy}
        problem={problem}
        save={save}
        cancel={() => open(null)}
      />
    );
  const featured = entries.filter((p) => p.published && p.featured);
  return (
    <section className="studio-admin">
      <header>
        <div>
          <small>PORTFOLIO / STUDIO</small>
          <h2>Project library</h2>
        </div>
        <button
          className="primary"
          disabled={!ready || busy}
          onClick={() =>
            open({
              ...blank,
              displayOrder: Math.min(
                99999,
                Math.max(0, ...entries.map((p) => p.displayOrder)) + 10,
              ),
            })
          }
        >
          <Plus /> New project
        </button>
      </header>
      <div className="lineup">
        <div>
          <small>HOMEPAGE ORDER</small>
          <p>
            {featured.map((p) => p.title).join("  →  ") ||
              (ready ? "Star a published project to feature it." : "Loading…")}
          </p>
        </div>
        <Link target="_blank" to="/#selected-work">
          View site <ArrowUpRight />
        </Link>
      </div>
      <div className="tools">
        <div>
          {filters.map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Search library"
          placeholder="Search library"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {problem && (
        <p role="alert">
          {problem}{" "}
          <button onClick={() => window.location.reload()}>Reload</button>
        </p>
      )}
      <p role="status">{notice}</p>
      {ready && !visible.length && <p>No projects in this view.</p>}
      <div className="library">
        {visible.map((p) => (
          <article key={p.id}>
            <ProjectCover project={p} />
            <div className="entry-body">
              <small>{p.category}</small>
              <h3>{p.title}</h3>
              <p>
                <strong className={p.published ? "live" : ""}>
                  {p.published ? "Published" : "Draft"}
                </strong>{" "}
                · Position {p.displayOrder}
              </p>
              <div className="actions">
                <button disabled={busy} onClick={() => open(p)}>
                  <Pencil /> Edit
                </button>
                <button
                  disabled={busy}
                  onClick={() => save({ ...p, published: !p.published })}
                >
                  {p.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  disabled={busy}
                  aria-label={"Feature " + p.title}
                  title="Feature on homepage when published"
                  aria-pressed={p.featured}
                  onClick={() => save({ ...p, featured: !p.featured })}
                >
                  <Star fill={p.featured ? "currentColor" : "none"} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="foot">
        Lower positions appear first. Drafts stay private.{" "}
        <Link to="/admin/github">
          Manage GitHub imports <ArrowUpRight />
        </Link>
      </p>
    </section>
  );
}

function Editor({
  entry,
  busy,
  problem,
  save,
  cancel,
}: {
  entry: Entry;
  busy: boolean;
  problem: string;
  save: (p: Entry, coverUpload?: string | null) => void;
  cancel: () => void;
}) {
  const [p, set] = useState(entry);
  const [stack, setStack] = useState(p.techStack.join(", "));
  const [cover, setCover] = useState<CoverChange>(undefined);
  const [processing, setProcessing] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (processing) return;
    save(
      {
        ...p,
        techStack: stack
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      },
      cover === null ? null : cover?.preview.split(",")[1],
    );
  };
  const field = (
    key: "title" | "category" | "demoUrl" | "repositoryUrl",
    label: string,
  ) => {
    const url = key.endsWith("Url");
    return (
      <label>
        {label}
        <input
          type={url ? "url" : "text"}
          required={!url}
          maxLength={url ? 2048 : key === "title" ? 100 : 60}
          placeholder={url ? "https://…" : undefined}
          value={p[key] ?? ""}
          onChange={(e) =>
            set({
              ...p,
              [key]: url ? e.target.value.trim() || null : e.target.value,
            })
          }
        />
      </label>
    );
  };
  return (
    <section className="studio-admin">
      <header>
        <h2>{entry.id ? "Edit project" : "New project"}</h2>
        <button disabled={busy} onClick={cancel}>
          <X /> Cancel
        </button>
      </header>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          {field("title", "Project name")}
          {field("category", "Category")}
          <label>
            Description
            <textarea
              required
              maxLength={1200}
              rows={4}
              value={p.description}
              onChange={(e) => set({ ...p, description: e.target.value })}
            />
          </label>
          <label>
            Technologies, separated by commas
            <input value={stack} onChange={(e) => setStack(e.target.value)} />
          </label>
          {field("demoUrl", "Live demo URL (optional)")}
          {field("repositoryUrl", "Public GitHub repository (optional)")}
        </fieldset>
        <aside>
          <small>LIVE PREVIEW</small>
          <div className="preview">
            <ProjectCover
              project={
                cover === undefined
                  ? p
                  : { ...p, coverId: null, imageUrl: cover?.preview ?? null }
              }
            />
            <h3>{p.title || "Project name"}</h3>
            <p>{p.description}</p>
          </div>
          <CoverPicker
            change={cover}
            custom={!!(p.coverId || p.imageUrl)}
            onChange={setCover}
            processing={processing}
            setProcessing={setProcessing}
            busy={busy}
          />
          <label>
            Display position · lowest first
            <input
              disabled={busy}
              type="number"
              required
              min="0"
              max="99999"
              value={Number.isNaN(p.displayOrder) ? "" : p.displayOrder}
              onChange={(e) =>
                set({ ...p, displayOrder: e.target.valueAsNumber })
              }
            />
          </label>
          <label>
            <input
              disabled={busy}
              type="checkbox"
              checked={p.featured}
              onChange={(e) => set({ ...p, featured: e.target.checked })}
            />{" "}
            Feature on homepage
          </label>
          <label>
            <input
              disabled={busy}
              type="checkbox"
              checked={p.published}
              onChange={(e) => set({ ...p, published: e.target.checked })}
            />{" "}
            Published on website
          </label>
          {problem && <p role="alert">{problem}</p>}
          <button className="primary" disabled={busy || processing}>
            {busy
              ? "Saving…"
              : p.published
                ? entry.published
                  ? "Save changes"
                  : "Publish project"
                : entry.published
                  ? "Save and unpublish"
                  : "Save draft"}
          </button>
        </aside>
      </form>
    </section>
  );
}
