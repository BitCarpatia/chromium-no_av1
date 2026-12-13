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

## Manual Installation (Unpacked)

1. Open your browser's extensions page (`chrome://extensions` or `vivaldi://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this folder.

*(Note: If you package this extension for the Chrome Web Store later, add `icons` PNG assets and reference them in `manifest.json`.)*

## License

MIT — see [LICENSE](LICENSE).
