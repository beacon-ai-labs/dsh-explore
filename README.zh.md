# <img src="./icon.svg" width="32" height="32" alt=""> DSH Explore

[英文版](./README.md) · [立即安装](#安装) · [下载 v0.5.3](https://github.com/beacon-ai-labs/dsh-apps/releases/tag/v0.5.3)

**从全网精选的 AI 作品里，找到下一次创作的灵感。**

DSH Explore 让你在 **DeepSeek Harness** 的对话里就能找到创作参考。哪怕只有一个模糊的念头，也可以从它出发，看看别的创作者有哪些意想不到的做法。

> 我想把网页变成一件乐器。帮我在 DSH Explore 里搜搜「琴」和「声音」，找几件能用手指演奏的作品。

## 从一把玻璃琴，想到一扇会唱歌的雨窗

打开作品库收录的[《玻璃琴》](https://developers.openai.com/showcase/glass-armonica)，轻触旋转的玻璃碗，就能弹出一段旋律，让它循环播放。

如果把玻璃碗换成窗上的雨滴呢？回到 DeepSeek Harness，把这个念头说得再具体一点。

> 帮我做一扇可以弹奏的雨窗。手指点在哪里，哪里就留下一颗雨滴，响起一个音。点得越高，音调越高。把最近四秒的旋律循环播放，我想在上面再叠一层旋律。

有些作品还支持 **「做个同款」**。写下你的改法，DSH Explore 会根据原作的公开介绍，在新对话里生成一份可编辑的创作草稿。草稿会保留作者署名和原作链接，由你确认后发送。

## 安装

在 DeepSeek Harness 中打开 **插件 → 添加插件**，粘贴下面的地址，安装并启用 **DSH Explore**。

```text
git+https://github.com/beacon-ai-labs/dsh-apps.git#v0.5.3
```

<details>
<summary>命令行安装与本地安装</summary>

先打开一次桌面客户端以初始化配置，再完全退出。任选下面一种方式安装，完成后重新打开客户端。如果使用网页版，把命令中的 `desktop` 换成 `web`。

```sh
dsh plugin --profile desktop add -w "git+https://github.com/beacon-ai-labs/dsh-apps.git#v0.5.3"
```

如需本地安装，从[版本发布页](https://github.com/beacon-ai-labs/dsh-apps/releases)下载 `.tgz` 安装包和 `.sha256` 校验文件，放在同一目录。在该目录中运行以下命令，校验通过后会自动安装。

```sh
shasum -a 256 -c dsh-apps-0.5.3.tgz.sha256 && dsh plugin --profile desktop add -w ./dsh-apps-0.5.3.tgz
```

运行环境为 Node.js 22 及以上版本和 DSH `>=0.2.2-rc.5 <0.3.0 || 0.3.0-rc.1 || 0.3.0-rc.2`。如需卸载，完全退出客户端，使用安装时的配置执行 `dsh plugin --profile desktop remove -w dsh-apps`。

</details>

<details>
<summary>将 DSH Explore 添加到插件市场</summary>

进入 **插件 → 发现 → 添加索引源**，粘贴下面的地址。若看不到「发现」，先在实验性插件里启用自定义插件索引。

```text
https://raw.githubusercontent.com/beacon-ai-labs/dsh-apps/main/index.json
```

索引采用 [DSH 格式 1](https://deepseek-harness.github.io/deepseek-harness/guide/plugin-market)，安装时锁定到具体的提交。插件市场维护者也可以直接导入[仓库地址](https://github.com/beacon-ai-labs/dsh-apps)，在根目录读取插件清单。

</details>

## 联网与更新

浏览公开作品无需登录。浏览和搜索会访问在线服务，互动预览从独立的内容域名加载。本版本仅供浏览和获取创作灵感，暂未开放发布、点赞和私有作品库。自动更新默认关闭，开启后会在加载更新前验证代码签名。

[反馈问题](https://github.com/beacon-ai-labs/dsh-apps/issues)时请注明 DSH 版本、操作系统和复现步骤，避免附带凭据或私人项目数据。

## 使用许可

灯塔 AI 分发本插件的官方版本。允许安装和使用，允许插件市场收录并链接到官方下载地址。重新打包、镜像托管和再分发需另行授权。其他权利保留，详见[插件使用许可](./LICENSE)。
