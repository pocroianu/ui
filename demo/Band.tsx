import type { ReactNode } from "react";
import * as UI from "../src/index.js";

export function Band({
  id,
  title,
  copy,
  file,
  code,
  children,
}: {
  id: string;
  title: string;
  copy: string;
  file: string;
  code: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="pg-band">
      <div className="pui-wrap">
        <div className="pg-band-head">
          <h2>{title}</h2>
          <p>{copy}</p>
        </div>
        <div className="pg-specimen">
          <div className="pg-preview">{children}</div>
          <details className="pg-code">
            <summary>View code</summary>
            <UI.CodeBlock filename={file} code={code} />
          </details>
        </div>
      </div>
    </section>
  );
}
