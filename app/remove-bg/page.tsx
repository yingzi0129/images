"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  getImageDimensions,
  formatFileSize,
} from "@/lib/image-compress";

export default function RemoveBackgroundPage() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string>("");
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [processedPreview, setProcessedPreview] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [error, setError] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 清理预览 URL
  useEffect(() => {
    return () => {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
      if (processedPreview) URL.revokeObjectURL(processedPreview);
    };
  }, [originalPreview, processedPreview]);

  // 处理文件选择
  const handleFileSelect = async (file: File) => {
    setError("");

    // 验证文件类型
    if (!file.type.startsWith("image/")) {
      setError("请选择图片文件");
      return;
    }

    // 验证文件大小（限制 10MB）
    if (file.size > 10 * 1024 * 1024) {
      setError("文件大小不能超过 10MB");
      return;
    }

    // 清理旧的预览
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (processedPreview) URL.revokeObjectURL(processedPreview);

    setOriginalFile(file);
    setProcessedBlob(null);
    setProcessedPreview("");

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

  // 去除背景
  const handleRemoveBackground = async () => {
    if (!originalFile) return;

    setIsProcessing(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("image_file", originalFile);

      const response = await fetch("/api/remove-bg", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("背景去除失败，请稍后重试");
      }

      const blob = await response.blob();
      setProcessedBlob(blob);

      // 创建预览
      if (processedPreview) URL.revokeObjectURL(processedPreview);
      const preview = URL.createObjectURL(blob);
      setProcessedPreview(preview);
    } catch (err) {
      setError(err instanceof Error ? err.message : "处理失败");
    } finally {
      setIsProcessing(false);
    }
  };

  // 下载处理后的图片
  const handleDownload = () => {
    if (!processedBlob || !originalFile) return;

    const url = URL.createObjectURL(processedBlob);
    const a = document.createElement("a");
    a.href = url;
    // 修改文件扩展名为 .png
    const fileName = originalFile.name.replace(/\.[^.]+$/, "_no-bg.png");
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 重新选择
  const handleReset = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (processedPreview) URL.revokeObjectURL(processedPreview);

    setOriginalFile(null);
    setOriginalPreview("");
    setProcessedBlob(null);
    setProcessedPreview("");
    setDimensions(null);
    setError("");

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
            className="inline-flex items-center text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors"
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
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-pink-400">
            ✂️ 抠图去背景
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            AI 智能识别主体，一键去除背景，支持透明 PNG 导出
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
              className="bg-white dark:bg-gray-800 rounded-2xl p-12 shadow-lg border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-purple-500 dark:hover:border-purple-400 transition-colors cursor-pointer"
            >
              <div className="text-center">
                <div className="text-6xl mb-4">📁</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                  点击或拖拽上传图片
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  支持 JPG、PNG 格式，最大 10MB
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
            /* 处理控制和预览区域 */
            <div className="space-y-6">
              {/* 控制面板 */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  {/* 提示信息 */}
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {processedBlob
                        ? "✅ 背景已去除，可以下载图片"
                        : '点击"去除背景"按钮开始处理'}
                    </p>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-3">
                    {!processedBlob && (
                      <button
                        onClick={handleRemoveBackground}
                        disabled={isProcessing}
                        className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                      >
                        {isProcessing ? "处理中..." : "去除背景"}
                      </button>
                    )}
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

                {/* 处理后预览 */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                    去背景后
                  </h3>
                  {processedBlob ? (
                    <>
                      <div
                        className="aspect-video rounded-lg overflow-hidden mb-4"
                        style={{
                          backgroundImage:
                            "linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)",
                          backgroundSize: "20px 20px",
                          backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
                        }}
                      >
                        <img
                          src={processedPreview}
                          alt="去背景后"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                        <div className="flex justify-between">
                          <span>文件大小:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {formatFileSize(processedBlob.size)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>格式:</span>
                          <span className="font-medium text-green-600 dark:text-green-400">
                            PNG（透明背景）
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={handleDownload}
                        className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg hover:shadow-xl"
                      >
                        下载透明背景图片
                      </button>
                    </>
                  ) : (
                    <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-500">
                      <div className="text-center">
                        <div className="text-4xl mb-2">
                          {isProcessing ? "⏳" : "✂️"}
                        </div>
                        <p>
                          {isProcessing
                            ? "AI 正在处理中..."
                            : '点击"去除背景"开始处理'}
                        </p>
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
