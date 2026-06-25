import { supabase } from '../utils/supabase'

const SIGNED_URL_TTL = 60 * 60 * 24 * 7 // 7 days

export async function signedUrlForPath(bucket, storagePath) {
  if (!supabase || !storagePath) return null
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(storagePath, SIGNED_URL_TTL)
  if (error) throw error
  return data?.signedUrl || null
}

export async function hydrateRowImage(row, bucket) {
  if (!row?.storage_path) return row
  try {
    const signed = await signedUrlForPath(bucket, row.storage_path)
    if (signed) return { ...row, image_url: signed }
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn('[Bloom] Could not sign storage URL', bucket, row.storage_path, err)
    }
  }
  return row
}

export async function hydrateImageRows(rows, bucket) {
  if (!rows?.length) return rows || []
  return Promise.all(rows.map((row) => hydrateRowImage(row, bucket)))
}
