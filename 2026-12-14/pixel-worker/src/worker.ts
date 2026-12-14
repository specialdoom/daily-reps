// Receives RGBA pixels, inverts the colour channels, sends them back.
self.onmessage = (e: MessageEvent<{ pixels: Uint8ClampedArray }>) => {
  const { pixels } = e.data;
  const out = new Uint8ClampedArray(pixels.length);
  for (let i = 0; i < pixels.length; i += 4) {
    out[i] = 255 - pixels[i];
    out[i + 1] = 255 - pixels[i + 1];
    out[i + 2] = 255 - pixels[i + 2];
    out[i + 3] = pixels[i + 3];
  }
  // TODO
  self.postMessage({ pixels: out });
};
