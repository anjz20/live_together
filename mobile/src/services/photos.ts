import { launchImageLibrary } from 'react-native-image-picker';
import { api } from './api';

export interface Photo {
  uri: string;
  name: string;
  type: string;
}

/** Opens the gallery. Resolves to null when nothing was chosen. */
export async function pickPhoto(): Promise<Photo | null> {
  const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8, maxWidth: 1800, maxHeight: 1800 });
  const asset = result.assets?.[0];
  if (!asset?.uri) return null;
  const type = asset.type ?? 'image/jpeg';
  return { uri: asset.uri, type, name: asset.fileName ?? `photo.${type.split('/')[1] ?? 'jpg'}` };
}

/** Sends a form with an optional photo, and returns the server's `data`. */
export async function postForm(path: string, fields: Record<string, string | undefined>, photo?: { field: string; file: Photo } | null): Promise<any> {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined) form.append(key, value);
  });
  if (photo) form.append(photo.field, photo.file as any);
  const res = await api.post(path, form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60_000 });
  return res.data.data;
}
