/** A half-open interval [start, end) in minutes since midnight, with start < end. */
export interface Slot {
  start: number;
  end: number;
}

export function mergeBusy(slots: Slot[]): Slot[] {
  const merged: Slot[] = [];

  for (const slot of slots.sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && slot.start < last.end) {
      last.end = slot.end;
    } else {
      merged.push(slot);
    }
  }

  return merged;
}
