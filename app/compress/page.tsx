"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  compressImage,
  getImageDimensions,
  formatFileSize,
  calculateCompressionRatio,
} from "@/lib/image-compress";

export default function CompressPage() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string>("");
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [compressedPreview, setCompressedPreview] = useState<string>("");
  const [quality, setQuality] = useState<number>(80);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [error, setError] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const compressionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 清理预览 URL
  useEffect(() => {
    return () => {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
      if (compressedPreview) URL.revokeObjectURL(compressedPreview);
      if (compressionTimeoutRef.current) {
        clearTimeout(compressionTimeoutRef.current);
      }
    };
  }, [originalPreview, compressedPreview]);

  // 自动压缩：当质量变化时
  useEffect(() => {
    if (!originalFile) return;

    // 清除之前的定时器
    if (compressionTimeoutRef.current) {
      clearTimeout(compressionTimeoutRef.current);
    }

    // 使用防抖，避免滑动时频繁压缩
    compressionTimeoutRef.current = setTimeout(() => {
      handleCompress();
    }, 300); // 300ms 延迟

    return () => {
      if (compressionTimeoutRef.current) {
        clearTimeout(compressionTimeoutRef.current);
      }
    };
  }, [quality, originalFile]);

  // 处理文件选择
  const handleFileSelect = async (file: File) => {
    setError("");

    // 验证文件类型
    if (!file.type.startsWith("image/")) {
      setError("请选择图片文件");
      return;
    }

    // 验证文件大小（限制 20MB）
    if (file.size > 20 * 1024 * 1024) {
      setError("文件大小不能超过 20MB");
      return;
    }

    // 清理旧的预览
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (compressedPreview) URL.revokeObjectURL(compressedPreview);

    setOriginalFile(file);
    setCompressedBlob(null);
    setCompressedPreview("");

    // 创建预览
    const preview = URL.createObjectURL(file);
    setOriginalPreview(preview);

    // 获取图片尺寸
    try {
      const dims = await getImageDimensions(file);
      setDimensions(dims);
    } catch (err) {
      console.error("获取图片尺寸失败:", err);
    }
  };

  // 文件输入变化
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 拖拽处理
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 执行压缩
  const handleCompress = async () => {
    if (!originalFile) return;

    setIsCompressing(true);
    setError("");

    try {
      const compressed = await compressImage(originalFile, quality);
      setCompressedBlob(compressed);

      // 创建压缩后的预览
      if (compressedPreview) URL.revokeObjectURL(compressedPreview);
      const preview = URL.createObjectURL(compressed);
      setCompressedPreview(preview);
    } catch (err) {
      setError(err instanceof Error ? err.message : "压缩失败");
    } finally {
      setIsCompressing(false);
    }
  };

  // 下载压缩后的图片
  const handleDownload = () => {
    if (!compressedBlob || !originalFile) return;

    const url = URL.createObjectURL(compressedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `compressed_${originalFile.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 重新选择
  const handleReset = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (compressedPreview) URL.revokeObjectURL(compressedPreview);

    setOriginalFile(null);
    setOriginalPreview("");
    setCompressedBlob(null);
    setCompressedPreview("");
    setDimensions(null);
    setError("");
    setQuality(80);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black">
      <div className="container mx-auto px-4 py-8">
        {/* 顶部导航 */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            返回首页
          </Link>
        </div>

        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-cyan-400">
            🗜️ 图片压缩
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            在浏览器本地压缩图片，保护您的隐私安全
          </p>
        </div>

        {/* 主要内容区域 */}
        <div className="max-w-6xl mx-auto">
          {!originalFile ? (
            /* 上传区域 */
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="bg-white dark:bg-gray-800 rounded-2xl p-12 shadow-lg border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400 transition-colors cursor-pointer"
            >
              <div className="text-center">
                <div className="text-6xl mb-4">📁</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                  点击或拖拽上传图片
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  支持 JPG、PNG、WebP 格式，最大 20MB
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </div>
            </div>
          ) : (
            /* 压缩控制和预览区域 */
            <div className="space-y-6">
              {/* 控制面板 */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  {/* 质量滑块 */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        压缩质量: {quality}%
                      </label>
                      {isCompressing && (
                        <span className="text-xs text-blue-600 dark:text-blue-400 animate-pulse">
                          压缩中...
                        </span>
                      )}
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <span>低质量（文件更小）</span>
                      <span>高质量（文件更大）</span>
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-3">
                    <button
                      onClick={handleReset}
                      className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      重新选择
                    </button>
                  </div>
                </div>

                {/* 错误提示 */}
                {error && (
                  <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                    {error}
                  </div>
                )}
              </div>

              {/* 预览对比区域 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 原图预览 */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                    原始图片
                  </h3>
                  <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden mb-4">
                    <img
                      src={originalPreview}
                      alt="原图"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex justify-between">
                      <span>文件名:</span>
                      <span className="font-medium text-gray-900 dark:text-white truncate ml-2">
                        {originalFile.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>文件大小:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatFileSize(originalFile.size)}
                      </span>
                    </div>
                    {dimensions && (
                      <div className="flex justify-between">
                        <span>尺寸:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {dimensions.width} × {dimensions.height}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 压缩后预览 */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                    压缩后
                  </h3>
                  {compressedBlob ? (
                    <>
                      <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden mb-4">
                        <img
                          src={compressedPreview}
                          alt="压缩后"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                        <div className="flex justify-between">
                          <span>文件大小:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {formatFileSize(compressedBlob.size)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>压缩比例:</span>
                          <span className="font-medium text-green-600 dark:text-green-400">
                            减少{" "}
                            {calculateCompressionRatio(
                              originalFile.size,
                              compressedBlob.size
                            )}
                            %
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={handleDownload}
                        className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg hover:shadow-xl"
                      >
                        下载压缩后图片
                      </button>
                    </>
                  ) : (
                    <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-500">
                      <div className="text-center">
                        <div className="text-4xl mb-2">⏳</div>
                        <p>调整质量滑块即可实时预览</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
