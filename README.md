# 一页 PageOS 在线烧录

社区版 Read Pico 16 MB 安装工具，使用桌面 Chrome 或 Edge 的 Web Serial。网站不包含固件、字体、账号数据或模拟器。只接受原始 Pico-v0.1.0-pico.19.zip，整包 SHA-256 固定在 install.js，浏览器本地解压并校验各段。更换版本需先复核包来源、硬件、分区范围和清单，再更新哈希、长度和界面版本。

请先备份并准备恢复方式。本版未经真机测试。选中串口后将检测 ESP32-S3 和 16 MB Flash，无法自动区分相同规格的其他板卡。写入启动程序、分区表、首个系统分区和 OTA 选择区，逐段回读 MD5。请勿中途断线。

本地预览可在本目录运行 python -m http.server 8719 --bind 127.0.0.1 并打开 http://127.0.0.1:8719/ 。GitHub Pages 使用 main 分支根目录，需 HTTPS。

安装逻辑改自 PageOS Pico.19 本地安装器。依赖 esptool-js 和 fflate，许可见 third-party.txt 和 vendor 目录。
