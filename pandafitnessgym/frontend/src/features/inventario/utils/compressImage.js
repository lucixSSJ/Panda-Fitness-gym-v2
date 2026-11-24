/**
 * Redimensiona y comprime una imagen en el navegador a formato WebP (máx. 900px)
 * antes de enviarla al backend. Si falla o el archivo resultante no es más ligero,
 * devuelve el archivo original sin interrumpir el flujo.
 */
export async function compressProductImage(file, { maxDimension = 900, quality = 0.82 } = {}) {
    if (!file || typeof window === 'undefined' || !file.type?.startsWith('image/')) {
        return file;
    }

    // Si ya es una imagen liviana (< 120 KB), evita trabajo innecesario
    if (file.size <= 120 * 1024 && (file.type === 'image/webp' || file.type === 'image/jpeg')) {
        return file;
    }

    let objectUrl = null;
    try {
        objectUrl = URL.createObjectURL(file);
        const img = await loadImage(objectUrl);

        let { naturalWidth: width, naturalHeight: height } = img;
        if (width > maxDimension || height > maxDimension) {
            if (width >= height) {
                height = Math.round((height * maxDimension) / width);
                width = maxDimension;
            } else {
                width = Math.round((width * maxDimension) / height);
                height = maxDimension;
            }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return file;

        ctx.drawImage(img, 0, 0, width, height);

        const blob = await new Promise((resolve) =>
            canvas.toBlob(resolve, 'image/webp', quality)
        );

        if (!blob || blob.size >= file.size) {
            return file;
        }

        const baseName = file.name.replace(/\.[^.]+$/, '') || 'producto';
        return new File([blob], `${baseName}.webp`, {
            type: 'image/webp',
            lastModified: Date.now()
        });
    } catch {
        return file;
    } finally {
        if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
        }
    }
}

function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}
