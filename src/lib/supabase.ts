import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const OFFICIAL_LOGO_PATH =
  '/assets/aistudio/WhatsApp_Image_2026-11-09_at_7.00.47_PM_inspyrenet_bf162771.png';

export const DEFAULT_HERO_BANNER =
  '/src/assets/images/hero_efootball_stadium_1797061389008.jpg';

export const DEFAULT_CHAMPIONSHIP_POSTER =
  '/src/assets/images/poster_efootball_championship_1797061389621.jpg';

export const DEFAULT_KNOCKOUT_POSTER =
  '/src/assets/images/poster_efootball_knockout_1797061389900.jpg';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const isPlaceholderUrl =
  !supabaseUrl ||
  supabaseUrl.includes('your-project-id') ||
  !supabaseUrl.startsWith('http');

const isPlaceholderKey =
  !supabaseAnonKey ||
  supabaseAnonKey.includes('your-supabase-anon-key') ||
  supabaseAnonKey.length < 20;

export const isSupabaseConfigured = !isPlaceholderUrl && !isPlaceholderKey;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageUpload(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Only PNG, JPG, and WebP images are permitted.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Image file size must be 5 MB or smaller.';
  }
  return null;
}

export async function uploadImageToBucket(
  bucket: 'avatars' | 'payment-screenshots' | 'match-screenshots' | 'branding' | 'tournament-posters',
  folder: string,
  file: File
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  const validationError = validateImageUpload(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const safeExt = ['png', 'jpg', 'jpeg', 'webp'].includes(ext) ? ext : 'png';
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
}

export function sanitizeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function isRealAssetUrl(url: string | null | undefined): string | null {
  const safe = sanitizeExternalUrl(url);
  if (!safe) return null;
  if (safe.startsWith('/src/assets/images/')) return null;
  return safe;
}
