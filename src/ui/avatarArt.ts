import type { AvatarChoice } from "@/domain/entities/Avatar";
import { Avatar, Style } from "@dicebear/core";
import jonnaKids from "@dicebear/styles/jonna-kids.json";

type StyleDefinition = ConstructorParameters<typeof Style>[0];

let style: Style | null | undefined;

function getStyle(): Style | null {
  if (style === undefined) {
    try {
      style = new Style(jonnaKids as StyleDefinition);
    } catch (error) {
      if (__DEV__) console.warn("Could not load the avatar style", error);
      style = null;
    }
  }
  return style;
}

const MAX_CACHED = 200;

function remember<T>(cache: Map<string, T>, key: string, value: T): T {
  if (cache.size >= MAX_CACHED) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, value);
  return value;
}

const svgCache = new Map<string, string | null>();

export function avatarSvg(choice: AvatarChoice): string | null {
  const key = `${choice.style}:${choice.seed}`;
  const cached = svgCache.get(key);
  if (cached !== undefined) return cached;

  let svg: string | null = null;
  const loaded = getStyle();
  if (loaded) {
    try {
      svg = new Avatar(loaded, { seed: choice.seed }).toString();
    } catch (error) {
      if (__DEV__) console.warn("Could not draw an avatar", error);
    }
  }
  return remember(svgCache, key, svg);
}

const BASE64 =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let out = "";
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out +=
      BASE64[(n >> 18) & 63] +
      BASE64[(n >> 12) & 63] +
      BASE64[(n >> 6) & 63] +
      BASE64[n & 63];
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const n = bytes[i] << 16;
    out += BASE64[(n >> 18) & 63] + BASE64[(n >> 12) & 63] + "==";
  } else if (rest === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out +=
      BASE64[(n >> 18) & 63] +
      BASE64[(n >> 12) & 63] +
      BASE64[(n >> 6) & 63] +
      "=";
  }
  return out;
}

const uriCache = new Map<string, string | null>();

export function avatarUri(choice: AvatarChoice): string | null {
  const key = `${choice.style}:${choice.seed}`;
  const cached = uriCache.get(key);
  if (cached !== undefined) return cached;

  const svg = avatarSvg(choice);
  let uri: string | null = null;
  if (svg) {
    try {
      const lean = svg.replace(/<metadata[\s\S]*?<\/metadata>/, "");
      uri = `data:image/svg+xml;base64,${toBase64(lean)}`;
    } catch (error) {
      if (__DEV__) console.warn("Could not encode an avatar", error);
    }
  }
  return remember(uriCache, key, uri);
}

const BACKDROPS = ["#F4ECD6", "#E6EBF4", "#E3F2EA", "#F6E6EC", "#E8E4F6"];

export function avatarBackdrop(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return BACKDROPS[Math.abs(hash) % BACKDROPS.length];
}
