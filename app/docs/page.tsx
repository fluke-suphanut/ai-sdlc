import type { Metadata } from "next";
import Link from "next/link";
import spec from "../../public/swagger.json";
import styles from "./docs.module.css";

export const metadata: Metadata = {
  title: "API Docs | NovaTrend",
  description: "Proposed NovaTrend Storefront API contract and downloadable OpenAPI specification.",
};

type ApiOperation = {
  tags?: string[];
  summary: string;
  description?: string;
  "x-implementation-status"?: "live" | "proposed";
  parameters?: unknown[];
  requestBody?: unknown;
  responses: Record<string, unknown>;
};

const operations = Object.entries(spec.paths as Record<string, Record<string, ApiOperation>>)
  .flatMap(([path, methods]) =>
    Object.entries(methods).map(([method, operation]) => ({ path, method, ...operation })),
  );

function JsonBlock({ value }: { value: unknown }) {
  return <pre className={styles.code}>{JSON.stringify(value, null, 2)}</pre>;
}

export default function ApiDocsPage() {
  return (
    <main className={styles.page} data-api-docs>
      <header className={styles.header}>
        <div>
          <Link className={styles.brand} href="/">Nova<span>Trend</span></Link>
          <span className={styles.eyebrow}>BACKEND CONTRACT / OPENAPI 3.0.3</span>
          <h1>Storefront API</h1>
          <p>{spec.info.description}</p>
        </div>
        <a className={styles.download} href="/swagger.json" download="swagger.json">Download swagger.json ↓</a>
      </header>

      <div className={styles.notice} role="note">
        <strong>Design draft</strong>
        <span>Storefront and catalog reads use SQLite now. Cart and favorites remain proposed backend work.</span>
      </div>

      <div className={styles.layout}>
        <nav className={styles.sidebar} aria-label="API sections">
          <strong>ENDPOINTS</strong>
          {spec.tags.map((tag) => <a key={tag.name} href={`#${tag.name.toLowerCase()}`}>{tag.name}</a>)}
          <strong>REFERENCE</strong>
          <a href="#schemas">Schemas</a>
          <a href="/mermaid.html">Database ER diagram ↗</a>
          <a href="/database.md">Database Markdown ↗</a>
          <a href="/swagger.json">Raw JSON ↗</a>
        </nav>

        <div className={styles.content}>
          {spec.tags.map((tag) => {
            const tagged = operations.filter((operation) => operation.tags?.includes(tag.name));
            return (
              <section key={tag.name} id={tag.name.toLowerCase()} className={styles.section}>
                <div className={styles.sectionHeading}>
                  <div><span className={styles.eyebrow}>{tag.name.toUpperCase()}</span><h2>{tag.description}</h2></div>
                  <span>{tagged.length} {tagged.length === 1 ? "endpoint" : "endpoints"}</span>
                </div>
                {tagged.map((operation) => (
                  <article key={`${operation.method}-${operation.path}`} className={styles.operation}>
                    <div className={styles.operationHeading}>
                      <span className={`${styles.method} ${styles[operation.method] ?? ""}`}>{operation.method.toUpperCase()}</span>
                      <code>{operation.path}</code>
                      <span className={operation["x-implementation-status"] === "live" ? styles.live : styles.proposed}>
                        {operation["x-implementation-status"] === "live" ? "LIVE" : "PROPOSED"}
                      </span>
                    </div>
                    <h3>{operation.summary}</h3>
                    {operation.description && <p>{operation.description}</p>}
                    <div className={styles.responses}>
                      <strong>RESPONSES</strong>
                      {Object.keys(operation.responses).map((status) => <span key={status}>{status}</span>)}
                    </div>
                    <details>
                      <summary>View request and response contract</summary>
                      <JsonBlock value={{ parameters: operation.parameters ?? [], requestBody: operation.requestBody ?? null, responses: operation.responses }} />
                    </details>
                  </article>
                ))}
              </section>
            );
          })}

          <section id="schemas" className={styles.section}>
            <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>REFERENCE</span><h2>Shared schemas</h2></div><span>{Object.keys(spec.components.schemas).length} schemas</span></div>
            <p className={styles.schemaIntro}>Responses use these reusable shapes. Money amounts are integer cents, and errors share one consistent envelope.</p>
            {Object.entries(spec.components.schemas).map(([name, schema]) => (
              <details className={styles.schema} key={name}>
                <summary>{name}</summary>
                <JsonBlock value={schema} />
              </details>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
