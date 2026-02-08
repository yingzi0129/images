/**
 * 图片压缩工具函数
 */

export interface ImageDimensions {
  width: number;
  height: number;
}

/**
 * 压缩图片
 * @param file 原始图片文件
 * @param quality 压缩质量 (1-100)
 * @returns 压缩后的 Blob
 */
export async function compressImage(
  file: File,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("无法获取 Canvas 上下文"));
          return;
        }

        canvas.width = img.width;
        canvas.height = img.height;

        ctx.drawImage(img, 0, 0);

        // 根据文件类型选择输出格式
        const mimeType = file.type === "image/png" ? "image/png" : "image/jpeg";

        // 将质量从 1-100 转换为 0.01-1.0
        const normalizedQuality = Math.max(0.01, Math.min(1, quality / 100));

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("图片压缩失败"));
            }
          },
          mimeType,
          normalizedQuality
        );
      };

      img.onerror = () => {
        reject(new Error("图片加载失败"));
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error("文件读取失败"));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * 获取图片尺寸
 * @param file 图片文件
 * @returns 图片的宽度和高度
 */
export async function getImageDimensions(
  file: File
): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        resolve({
          width: img.width,
          height: img.height,
        });
      };

      img.onerror = () => {
        reject(new Error("图片加载失败"));
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error("文件读取失败"));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * 格式化文件大小
 * @param bytes 字节数
 * @returns 格式化后的字符串 (KB/MB)
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

/**
 * 计算压缩比例
 * @param originalSize 原始大小（字节）
 * @param compressedSize 压缩后大小（字节）
 * @returns 压缩比例百分比
 */
export function calculateCompressionRatio(
  originalSize: number,
  compressedSize: number
): number {
  if (originalSize === 0) return 0;
  return Math.round(((originalSize - compressedSize) / originalSize) * 100);
}
