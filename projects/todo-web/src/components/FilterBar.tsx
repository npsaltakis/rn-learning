import type { todoFilterType } from "../types";

type FilterBarProps = {
  filter: todoFilterType;
  onChange: (filter: todoFilterType) => void;
};

const FILTERS: { value: todoFilterType; label: string }[] = [
  { value: "All", label: "Όλες" },
  { value: "Active", label: "Ενεργές" },
  { value: "Done", label: "Ολοκληρωμένες" },
];

const FilterBar = ({ filter, onChange }: FilterBarProps) => {
  return (
    <div className="filter-bar" role="group" aria-label="Φίλτρα">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          className={filter === f.value ? "active" : ""}
          aria-pressed={filter === f.value}
          onClick={() => onChange(f.value)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
};

export default FilterBar;
