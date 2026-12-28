import { ArrowDownToLine, BookOpen, ChevronDown } from "lucide-react";
import { resourcePath, type Project, type Release, type ReleaseFile, type SetupGuide } from "@/lib/catalog";
import { ExternalButtonLink } from "@/components/ui/Button";

type DownloadTarget = { app: Project; target: Pick<Release, "id"> };

function WarcraftFiles({ app, target, files }: DownloadTarget & { files: ReleaseFile[] }) {
  const data = files.filter(file => file.id === "game-data");
  const maps = files.filter(file => file.id !== "game-data");
  const groups = [
    { title: "Game files", entries: data },
    { title: "Maps", entries: maps, hint: "Import the .w3x file in the app." },
  ].filter(group => group.entries.length);

  return <>{groups.map(({ title, entries, hint }, index) => (
    <section key={title} className="panel warcraft-files" aria-label={title}>
      <h3 className="release-step"><span className="step-number">{index + 2}.</span>{title}</h3>
      {hint && <p>{hint}</p>}
      <ul>
        {entries.map(file => <li key={file.id}>
          <a href={resourcePath(app, target, "file", file.id)} target="_blank" rel="noopener noreferrer">
            <span>
              <span className="sr-only">Download </span>{file.label}
              {file.description && <small>{file.description}</small>}
            </span>
            <ArrowDownToLine size={18} aria-hidden="true" />
          </a>
        </li>)}
      </ul>
    </section>
  ))}</>;
}

export function GameFiles({ app, target, files, title, numbered }: DownloadTarget & {
  files: ReleaseFile[];
  title?: string;
  numbered?: boolean;
}) {
  if (!files.length) return null;
  if (numbered && app.slug === "warcraft-iii-bvo") {
    return <WarcraftFiles app={app} target={target} files={files} />;
  }

  return <section className="panel release-files" aria-label="Game files">
    <h3 className="release-step">{numbered && <span className="step-number">2.</span>}{title || "Game files"}</h3>
    <ul>
      {files.map((file) => <li key={file.id}>
        {file.provider && <span className="file-provider">{file.provider}</span>}
        <ExternalButtonLink variant="secondary" href={resourcePath(app, target, "file", file.id)}>{file.label}</ExternalButtonLink>
        {file.description && <p>{file.description}</p>}
      </li>)}
    </ul>
  </section>;
}

export function DownloadGuide({ app, target, guide, setup }: DownloadTarget & {
  guide?: SetupGuide;
  setup?: string;
}) {
  if (!guide?.enabled) return null;
  const steps = setup?.split(/\r?\n/).map((step) => step.trim()).filter(Boolean) ?? [];
  if (!steps.length && !guide.url) return null;

  return <div className="release-guides">
    {steps.length > 0 && <details className="setup-steps">
      <summary><BookOpen size={18} aria-hidden="true" /> Setup guide <ChevronDown size={17} className="setup-chevron" aria-hidden="true" /></summary>
      <ol>{steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
    </details>}
    {guide.url && <ExternalButtonLink variant="quiet" href={resourcePath(app, target, "guide")}>
      <BookOpen size={17} aria-hidden="true" /> Original setup page
    </ExternalButtonLink>}
  </div>;
}
