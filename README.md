# chromium-no_av1

Lightweight Manifest V3 extension for Chromium-based browsers (Vivaldi, Chromium, Chrome, Brave, Edge) that hides AV1 (`av01`) codec support so video platforms negotiate hardware-friendly codecs like **VP9** or **H.264** instead of falling back to CPU `dav1d` decoding on older GPUs.

## Why?

Older GPUs without hardware AV1 decode (e.g. Intel Kaby Lake / Coffee Lake iGPUs, NVIDIA Pascal / Turing) can decode **VP9** and **H.264** cleanly on fixed-function media hardware, whereas modern Chromium builds no longer expose a simple flag to disable software AV1 decoding.

## What it hooks (`MAIN` world at `document_start`)

* `HTMLMediaElement.prototype.canPlayType`
* `MediaSource.isTypeSupported` and `ManagedMediaSource.isTypeSupported`
* `MediaCapabilities.prototype.decodingInfo`
* `Navigator.prototype.requestMediaKeySystemAccess` (filters AV1 entries from DRM `videoCapabilities`)
* `VideoDecoder.isConfigSupported` (WebCodecs)
* `RTCRtpReceiver.getCapabilities` and `RTCRtpSender.getCapabilities` (WebRTC `video/AV1`)

## Installation

### Quick Install Script (Linux / macOS)

```bash
git clone https://github.com/BitCarpatia/chromium-no_av1.git
cd chromium-no_av1
chmod +x install.sh
./install.sh
```

`install.sh` copies only `manifest.json` and `block_av1.js` into `~/.local/share/chromium-no_av1` (or `$XDG_DATA_HOME/chromium-no_av1`), copies the path to your clipboard if available, and prints the load step.

*(Modern Chrome 137+ removed `--load-extension` and browsers block silent local sideloading, so one click via **Load unpacked** is required unless distributed via the Chrome Web Store.)*

### Manual Installation (Any OS)

1. Download/clone this repository (or unzip a release) and keep the folder on disk.
2. Open your browser's extensions page (`vivaldi://extensions`, `chrome://extensions`, `brave://extensions`, or `edge://extensions`).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the folder containing `manifest.json`.

*(Note: If you package this extension for the Chrome Web Store later, add `icons` PNG assets and reference them in `manifest.json`.)*

## License

MIT — see [LICENSE](LICENSE).
