// Form coach: the Ask coach's search model runs here, in the background, so the screen never freezes.
// It turns text into numbers for matching. Nothing typed into the app is sent anywhere: the only network
// requests are the one-time downloads of the library and the model files, which are then kept on the phone.
const TFJS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
const MODEL = 'Xenova/all-MiniLM-L6-v2';
let pipeP = null;
function load() {
  if (pipeP) return pipeP;
  pipeP = (async () => {
    const T = await import(TFJS);
    T.env.allowLocalModels = false;
    T.env.useBrowserCache = true;
    // GitHub Pages can't turn on the browser setting that multi-threading needs, so use one thread
    if (T.env.backends?.onnx?.wasm) T.env.backends.onnx.wasm.numThreads = 1;
    return T.pipeline('feature-extraction', MODEL, {
      dtype: 'q8', device: 'wasm',
      progress_callback: p => postMessage({ t: 'prog', p: { status: p.status, file: p.file, loaded: p.loaded, total: p.total } })
    });
  })();
  pipeP.catch(() => { pipeP = null; });
  return pipeP;
}
self.onmessage = async e => {
  const m = e.data || {};
  try {
    if (m.t === 'load') { await load(); postMessage({ t: 'ready', id: m.id }); }
    else if (m.t === 'embed') {
      const ex = await load();
      const out = await ex(m.texts, { pooling: 'mean', normalize: true });
      const dim = out.dims[out.dims.length - 1], data = new Float32Array(out.data);
      postMessage({ t: 'vecs', id: m.id, dim, data }, [data.buffer]);
    }
  } catch (err) { postMessage({ t: 'err', id: m.id, msg: String((err && err.message) || err) }); }
};
