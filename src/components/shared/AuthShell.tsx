import type { ReactNode } from "react";

/** Shared visual frame only; authentication remains owned by each page. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="studio-auth">
      <div className="relative z-10 w-full max-w-6xl">
        <div className="mb-10 flex items-center gap-3 lg:mb-14">
          <div className="brand-mark h-10 w-10 text-xl" aria-hidden="true">9</div>
          <div>
            <p className="font-display text-xl font-extrabold tracking-tight">9FIT</p>
            <p className="studio-eyebrow text-[8px]">Smart training</p>
          </div>
        </div>
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <section className="hidden lg:block" aria-label="Método NINE">
            <p className="studio-eyebrow mb-5 text-primary">Método NINE / 9FIT</p>
            <h1 className="max-w-lg font-display text-5xl font-semibold leading-[1.12] tracking-tight">
              Precisão em<br />cada <span className="text-primary">treino.</span>
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Planejamento, acompanhamento e evolução.<br />Tudo conectado ao seu próximo movimento.
            </p>
            <div className="relative mt-8 h-44 overflow-hidden" aria-hidden="true">
              <div className="studio-auth-art absolute inset-0 min-h-0" />
              <div className="studio-orbit left-[45%] top-[125%] h-[300px] w-[300px]" />
              <span className="absolute bottom-1 left-0 font-mono text-[10px] tracking-[0.24em] text-muted-foreground">ESTRUTURA. INTENÇÃO. MOVIMENTO.</span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-3 border-t border-border/70 pt-5">
              {[
                { name: "Neural", color: "bg-neural" },
                { name: "Integration", color: "bg-integration" },
                { name: "Block 9", color: "bg-primary" },
                { name: "Reset", color: "bg-reset" },
              ].map((block, index) => (
                <div key={block.name}>
                  <div className="mb-2 flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${block.color}`} />
                    <span className="font-mono text-[10px] text-muted-foreground">0{index + 1}</span>
                  </div>
                  <p className="text-xs text-foreground">{block.name}</p>
                </div>
              ))}
            </div>
          </section>
          <div className="mx-auto w-full max-w-md">{children}</div>
        </div>
        <p className="mt-10 text-center font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground lg:mt-14 lg:text-left">
          9FIT · Inteligência aplicada ao movimento
        </p>
      </div>
    </main>
  );
}