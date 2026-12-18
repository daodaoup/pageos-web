# 一页 PageOS 在线烧录

[在线烧录](https://pageos.motionup.cc/) · 仅适用 Read Pico 16 MB。在桌面 Chrome 或 Edge 点击一键在线烧录，确认备份后选择 USB 串口。浏览器自动下载四段固件并校验 SHA-256。高级选项支持原始 Pico-v0.1.0-pico.19.zip。首次使用请将 [字库](fonts.zip) 解压后的 fonts 文件夹放到 microSD 根目录。更新版本需复核分区布局并同步更新 install.js 固定清单和 ZIP 校验参数。

请先备份并准备恢复方式。本版未经真机测试。选中串口后将检测 ESP32-S3 和 16 MB Flash，无法自动区分相同规格的其他板卡。写入启动程序、分区表、首个系统分区和 OTA 选择区，逐段回读 MD5。请勿中途断线。

本地预览可在本目录运行 python -m http.server 8719 --bind 127.0.0.1 并打开 http://127.0.0.1:8719/ 。GitHub Pages 使用 main 分支根目录，需 HTTPS。

安装逻辑改自 PageOS Pico.19 本地安装器。依赖 esptool-js 和 fflate，许可见 third-party.txt 和 vendor 目录。
固件基于 [Glint db5da7e](https://github.com/xiixiixixi/glint-reader/tree/db5da7e) 修改，组件许可见 [licenses](licenses/)。第三方账号接入未获授权确认，建议先离线测试。
