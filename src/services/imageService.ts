// Image Service Abstraction for Free Image Hosting & Client-side Optimization

export interface ImageUploadResult {
  url: string
  publicId?: string
  width?: number
  height?: number
  format?: string
}

export interface ImageOptimizationOptions {
  maxWidth?: number
  maxHeight?: number
  quality?: number
  format?: 'image/webp' | 'image/jpeg'
}

/**
 * Optimizes an image file on the client using HTML5 Canvas.
 * Compresses and scales large images to save bandwidth and storage.
 */
export async function optimizeImage(
  file: File,
  options: ImageOptimizationOptions = {}
): Promise<{ blob: Blob; dataUrl: string; width: number; height: number }> {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    quality = 0.85,
    format = 'image/webp',
  } = options

  return new Promise((resolve, reject) => {
    const img = new Image()
    const reader = new FileReader()

    reader.onload = (e) => {
      img.src = e.target?.result as string
    }

    reader.onerror = (err) => reject(err)

    img.onload = () => {
      let width = img.width
      let height = img.height

      // Calculate proportional dimensions
      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width)
          width = maxWidth
        } else {
          width = Math.round((width * maxHeight) / height)
          height = maxHeight
        }
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        return reject(new Error('Canvas 2D context not available'))
      }

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, width, height)

      // Try preferred format (webp), fallback to jpeg if not supported
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            return reject(new Error('Canvas toBlob failed'))
          }
          const dataUrl = canvas.toDataURL(format, quality)
          resolve({ blob, dataUrl, width, height })
        },
        format,
        quality
      )
    }

    img.onerror = (err) => reject(err)
    reader.readAsDataURL(file)
  })
}

/**
 * Uploads an image using the configured image provider.
 * Supports Cloudinary Unsigned Upload API or external endpoint.
 * If not configured, returns instructions to paste an existing URL.
 */
export async function uploadImage(file: File): Promise<ImageUploadResult> {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

  // 1. Optimize image locally first
  const { blob, width, height } = await optimizeImage(file)

  // 2. If Cloudinary Unsigned Upload is configured:
  if (cloudName && uploadPreset) {
    const formData = new FormData()
    formData.append('file', blob)
    formData.append('upload_preset', uploadPreset)

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    )

    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.message || 'Image upload failed to Cloudinary')
    }

    const data = await response.json()
    return {
      url: data.secure_url,
      publicId: data.public_id,
      width: data.width || width,
      height: data.height || height,
      format: data.format,
    }
  }

  // 3. Fallback: If no external cloud provider is configured, we provide the optimized data URL or ask for URL
  // We can convert the small optimized image to an inline Data URI if below 150KB, or instruct user
  if (blob.size < 150 * 1024) {
    const { dataUrl } = await optimizeImage(file, { maxWidth: 800, quality: 0.75 })
    return {
      url: dataUrl,
      width,
      height,
    }
  }

  throw new Error(
    'No external image upload provider configured (e.g. Cloudinary). Please paste a direct image URL (from ImgBB, Unsplash, GitHub, or your CDN) instead.'
  )
}

/**
 * Validates whether an image URL is accessible and loads properly.
 */
export async function validateImageUrl(url: string): Promise<boolean> {
  if (!url || typeof url !== 'string') return false
  if (url.startsWith('data:image/')) return true

  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = url
  })
}
