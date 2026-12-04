import "./ResponsePanel.css";
import { useState } from "react";
import { tr, useLanguage } from "../i18n";

type Previous = { status: string; result: string };
type Props = {
  status: string;
  result: string;
  elapsed: string;
  previous?: Previous;
};

function changedLines(beforeText: string, afterText: string) {
  const before = beforeText.split("\n");
  const after = afterText.split("\n");
  const oldChanged = new Set<number>();
  const newChanged = new Set<number>();
  if (before.length * after.length > 500_000) {
    for (let i = 0; i < Math.max(before.length, after.length); i += 1) {
      if (before[i] !== after[i]) {
        if (i < before.length) oldChanged.add(i);
        if (i < after.length) newChanged.add(i);
      }
    }
    return { before, after, oldChanged, newChanged };
  }
  const rows = Array.from(
    { length: before.length + 1 },
    () => new Uint32Array(after.length + 1),
  );
  for (let i = before.length - 1; i >= 0; i -= 1) {
    for (let j = after.length - 1; j >= 0; j -= 1) {
      rows[i][j] =
        before[i] === after[j]
          ? rows[i + 1][j + 1] + 1
          : Math.max(rows[i + 1][j], rows[i][j + 1]);
    }
  }
  let i = 0;
  let j = 0;
  while (i < before.length && j < after.length) {
    if (before[i] === after[j]) {
      i += 1;
      j += 1;
    } else if (rows[i + 1][j] >= rows[i][j + 1]) {
      oldChanged.add(i);
      i += 1;
    } else {
      newChanged.add(j);
      j += 1;
    }
  }
  while (i < before.length) oldChanged.add(i++);
  while (j < after.length) newChanged.add(j++);
  return { before, after, oldChanged, newChanged };
}

function DiffText({
  lines,
  changed,
}: {
  lines: string[];
  changed: Set<number>;
}) {
  return (
    <pre>
      {lines.map((line, index) => (
        <span
          className={"diff-line " + (changed.has(index) ? "changed" : "")}
          key={index}
        >
          <i>{changed.has(index) ? "◆" : " "}</i>
          {line || " "}
          {index < lines.length - 1 ? "\n" : ""}
        </span>
      ))}
    </pre>
  );
}

export function ResponsePanel({ status, result, elapsed, previous }: Props) {
  const { language } = useLanguage();
  const [compare, setCompare] = useState(false);
  const successful = status.startsWith("2");
  const diff = previous ? changedLines(previous.result, result) : undefined;
  return (
    <section className="response-panel">
      <div className="response-heading">
        <div>
          <p className="eyebrow">{tr(language, "NƏTİCƏ")}</p>
          <h2>{tr(language, "Cavab")}</h2>
        </div>
        <div className="response-info">
          <span
            className={
              successful ? "success" : status === "Gözləyir" ? "" : "failure"
            }
          >
            {tr(language, status)}
          </span>
          <span>{elapsed}</span>
          <button onClick={() => navigator.clipboard?.writeText(result)}>
            {tr(language, "Kopyala")}
          </button>
          {previous && (
            <button
              className="compare-button"
              onClick={() => setCompare((value) => !value)}
            >
              {tr(
                language,
                compare ? "Müqayisəni bağla" : "Əvvəlki cavabla müqayisə et",
              )}
            </button>
          )}
        </div>
      </div>
      {compare && previous ? (
        <div className="response-comparison">
          <article>
            <h3>
              {tr(language, "Əvvəlki cavab")} · {previous.status}
            </h3>
            <DiffText lines={diff!.before} changed={diff!.oldChanged} />
          </article>
          <article>
            <h3>
              {tr(language, "Cari cavab")} · {status}
            </h3>
            <DiffText lines={diff!.after} changed={diff!.newChanged} />
          </article>
        </div>
      ) : (
        <pre className="response-body">{tr(language, result)}</pre>
      )}
    </section>
  );
}
