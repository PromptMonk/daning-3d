# 上海大宁 · 3D 城市沙盘

围绕大宁湖、上海马戏城和久光中心制作的交互式微缩沙盘。地标间距、道路与建筑比例经过艺术化处理，仅用于展示。

![大宁沙盘全景](daning/overview-ui.jpg)

## 离线打开

从仓库顶部的 **Code → Download ZIP** 下载项目并解压。用 Edge 或 Chrome 打开根目录下的 [Daning.html](Daning.html)，无需安装开发工具。右上角的「雪后」可与日景、夜景搭配使用。

如果浏览器无法启动 WebGL，网页会保留静态预览。也可以直接打开 [Daning-lite.html](Daning-lite.html)，在八张渲染图之间切换。轻量版支持离线查看，不支持自由旋转。

选中下方「大宁湖」，点击左下角「水波」可观看水面和倒影的变化。再次点击即可停止。为节省笔记本电量，水波默认关闭，兼容模式下仅显示静态水纹。日景的建筑、树木与桥梁共用一张阴影贴图，切换积雪状态时才会重新计算。

| 操作 | 功能 |
| --- | --- |
| 左键拖动或单指滑动 | 调整方向和俯仰角 |
| 右键拖动或按住 Shift 拖动 | 平移 |
| 滚轮或双指捏合 | 缩放 |
| 双击或按 Home | 回到全景 |
| H | 显示或隐藏界面 |

![大宁雪夜](daning/winterNight.jpg)

## 从源码构建

在项目根目录使用 Node.js 20 或更高版本执行以下命令。

```sh
npm ci
node daning/build.cjs
node daning/check-offline.cjs
```

构建脚本读取 `daning/` 中的模板、脚本和预览图，将 Three.js 与所需资源内嵌到两个 HTML 文件中，同时生成兼容入口 `daning/page.html`。离线检查需要先运行构建脚本。

如需更新预览图，可在安装 Microsoft Edge 的开发环境中运行 `node daning/render-winter.cjs`，然后重新构建。该脚本离线渲染全部八个视角，并验证日夜切换、雪景、水波和复位。

Three.js 的 MIT 许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
