import { normalization }
from "../config/normalization.js";

import { mccRisk }
from "../config/mccRisk.js";

import { clamp }
from "../config/clamp.js";

export function vectorize(
  payload: any
): number[] {

  const date =
    new Date(
      payload.transaction.requested_at
    );

  const hour =
    date.getUTCHours();

  const day =
    (date.getUTCDay() + 6) % 7;

  let minutesLastTx = -1;
  let kmLastTx = -1;

  if (
    payload.last_transaction
  ) {

    const prev =
      new Date(
        payload.last_transaction.timestamp
      );

    minutesLastTx =
      clamp(
        (
          (date.getTime()
            - prev.getTime())
          / 60000
        ) /
        normalization.max_minutes
      );

    kmLastTx =
      clamp(
        payload.last_transaction
          .km_from_current
        /
        normalization.max_km
      );
  }

  return [

    clamp(
      payload.transaction.amount /
      normalization.max_amount
    ),

    clamp(
      payload.transaction.installments /
      normalization.max_installments
    ),

    clamp(
      (
        payload.transaction.amount /
        payload.customer.avg_amount
      ) /
      normalization.amount_vs_avg_ratio
    ),

    hour / 23,

    day / 6,

    minutesLastTx,

    kmLastTx,

    clamp(
      payload.terminal.km_from_home /
      normalization.max_km
    ),

    clamp(
      payload.customer.tx_count_24h /
      normalization.max_tx_count_24h
    ),

    payload.terminal.is_online
      ? 1
      : 0,

    payload.terminal.card_present
      ? 1
      : 0,

    payload.customer
      .known_merchants
      .includes(payload.merchant.id)
      ? 0
      : 1,

    mccRisk[
      payload.merchant.mcc
    ] ?? 0.5,

    clamp(
      payload.merchant.avg_amount /
      normalization.max_merchant_avg_amount
    )
  ];
}