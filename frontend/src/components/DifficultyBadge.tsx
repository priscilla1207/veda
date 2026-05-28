import clsx from "clsx";

const config = {
  easy: { label: "Easy", className: "bg-green-100 text-green-700 border-green-200" },
  medium: { label: "Medium", className: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  hard: { label: "Hard", className: "bg-red-100 text-red-700 border-red-200" },
};

export function DifficultyBadge({ difficulty }: { difficulty: "easy" | "medium" | "hard" }) {
  const c = config[difficulty] || config.medium;
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
        c.className
      )}
    >
      {c.label}
    </span>
  );
}
