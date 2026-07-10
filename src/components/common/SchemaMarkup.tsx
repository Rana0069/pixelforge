import { cn } from "@/lib/utils";

interface SchemaMarkupProps {
  schema: object | object[];
}

export function SchemaMarkup({ schema }: SchemaMarkupProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(Array.isArray(schema) ? schema : [schema], null, 0),
      }}
    />
  );
}

// ToolPageLayout — wraps every tool page with consistent structure
interface ToolPageLayoutProps {
  children: React.ReactNode;
  title: string;
  description: string;
  badge?: string;
  schema?: object | object[];
  breadcrumbs?: React.ReactNode;
  sidebar?: React.ReactNode;
  className?: string;
}

export function ToolPageLayout({
  children,
  title,
  description,
  badge,
  schema,
  breadcrumbs,
  sidebar,
  className,
}: ToolPageLayoutProps) {
  return (
    <article className={cn("min-h-screen pt-20", className)}>
      {schema && <SchemaMarkup schema={schema} />}

      {/* Page header */}
      <header className="container-px py-8 border-b border-white/5">
        {breadcrumbs}
        <div className="mt-4">
          {badge && (
            <span className="badge badge-purple mb-3 inline-flex">
              {badge}
            </span>
          )}
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{title}</h1>
          <p className="text-zinc-400 text-lg max-w-2xl">{description}</p>
        </div>
      </header>

      {/* Content */}
      <div className="container-px py-8">
        {sidebar ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">{children}</div>
            <aside className="lg:col-span-1" aria-label="Tool sidebar">
              {sidebar}
            </aside>
          </div>
        ) : (
          children
        )}
      </div>
    </article>
  );
}

// Section separator with glow
export function SectionDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-4", className)} aria-hidden="true">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
    </div>
  );
}
