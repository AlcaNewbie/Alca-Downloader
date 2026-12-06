import type { PlatformCategory, PlatformDefinition } from '../types/media.ts';

export const PLATFORMS: PlatformDefinition[] = [
  {
    id: 'pinedrama',
    name: 'PineDrama',
    category: 'Video',
    domains: ['shortdrama.tiktok.com', 'pinedrama.com'],
    exampleUrl: 'https://shortdrama.tiktok.com/watch/example',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    category: 'Video',
    domains: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
    exampleUrl: 'https://www.tiktok.com/@username/video/7300000000000000000',
  },
  {
    id: 'douyin',
    name: 'Douyin',
    category: 'Video',
    domains: ['douyin.com', 'v.douyin.com', 'iesdouyin.com'],
    exampleUrl: 'https://v.douyin.com/example/',
  },
  {
    id: 'kuaishou',
    name: 'Kuaishou',
    category: 'Video',
    domains: ['kuaishou.com', 'kwai.com'],
    exampleUrl: 'https://www.kuaishou.com/short-video/example',
  },
  {
    id: 'snackvideo',
    name: 'SnackVideo',
    category: 'Video',
    domains: ['snackvideo.com', 'sck.io'],
    exampleUrl: 'https://www.snackvideo.com/@username/video/123456789',
  },
  {
    id: 'rednote',
    name: 'RedNote',
    category: 'Social',
    domains: ['xiaohongshu.com', 'rednote.com', 'xhslink.com'],
    exampleUrl: 'https://www.xiaohongshu.com/explore/000000000000000000000000',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'Video',
    domains: ['youtube.com', 'youtu.be', 'm.youtube.com', 'music.youtube.com'],
    exampleUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'Social',
    domains: ['instagram.com', 'instagr.am', 'ig.me'],
    exampleUrl: 'https://www.instagram.com/reel/C0000000000/',
  },
  {
    id: 'x',
    name: 'X',
    category: 'Social',
    domains: ['x.com', 'twitter.com', 't.co'],
    exampleUrl: 'https://x.com/username/status/1700000000000000000',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    category: 'Social',
    domains: ['facebook.com', 'fb.watch', 'fb.com'],
    exampleUrl: 'https://www.facebook.com/watch/?v=100000000000000',
  },
  {
    id: 'threads',
    name: 'Threads',
    category: 'Social',
    domains: ['threads.net', 'threads.com'],
    exampleUrl: 'https://www.threads.net/@username/post/C0000000000',
  },
  {
    id: 'bluesky',
    name: 'Bluesky',
    category: 'Social',
    domains: ['bsky.app', 'bsky.social'],
    exampleUrl: 'https://bsky.app/profile/bsky.app/post/3k000000000',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    category: 'Social',
    domains: ['reddit.com', 'redd.it'],
    exampleUrl: 'https://www.reddit.com/r/videos/comments/example/',
  },
  {
    id: 'capcut',
    name: 'CapCut',
    category: 'Video',
    domains: ['capcut.com'],
    exampleUrl: 'https://www.capcut.com/t/Zs0000000/',
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    category: 'Social',
    domains: ['snapchat.com', 't.snapchat.com'],
    exampleUrl: 'https://www.snapchat.com/spotlight/example',
  },
  {
    id: 'twitch',
    name: 'Twitch',
    category: 'Video',
    domains: ['twitch.tv', 'clips.twitch.tv'],
    exampleUrl: 'https://clips.twitch.tv/ExampleClipSlug',
  },
  {
    id: 'bilibili',
    name: 'Bilibili',
    category: 'Video',
    domains: ['bilibili.com', 'bilibili.tv', 'b23.tv', 'bili.im'],
    exampleUrl: 'https://www.bilibili.com/video/BV1xx411c7mD',
  },
  {
    id: 'dailymotion',
    name: 'Dailymotion',
    category: 'Video',
    domains: ['dailymotion.com', 'dai.ly'],
    exampleUrl: 'https://www.dailymotion.com/video/x800000',
  },
  {
    id: 'lahelu',
    name: 'Lahelu',
    category: 'Social',
    domains: ['lahelu.com'],
    exampleUrl: 'https://lahelu.com/post/example',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'Audio',
    domains: ['spotify.com', 'open.spotify.com', 'spoti.fi'],
    exampleUrl: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT',
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    category: 'Audio',
    domains: ['soundcloud.com', 'on.soundcloud.com'],
    exampleUrl: 'https://soundcloud.com/artist/track-name',
  },
  {
    id: 'apple-music',
    name: 'Apple Music',
    category: 'Audio',
    domains: ['music.apple.com', 'apple.co'],
    exampleUrl: 'https://music.apple.com/us/album/example/1000000000',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    category: 'Image',
    domains: ['pinterest.com', 'pin.it', 'pinterest.co.uk'],
    exampleUrl: 'https://www.pinterest.com/pin/100000000000000000/',
  },
  {
    id: 'deviantart',
    name: 'DeviantArt',
    category: 'Image',
    domains: ['deviantart.com'],
    exampleUrl: 'https://www.deviantart.com/artist/art/Artwork-100000000',
  },
  {
    id: 'pixiv',
    name: 'Pixiv',
    category: 'Image',
    domains: ['pixiv.net'],
    exampleUrl: 'https://www.pixiv.net/en/artworks/100000000',
  },
  {
    id: 'mangadex',
    name: 'MangaDex',
    category: 'Image',
    domains: ['mangadex.org'],
    exampleUrl: 'https://mangadex.org/chapter/00000000-0000-0000-0000-000000000000',
  },
  {
    id: 'imgur',
    name: 'Imgur',
    category: 'Image',
    domains: ['imgur.com', 'i.imgur.com'],
    exampleUrl: 'https://imgur.com/gallery/example',
  },
];

export const PLATFORM_CATEGORIES: ('All' | PlatformCategory)[] = [
  'All',
  'Video',
  'Social',
  'Audio',
  'Image',
];

export function detectPlatform(rawUrl: string): PlatformDefinition | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return null;
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  // Check PineDrama subdomain before generic tiktok.com
  for (const platform of PLATFORMS) {
    for (const domain of platform.domains) {
      const normalizedDomain = domain.toLowerCase().replace(/^www\./, '');
      if (host === normalizedDomain || host.endsWith(`.${normalizedDomain}`)) {
        return platform;
      }
    }
  }

  return null;
}

export function normalizeUrlInput(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed) && /^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}
