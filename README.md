# 日笺

双击 preview.cmd，在电脑浏览器打开 http://127.0.0.1:4173 。关闭命令窗口即停止预览服务。仅监听本机。也可以直接打开 web/index.html 预览，但文件模式和本地服务的数据不互通。请固定使用一种方式。

Android 工程位于 android，复用 web 目录。构建脚本 build.cmd 预期项目内 .tools/jdk 为 JDK 17、.tools/gradle-8.11.1 为 Gradle、.tools/sdk 为包含 platform 35 和 build-tools 35.0.0 的 Android SDK。首次构建需要联网获取 Gradle 插件。产物为 android/app/build/outputs/apk/debug/app-debug.apk。当前未附 SDK 和安装包。

web 可部署在 HTTPS 的独立站点，供手机浏览器添加到主屏幕。iOS 原生包尚未制作。更新网页后需同步修改 sw.js 的缓存版本。记录仅在当前设备的应用或当前浏览器来源中保存，清除数据或卸载会丢失记录。支持手动加密云备份。天气由 Open-Meteo 提供，选择城市后发送城市查询及所选城市坐标，按当前选择的城市展示，不发送记录。预报不足时留空。2 月 29 日纪念日只在闰年显示。

运行 node test.cjs 验证记录规则。

## 云备份与换机

选择主页右上角云图标。准备一个仅供个人使用的 GitHub 私有仓库，在 GitHub 设置中生成仅对该仓库生效的细粒度令牌，Contents 设为 Read and write。不要在聊天、源码或公开仓库填写令牌。旧手机输入仓库、令牌和两次相同的独立强密码，点云保存。新手机输入同一仓库、有效令牌和原备份密码，点云同步，确认条数后覆盖本机。建议先在新手机验证，再清空旧设备。

仅手动备份纪念日、计划、吐槽及关联标签，城市和天气缓存不会迁移。云端为 rijian.enc.json，采用 Web Crypto AES-GCM 256 位，PBKDF2 SHA-256 600000 次，随机盐和随机 IV。备份时间字段未加密。忘记密码无法恢复。公开项目和私人仓库应始终分开。请保留私人仓库的私有设置。Git 历史会保留旧版密文。多人或多设备同时编辑时不会自动合并。设备本地记录保存在浏览器或 WebView 的 localStorage 中，受容量限制。应用不会自动上传内容。

运行 node smoke.cjs 和 node cloud-test.cjs 检查界面逻辑及模拟云端保存恢复。