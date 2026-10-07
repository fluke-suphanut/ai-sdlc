"use client";

import { useState } from "react";
import { QuantitySelector } from "../../components/QuantitySelector";

export function QuantityDemo() {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="ds-quantity-demo">
      <QuantitySelector value={quantity} onChange={setQuantity} label="Example product quantity" />
      <p>Choose 1–10 items. The controls stop at each limit.</p>
    </div>
  );
}
