import { mergeBusy } from "./mergeBusy.ts";

// The examples the previous author checked by eye. All of them look right.
console.log(mergeBusy([{ start: 540, end: 600 }, { start: 570, end: 630 }]));
console.log(mergeBusy([{ start: 780, end: 840 }, { start: 540, end: 600 }]));
console.log(mergeBusy([]));
