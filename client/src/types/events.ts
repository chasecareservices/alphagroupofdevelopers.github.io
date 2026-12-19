export interface GalleryPhoto {
  src: string;
  thumb: string;
  width: number;
  height: number;
  alt: string;
}

export interface EventGroup {
  id: string;
  title: string;
  detail: string;
  summary: string;
  photos: GalleryPhoto[];
}
