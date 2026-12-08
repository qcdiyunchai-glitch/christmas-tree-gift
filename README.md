# 雪夜来信

一张给两个人的互动圣诞卡。可以旋转粒子圣诞树、选照片挂在树上、开启本地摄像头手势控制或沿着树绕行。树下有三份礼物。两人各用一台设备点亮星星后，两边会同时打开最后的信。

## 换成你们的内容

- 在 `gift.ts` 改收信人、署名、照片配文、谜题和信件。示例照片为 AI 生成的冬夜街景。
- 「一张冬日照片」使用 `gift.ts` 的 `photo`。放在 `public/static/photos/` 的照片也可通过 `constants.ts` 的 `STATIC_PHOTO_FILES` 挂到树上。
- 把语音放在 `public/static/`，再在 `gift.ts` 设置 `voiceAudio`。留空时对应礼物显示文字。
- 网页上的「添加树上照片」只在当前浏览器显示所选照片，刷新后会恢复示例。GitHub Pages 是公开网站，写进源码或打包进站点的文字、照片和录音可被访问。点星星是开启动画，不是访问控制。

## 双人点灯

创建房间的一方保持页面打开，通过邀请链接让另一方加入。两边各点一次星星。房间使用 PeerJS Cloud 信令及 WebRTC，可能因设备网络限制需要换一个网络。服务器不持久化房间和灯光状态。发送至对方的应用数据只有点灯事件；照片和信件不会通过房间传输。

## 运行和部署

```sh
npm ci
npm run dev
npm run typecheck
npm run build
```

GitHub 仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**。`main` 的每次提交都会触发部署，也可以在 Actions 手动运行。摄像头功能要求 HTTPS 或 localhost。

## 署名

3D 粒子树、巡游及手势逻辑源自 [SUertee / 3d-interactive-christmas-tree](https://github.com/SUertee/3d-interactive-christmas-tree)（源版本 `c5cf200`）。保留 Harry Xu 的 [MIT 许可](LICENSE)。
