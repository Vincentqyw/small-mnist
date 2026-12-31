<div align="center">

# sMNIST · 154-Byte Neural Network Lab

**An interactive browser lab for a 3-line, 154-byte NumPy MNIST classifier**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-smnist.cloud.run-10B981?style=flat-square&logo=googlecloud&logoColor=white)](https://smnist.cloud.run)
[![Source Size](https://img.shields.io/badge/Model%20Code-154%20Bytes%20(3%20Lines)-3B82F6?style=flat-square)](https://x.com/MilesCranmer/status/2137236204248764563)
[![MNIST Accuracy](https://img.shields.io/badge/MNIST%2010k%20Accuracy-95.11%25-60A5FA?style=flat-square)](#4-full-10000-image-mnist-test-benchmark)
[![Client-Side Engine](https://img.shields.io/badge/Inference-100%25%20Browser%20JS-181B22?style=flat-square)](#run-locally)

[Live Demo](https://smnist.cloud.run) · [How It Works](#how-154-bytes-classify-handwritten-digits) · [Features](#features--visual-walkthrough) · [Run Locally](#run-locally) · [Deployment](#deployment)

</div>

---

![sMNIST 154-Byte Neural Network Lab Overview](docs/lab-overview.png)

> **sMNIST** brings [Miles Cranmer's 154-byte MNIST classifier](https://x.com/MilesCranmer/status/2137236204248764563) into a real-time, zero-backend interactive web lab. It faithfully reproduces `np.gradient`, 4D `fft.irfftn`, and signed 64-bit integer overflow (`BigInt.asIntN(64, ...)`) directly in JavaScript, letting you draw digits and trace every harmonic feature and vote in milliseconds.

---

## How 154 Bytes Classify Handwritten Digits

The entire classifier fits in **3 lines and exactly 154 bytes** of NumPy:

```python
from numpy import*
d=gradient
p=argmin([*b"+0GZe1hI-YUmra./_J&UyWxx=xq3f+2_e|#p&fw&0 &SsG-R.b%]Ho@9P"]**c_[11:21]@fft.irfftn(X*d(d(X))).T[:,:3].flat[:57])
```

Each forward pass runs through five deterministic stages:

```mermaid
flowchart LR
    A["28x28 Input X<br/>(MNIST Center-of-Mass)"] --> B["2nd-Order Curvature<br/>X * d(d(X))<br/>Shape (3, 2, 28, 28)"]
    B --> C["4D Inverse Real FFT<br/>fft.irfftn(...)<br/>Shape (3, 2, 28, 54)"]
    C --> D["Low-Freq Slice<br/>.T[:,:3].flat[:57]<br/>57-dim Vector f"]
    E["57 ASCII Bytes<br/>Raised to Powers 11..20<br/>Signed int64 Overflow"] --> F["10x57 Weight Matrix W<br/>570 int64 Weights"]
    D --> G["Linear Scoring<br/>argmin(W @ f)"]
    F --> G
    G --> H["Predicted Digit 0-9<br/>(Lowest Score Wins)"]
```

| Stage | Expression | What It Does |
| :--- | :--- | :--- |
| **1. Curvature Extraction** | `X*d(d(X))` | Applies `np.gradient` twice to capture 2nd-order stroke curvature across axes, then multiplies by `X` to suppress empty background noise, yielding a `(3, 2, 28, 28)` tensor. |
| **2. Harmonic Spectrum** | `fft.irfftn(...).T[:,:3].flat[:57]` | Computes the 4D inverse real FFT to obtain a `(3, 2, 28, 54)` spatial-frequency spectrum, then slices and flattens **57** low-frequency features `f`. |
| **3. Overflow Weight Unpacking** | `[*b"..."]**c_[11:21]` | Raises 57 ASCII bytes to exponents `11..20`, intentionally overflowing 64-bit signed integers (`int64`) to deterministically unpack 57 bytes into a `10 x 57` weight matrix `W` (570 weights). |
| **4. Classification** | `argmin(W @ f)` | Multiplies `W` by `f` and selects the digit (`0–9`) with the **lowest (most negative)** linear score as the prediction. |

---

## Features & Visual Walkthrough

### 1. Real-Time Network Stage & Model Tensor Preview
- **Sub-10ms Client-Side Inference**: Draw freely on the `28×28` canvas, trigger built-in `0–9` presets, or drag-and-drop / upload PNG, JPEG, or WebP images (with automatic inversion for light backgrounds and dark-ink transparent PNGs).
- **Live Model Tensor `X` Preview**: View the exact `28×28` normalized tensor entering `d(d(X))` right below the pad, complete with a Center-of-Mass (`CoM`) indicator. Toggle **MNIST Center** on/off to see how centering transforms accuracy on off-center strokes.
- **Interactive Bezier Signal Flow**: Switch between **Signals (`-W·f`)** and **Weights (`W`)** modes, adjust visible Top-K features (`6 / 8 / 10 / 12 / 14`), and hover any feature or output digit to isolate its connected pathways.

### 2. Feature Patch Inspector & Per-Digit Vote Breakdown

Click any receptive-field patch in the network stage — or click any cell in the `10×57` weight matrix — to open the **Feature Patch Inspector**:

![Feature Patch Inspector Modal with 28x28 Overlay and Digit Votes](docs/feature-inspector.png)

- **Three Visual Modes**: Inspect each `28×28` spatial-frequency filter in **Basis**, **Overlay** (composited with your current stroke), or **Product** (`B · X`) mode, with toggleable pixel grid and smoothing.
- **Live Pixel Probe**: Hover any pixel on the zoomed `28×28` patch to inspect exact `(row, col)`, basis `B`, input `X`, and product `B·X` values.
- **Diverging Digit Votes (`-w[d, j] · f[j]`)**: Blue/emerald bars extending right push a digit toward winning `argmin(W @ f)`, while red bars extending left push against it. Hover any bar to read the exact 64-bit `BigInt` overflow weight.

### 3. Interactive 154-Byte Code Dissector & Full 10×57 Overflow Matrix

![154-Byte Source Code Dissector and Full 10x57 Overflow Weight Matrix](docs/code-and-matrix.png)

- **Code-to-Graph Linking**: Hover or click `argmin`, `[*b"..."]**c_[11:21]`, `fft.irfftn`, or `d(d(X))` to illuminate its corresponding column in the live network graph and copy the exact 154-byte Python code in one click.
- **Full `10×57` Overflow Weight Matrix**: Blue markers along the top header highlight the currently active Top-K feature columns, while an emerald border frames the predicted winning digit row. Hover any cell for its exact `BigInt` value, or click to jump directly into Feature `#j`.
- **Bilingual Interface (`EN` / `ZH`)**: Toggle languages anytime from the top bar (persisted in `localStorage`, or via `?lang=en` / `?lang=zh`).

### 4. Full 10,000-Image MNIST Test Benchmark

Evaluate the **entire official 10,000-image MNIST test split (`t10k`)** live inside your browser using a mathematically exact pruned 4D `irfftn` engine (max error `< 1e-17` vs. full 4D IDFT, evaluating all 10,000 digits in **~0.4 seconds** of pure JavaScript CPU compute):

![Full 10,000 MNIST Benchmark Results (95.11% Accuracy, 10x10 Confusion Matrix, Misclassified Gallery)](docs/benchmark-results.png)

- **Real-Time Progress & Live Sample Ticker**: Streams the compact `1.53 MB` gzipped official test split (`data/mnist-t10k.bin.gz`), decompresses natively with `DecompressionStream('gzip')`, and sweeps smoothly from `0` to `10,000` with live running accuracy and a `28×28` sample ticker.
- **Official Benchmark Metrics**: Reproduces **`95.11%` accuracy (`9,511 / 10,000` correct, `489` errors)** with throughput (`img/s`), average latency (`ms/img`), and per-digit accuracy bars (`0–9`).
- **Interactive `10×10` Confusion Matrix & Sample Gallery**: Click any diagonal cell to browse correctly classified samples (e.g., `True 1 → Pred 1`), or click any off-diagonal cell / digit bar (such as `True 7 → Pred 2`, revealing European crossed `7`s) to filter mistakes — then click any thumbnail to load that exact official MNIST test image onto the drawing pad above.

### Keyboard Shortcuts

| Key | Action |
| :---: | :--- |
| `0` – `9` | Load preset handwritten digit `0` through `9` |
| `Z` / `Ctrl+Z` / `Cmd+Z` | Undo last stroke, clear, upload, or preset change |
| `C` | Clear drawing pad and reset state |
| `←` / `→` | Step to previous / next feature inside the Inspector Modal |
| `Esc` | Close the Feature Inspector Modal |

---

## Project Structure

```text
small-mnist/
├── index.html               # Self-contained web app (UI + fast exact 4D irfftn engine + benchmark)
├── server.js                # Zero-dependency Node.js static server (security headers + /healthz)
├── package.json             # Start script (npm start)
├── .gcloudignore            # Excludes docs/, README.md, and .git/ from Cloud Run uploads
├── data/
│   └── mnist-t10k.bin.gz    # Official 10,000-image MNIST test split (1.53 MB gzipped binary)
├── docs/                    # High-DPI documentation screenshots
│   ├── lab-overview.png
│   ├── feature-inspector.png
│   ├── code-and-matrix.png
│   └── benchmark-results.png
└── README.md
```

---

## Run Locally

Zero build steps and zero npm dependencies — requires **Node.js 18+** (or open `index.html` with any static file server):

```bash
git clone https://github.com/Vincentqyw/small-mnist.git
cd small-mnist
npm start
# Open http://localhost:8080
```

The server listens on `process.env.PORT || 8080` and exposes `GET /healthz` for health checks.

---

## Deployment

Hosted live on **Google Cloud Run (Starter Tier)**:

| Property | Value |
| :--- | :--- |
| **Live URL** | https://smnist.cloud.run |
| **Default Cloud Run URL** | https://smnist-19095510683.us-west1.run.app |
| **GCP Project** | `esoteric-granite-z3zd3` |
| **Region** | `us-west1` |
| **Service Name** | `smnist` |
| **Runtime** | Node.js 22 (`--no-build` source upload, no Dockerfile, `max-instances=1`) |

To deploy updates manually from the repository root:

```bash
CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy smnist \
  --project=esoteric-granite-z3zd3 \
  --region=us-west1 \
  --source . \
  --no-build \
  --base-image=nodejs22 \
  --run-upload \
  --allow-unauthenticated \
  --labels=managed-by=antigravity \
  --max=1 \
  --no-cpu-boost \
  --quiet
```

Because `smnist.cloud.run` is already mapped to the `smnist` service, new revisions automatically serve on the custom domain.

---

## Credits

- Original 154-byte 3-line NumPy MNIST classifier and overflow weight string by [Miles Cranmer](https://x.com/MilesCranmer/status/2137236204248764563).
- Repository: [Vincentqyw/small-mnist](https://github.com/Vincentqyw/small-mnist).
