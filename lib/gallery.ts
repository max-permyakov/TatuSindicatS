export type Photo = {
  image: string;
  title: string;
  groups: string[];
  style?: string;
  slug?: string;
  likes?: number;
};

export function photoSlug(photo: Photo) {
  return photo.slug || "foto-" + (photo.image.split("/").at(-1) || photo.image);
}

export function studioPhotoLikes(photo: Photo) {
  return photo.likes ?? 0;
}
