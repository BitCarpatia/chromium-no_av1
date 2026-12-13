(() => {
  "use strict";

  const GUARD = Symbol.for("bitcarpatia.chromium_no_av1.applied");
  if (globalThis[GUARD]) return;
  globalThis[GUARD] = true;

  const AV1_RE = /\b(?:av01(?:\.[0-9A-Za-z]+)*|av99|av1x)\b|\/av1x?\b|codecs\s*=\s*["']?[^"';]*\bav1\b/i;

  function isAv1Type(type) {
    return typeof type === "string" && AV1_RE.test(type);
  }

  if (typeof HTMLMediaElement !== "undefined" && HTMLMediaElement.prototype && typeof HTMLMediaElement.prototype.canPlayType === "function") {
    const origCanPlayType = HTMLMediaElement.prototype.canPlayType;
    HTMLMediaElement.prototype.canPlayType = function canPlayType(type) {
      if (isAv1Type(type)) return "";
      return origCanPlayType.call(this, type);
    };
  }

  for (const clsName of ["MediaSource", "ManagedMediaSource"]) {
    const Cls = globalThis[clsName];
    if (Cls && typeof Cls.isTypeSupported === "function") {
      const origIsTypeSupported = Cls.isTypeSupported;
      Cls.isTypeSupported = function isTypeSupported(type) {
        if (isAv1Type(type)) return false;
        return origIsTypeSupported.call(Cls, type);
      };
    }
  }

  if (typeof MediaCapabilities !== "undefined" && MediaCapabilities.prototype && typeof MediaCapabilities.prototype.decodingInfo === "function") {
    const origDecodingInfo = MediaCapabilities.prototype.decodingInfo;
    MediaCapabilities.prototype.decodingInfo = function decodingInfo(config) {
      if (config && config.video && isAv1Type(config.video.contentType)) {
        const result = {
          supported: false,
          smooth: false,
          powerEfficient: false,
        };
        if ("keySystemConfiguration" in config) {
          result.keySystemAccess = null;
        }
        return Promise.resolve(result);
      }
      return origDecodingInfo.call(this, config);
    };
  }

  if (typeof Navigator !== "undefined" && Navigator.prototype && typeof Navigator.prototype.requestMediaKeySystemAccess === "function") {
    const origRequestMKSA = Navigator.prototype.requestMediaKeySystemAccess;
    Navigator.prototype.requestMediaKeySystemAccess = function requestMediaKeySystemAccess(keySystem, supportedConfigurations) {
      if (supportedConfigurations && typeof supportedConfigurations[Symbol.iterator] === "function") {
        const filteredConfigs = [];
        for (const cfg of supportedConfigurations) {
          if (!cfg || typeof cfg !== "object") {
            filteredConfigs.push(cfg);
            continue;
          }
          if (Array.isArray(cfg.videoCapabilities) && cfg.videoCapabilities.length > 0) {
            const kept = cfg.videoCapabilities.filter((cap) => !(cap && isAv1Type(cap.contentType)));
            if (kept.length === 0) {
              continue;
            }
            filteredConfigs.push({ ...cfg, videoCapabilities: kept });
          } else {
            filteredConfigs.push(cfg);
          }
        }
        if (filteredConfigs.length === 0) {
          return Promise.reject(
            new DOMException(
              "Unsupported keySystem or supportedConfigurations.",
              "NotSupportedError"
            )
          );
        }
        return origRequestMKSA.call(this, keySystem, filteredConfigs);
      }
      return origRequestMKSA.call(this, keySystem, supportedConfigurations);
    };
  }

  if (typeof VideoDecoder !== "undefined" && typeof VideoDecoder.isConfigSupported === "function") {
    const origVideoDecoderSupported = VideoDecoder.isConfigSupported;
    VideoDecoder.isConfigSupported = function isConfigSupported(config) {
      if (config && isAv1Type(config.codec)) {
        return Promise.resolve({
          supported: false,
          config: { ...config },
        });
      }
      return origVideoDecoderSupported.call(VideoDecoder, config);
    };
  }

  for (const rtcName of ["RTCRtpReceiver", "RTCRtpSender"]) {
    const RtcCls = globalThis[rtcName];
    if (RtcCls && typeof RtcCls.getCapabilities === "function") {
      const origGetCapabilities = RtcCls.getCapabilities;
      RtcCls.getCapabilities = function getCapabilities(kind) {
        const caps = origGetCapabilities.call(RtcCls, kind);
        if (!caps || kind !== "video" || !Array.isArray(caps.codecs)) {
          return caps;
        }
        return {
          ...caps,
          codecs: caps.codecs.filter((codec) => !(codec && isAv1Type(codec.mimeType))),
        };
      };
    }
  }
})();
