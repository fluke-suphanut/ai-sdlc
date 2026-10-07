"use client";

import "./quantity-selector.css";

type QuantitySelectorProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
};

export function QuantitySelector({ value, onChange, min = 1, max = 10, label = "Quantity" }: QuantitySelectorProps) {
  return (
    <div className="nt-quantity" role="group" aria-label={label} data-quantity-selector>
      <button type="button" aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>−</button>
      <output aria-live="polite" aria-atomic="true" data-quantity-value>{value}</output>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>+</button>
    </div>
  );
}
