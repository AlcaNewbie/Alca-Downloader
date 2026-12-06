export type PlatformCategory = 'Video' | 'Social' | 'Audio' | 'Image';

export interface PlatformDefinition {
  id: string;
  name: string;
  category: PlatformCategory;
  domains: string[];
  exampleUrl: string;
}

export interface MediaFormat {
  id: string;
  type: 'video' | 'audio' | 'image';
  quality: string;
  ext: string;
  size?: string;
  hasAudio?: boolean;
  noWatermark?: boolean;
  downloadUrl: string;
  filename?: string;
  sig?: string;
}

export interface MediaSlide {
  id: string;
  index: number;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
  ext: string;
  dimensions?: string;
  filename?: string;
  sig?: string;
}

export interface MediaStats {
  views?: string | number;
  likes?: string | number;
  comments?: string | number;
  shares?: string | number;
}

export interface MediaMusic {
  title?: string;
  author?: string;
  cover?: string;
  downloadUrl?: string;
}

export interface ResolvedMedia {
  platform: string;
  platformCategory?: PlatformCategory;
  title: string;
  author?: string;
  authorHandle?: string;
  thumbnail?: string;
  duration?: string | number;
  stats?: MediaStats;
  music?: MediaMusic;
  formats: MediaFormat[];
  slides: MediaSlide[];
  sourceUrl?: string;
}
