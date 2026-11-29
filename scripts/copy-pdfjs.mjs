// Copies third-party runtime assets from node_modules into public/ so they are served from our
// own origin instead of a CDN: a privacy tool should not fetch code from third parties.
//   public/pdfjs      character maps for CJK PDFs, standard fonts, wasm decoders
//   public/tesseract  OCR worker, wasm core and language data (the libraries default to jsdelivr)
//   public/ort        ONNX Runtime wasm for the detection model (gliner defaults to jsdelivr)
// Runs before dev and build.
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';

const nm = 'node_modules';
const copy = (from, to) => {
  if (!existsSync(from)) throw new Error(`copy-assets: missing ${from}`);
  cpSync(from, to, { recursive: true });
};

mkdirSync('public/pdfjs', { recursive: true });
for (const dir of ['cmaps', 'standard_fonts', 'wasm']) {
  if (existsSync(`${nm}/pdfjs-dist/${dir}`)) copy(`${nm}/pdfjs-dist/${dir}`, `public/pdfjs/${dir}`);
}

mkdirSync('public/tesseract/core', { recursive: true });
mkdirSync('public/tesseract/lang', { recursive: true });
copy(`${nm}/tesseract.js/dist/worker.min.js`, 'public/tesseract/worker.min.js');
// LSTM-only cores (the default engine); the worker picks one by the device's SIMD support.
for (const f of readdirSync(`${nm}/tesseract.js-core`).filter((n) => n.endsWith('-lstm.wasm.js'))) {
  copy(`${nm}/tesseract.js-core/${f}`, `public/tesseract/core/${f}`);
}
for (const lang of ['eng', 'chi_tra']) {
  copy(`${nm}/@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`, `public/tesseract/lang/${lang}.traineddata.gz`);
}

mkdirSync('public/ort', { recursive: true });
for (const f of readdirSync(`${nm}/onnxruntime-web/dist`).filter((n) => /^ort-wasm-simd-threaded(\.jsep)?\.(wasm|mjs)$/.test(n))) {
  copy(`${nm}/onnxruntime-web/dist/${f}`, `public/ort/${f}`);
}
