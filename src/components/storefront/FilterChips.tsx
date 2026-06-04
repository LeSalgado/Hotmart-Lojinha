"use client";

interface Props {
  categories: string[];
  active: string;
  onChange: (v: string) => void;
}

const FIXED = [
  { key: "mais-vendidos", label: "Mais vendidos" },
  { key: "lancamento", label: "Lançamentos" },
];

export default function FilterChips({ categories, active, onChange }: Props) {
  const chips = [
    { key: "todos", label: "Todos" },
    ...FIXED,
    ...categories.map((c) => ({ key: c, label: c.charAt(0).toUpperCase() + c.slice(1) })),
  ];

  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      {chips.map((chip) => {
        const isActive = active === chip.key;
        return (
          <button
            key={chip.key}
            onClick={() => onChange(chip.key)}
            className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap"
            style={
              isActive
                ? { background: "var(--color-accent)", color: "var(--color-bg)", fontFamily: "var(--font-body)" }
                : {
                    background: "transparent",
                    color: "var(--color-muted)",
                    border: "1px solid var(--color-border)",
                    fontFamily: "var(--font-body)",
                  }
            }
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
