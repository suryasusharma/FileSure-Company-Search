interface ClearFiltersButtonProps {
  readonly onClick: () => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function ClearFiltersButton({
  onClick,
  disabled = false,
  className = '',
}: ClearFiltersButtonProps) {
  if (disabled) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-xs font-medium text-emerald-700 underline-offset-2 transition-colors hover:text-emerald-600 hover:underline focus-visible:outline-emerald-600 ${className}`}
    >
      Clear all filters
    </button>
  );
}
