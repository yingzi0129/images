import Link from "next/link";

export default function Home() {
  const features = [
    {
      title: "图片压缩",
      description: "智能压缩图片大小，保持高质量，支持批量处理",
      icon: "🗜️",
      href: "/compress",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      title: "抠图去背景",
      description: "AI智能识别主体，一键去除背景，支持透明PNG导出",
      icon: "✂️",
      href: "/remove-bg",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      title: "图片识别",
      description: "识别图片中的文字、物体、场景等内容",
      icon: "🔍",
      href: "/recognize",
      gradient: "from-orange-500 to-red-500",
    },
    {
      title: "AI 生图",
      description: "通过文字描述生成精美图片，释放创意无限可能",
      icon: "🎨",
      href: "/generate",
      gradient: "from-green-500 to-emerald-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black">
      <main className="container mx-auto px-4 py-16">
        {/* 头部标题 */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-purple-400">
            图片处理工具
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            专业的在线图片处理平台，让图片处理更简单高效
          </p>
        </div>

        {/* 功能卡片网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {features.map((feature) => (
            <Link
              key={feature.href}
              href={feature.href}
              className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
            >
              {/* 渐变背景装饰 */}
              <div
                className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${feature.gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`}
              />

              {/* 图标 */}
              <div className="text-6xl mb-4">{feature.icon}</div>

              {/* 标题 */}
              <h2 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                {feature.title}
              </h2>

              {/* 描述 */}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {feature.description}
              </p>

              {/* 箭头指示 */}
              <div className="mt-6 flex items-center text-blue-600 dark:text-blue-400 font-medium group-hover:translate-x-2 transition-transform">
                开始使用
                <svg
                  className="w-5 h-5 ml-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </Link>
          ))}
        </div>

        {/* 底部说明 */}
        <div className="text-center mt-16 text-gray-500 dark:text-gray-500">
          <p>所有处理均在浏览器本地完成，保护您的隐私安全</p>
        </div>
      </main>
    </div>
  );
}
