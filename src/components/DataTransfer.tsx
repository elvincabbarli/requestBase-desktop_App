import { useRef } from "react";
import { tr, useLanguage } from "../i18n";
import "./DataTransfer.css";

type Props = { onExport: () => void; onImport: (file: File) => void };

export function DataTransfer({ onExport, onImport }: Props) {
  const { language } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="data-transfer">
      <button type="button" onClick={onExport}>
        {tr(language, "Fayla çıxar")}
      </button>
      <button type="button" onClick={() => inputRef.current?.click()}>
        {tr(language, "Fayldan yüklə")}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onImport(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}
