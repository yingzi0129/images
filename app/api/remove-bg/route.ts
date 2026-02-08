import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("image_file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "未找到图片文件" },
        { status: 400 }
      );
    }

    // 创建新的 FormData 发送到 remove.bg
    const apiFormData = new FormData();
    apiFormData.append("image_file", file);
    apiFormData.append("size", "auto");

    // 调用 remove.bg API
    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: {
        "X-API-Key": process.env.REMOVE_BG_API_KEY!,
      },
      body: apiFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Remove.bg API 错误:", errorText);
      return NextResponse.json(
        { error: "背景去除失败，请稍后重试" },
        { status: response.status }
      );
    }

    // 获取处理后的图片数据
    const blob = await response.blob();

    // 返回图片数据
    return new NextResponse(blob, {
      headers: {
        "Content-Type": "image/png",
      },
    });
  } catch (error) {
    console.error("API 路由错误:", error);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}
