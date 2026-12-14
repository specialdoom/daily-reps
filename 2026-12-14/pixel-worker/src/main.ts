const SIZE = 1024; // 1024 × 1024 × 4 bytes = 4 MiB per frame
const canvas = document.querySelector<HTMLCanvasElement>("#canvas")!;
const stats = document.querySelector<HTMLPreElement>("#stats")!;
const ctx = canvas.getContext("2d")!;
const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

// A synthetic image so the starter needs no assets.
let pixels: Uint8ClampedArray<ArrayBuffer> = new Uint8ClampedArray(SIZE * SIZE * 4);
for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const i = (y * SIZE + x) * 4;
    pixels[i] = (x / SIZE) * 255;
    pixels[i + 1] = (y / SIZE) * 255;
    pixels[i + 2] = 128;
    pixels[i + 3] = 255;
  }
}

function draw(p: Uint8ClampedArray<ArrayBuffer>): void {
  ctx.putImageData(new ImageData(p, SIZE, SIZE), 0, 0);
}
draw(pixels);

let started = 0;
function invert(): void {
  started = performance.now();
  // TODO
  worker.postMessage({ pixels });
}

worker.onmessage = (e: MessageEvent<{ pixels: Uint8ClampedArray<ArrayBuffer> }>) => {
  pixels = e.data.pixels;
  draw(pixels);
  stats.textContent = `round trip: ${(performance.now() - started).toFixed(1)} ms\nbuffer byteLength: ${pixels.buffer.byteLength}`;
};

document.querySelector("#invert")!.addEventListener("click", invert);
document.querySelector("#burst")!.addEventListener("click", () => {
  for (let i = 0; i < 5; i++) invert();
});
