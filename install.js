if (
  location.protocol === "http:" &&
  location.hostname === "pageos.motionup.cc"
) {
  const secure = new URL(location.href);
  secure.protocol = "https:";
  location.replace(secure.href);
}
const button = document.querySelector("#install");
const status = document.querySelector("#status");
const progress = document.querySelector("#progress");

function show(message, error = false) {
  status.textContent = message;
  status.toggleAttribute("data-error", error);
}

function confirmLeaving(event) {
  event.preventDefault();
  event.returnValue = "";
}

// 小纸的原生 USB 串口需要完整的复位脉冲。/ Pulse reset on the onboard USB Serial/JTAG bridge.
function restartReader(loader) {
  return loader.after("custom_reset", false, "D0|R1|W200|R0|W200");
}

async function install() {
  setBusy(true);
  progress.hidden = true;
  let transport;
  let loader;
  let canRestart = false;
  let guidance = "请关闭占用小纸的其他程序，检查数据线后重试。";
  window.addEventListener("beforeunload", confirmLeaving);
  try {
    show("请选中小纸的 USB JTAG/serial（调试串口），然后点「连接」。");
    const port = await navigator.serial.requestPort({
      filters: [{ usbVendorId: 0x303a, usbProductId: 0x1001 }],
    });
    guidance = "固件下载或校验失败，尚未写入。请检查网络后重试。";
    const parts = localParts ?? (await onlineParts());
    show("正在加载烧录工具…");
    guidance = "加载烧录工具失败，请刷新重试。";
    const { Transport, ESPLoader } = await import("./vendor/esptool.js");

    show("正在识别小纸，设备可能会重启一次…");
    guidance =
      "连接小纸失败。请关闭占用设备的其他窗口，重新连接数据线，再试一次。";
    transport = new Transport(port);
    loader = new ESPLoader({
      transport,
      baudrate: 460800,
      romBaudrate: 460800,
    });
    await loader.main("usb_reset");
    canRestart = true;
    guidance = "设备型号不匹配。请选择 16 MB（兆字节）的小纸 Pico。";
    if (
      loader.chip.CHIP_NAME !== "ESP32-S3" ||
      (await loader.detectFlashSize()) !== "16MB"
    ) {
      throw new Error("Unexpected target");
    }

    const totalSize = parts.reduce((sum, part) => sum + part.size, 0);
    let previousPercent = -1;
    progress.value = 0;
    progress.hidden = false;
    guidance = "写入中断。请保持小纸连接，重新点击安装。";
    canRestart = false;
    await loader.writeFlash({
      fileArray: parts,
      flashMode: "keep",
      flashFreq: "keep",
      flashSize: "keep",
      eraseAll: false,
      compress: true,
      reportProgress(index, written, total) {
        const completed = parts
          .slice(0, index)
          .reduce((sum, part) => sum + part.size, 0);
        const percent = Math.floor(
          (100 * (completed + (parts[index].size * written) / total)) /
            totalSize,
        );
        if (percent !== previousPercent) {
          previousPercent = percent;
          progress.value = percent;
          show(`正在写入 ${percent}% ，请保持连接。`);
        }
      },
    });
    show("正在核对小纸上写入的固件…");
    guidance = "设备上的固件校验失败。请保持小纸连接，重新点击安装。";
    for (const part of parts) {
      const actual = await loader.flashMd5sum(part.offset, part.size);
      if (actual.toLowerCase() !== part.md5)
        throw new Error("Flash verification failed");
    }
    progress.value = 100;
    try {
      await restartReader(loader);
      show("安装完成。小纸正在重启，看到黑猫和首页后就可以拔线。");
    } catch {
      show("固件已写入并校验通过。请断开数据线，重新开启小纸。");
    }
  } catch (error) {
    if (canRestart) {
      try {
        await restartReader(loader);
      } catch {
        /* 连接已经断开。/ The port may be gone. */
      }
    }
    if (error.name === "NotFoundError" && !transport) {
      show("尚未选择小纸。确认设备已开机、数据线可传数据，然后再次点连接。");
    } else {
      console.error(error);
      show(guidance, true);
    }
  } finally {
    if (transport) {
      try {
        await transport.disconnect();
      } catch {
        /* 设备重启可能已关闭串口。/ Reset may close the port. */
      }
    }
    window.removeEventListener("beforeunload", confirmLeaving);
    setBusy(false);
  }
}

import { unzipSync } from "./vendor/fflate.js";
const get = (id) => document.getElementById(id);
const input = get("file"),
  drop = get("drop"),
  dialog = document.querySelector("dialog");
const supported =
  window.isSecureContext && typeof navigator.serial?.requestPort === "function";
get("support").textContent = supported
  ? "浏览器支持 Web Serial"
  : "请用电脑 Chrome / Edge 访问 HTTPS 页面";
get("support").classList.toggle("ok", supported);
let localParts,
  busy = false;
function setBusy(value) {
  busy = value;
  drop.disabled = value;
  button.disabled = value || !supported;
  get("reset").disabled = value;
  updateMode();
}
async function hash(data) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
async function select(file) {
  if (!file || busy) return;
  localParts = null;
  setBusy(true);
  progress.hidden = true;
  show("正在本地校验固件包…");
  try {
    if (file.size !== 12547212) throw Error("size");
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (
      (await hash(bytes)) !==
      "86859d2c97ab83c9c777d1be13387f558b2209d2f2f67435564ccdd545fd8783"
    )
      throw Error("digest");
    // Only the pinned archive can reach decompression. Never execute code from the archive.
    const prefix = "Pico/site/";
    const files = unzipSync(bytes, {
      filter: (f) => f.name.startsWith(prefix + "firmware/"),
    });
    const manifest = JSON.parse(
      new TextDecoder().decode(
        files[prefix + "firmware/v0.1.0-pico.19/manifest.json"],
      ),
    );
    localParts = await Promise.all(
      manifest.parts.map(async (part) => {
        const data = files[prefix + part.path];
        if (data.length !== part.size || (await hash(data)) !== part.sha256)
          throw Error("part");
        return { ...part, data, address: part.offset };
      }),
    );
    get("name").textContent = "Pico-v0.1.0-pico.19.zip";
    get("hint").textContent = "SHA-256 校验通过 · 点击重新选择";
    show(
      supported
        ? "选中串口后立即写入，完成前请勿拔线。"
        : "请换用电脑端 Chrome 或 Edge 打开本页。",
    );
  } catch {
    get("name").textContent = "重新选择固件包";
    get("hint").textContent = "Pico-v0.1.0-pico.19.zip";
    show("校验失败，已切回在线固件。请使用原始 Pico ZIP。", true);
  } finally {
    setBusy(false);
  }
}
drop.onclick = () => input.click();
input.onchange = () => {
  select(input.files[0]);
  input.value = "";
};
window.ondragover = window.ondrop = (e) => e.preventDefault();
drop.ondragover = () => drop.classList.add("over");
drop.ondragleave = () => drop.classList.remove("over");
drop.ondrop = (e) => {
  drop.classList.remove("over");
  select(e.dataTransfer.files[0]);
};
button.onclick = () => dialog.showModal();
get("confirm").onclick = () => {
  if (!busy && supported) install();
};
const release = {
  version: "v0.1.0-pico.19",
  chipFamily: "ESP32-S3",
  layout: "ota-v1",
  parts: [
    {
      offset: 0,
      path: "firmware/v0.1.0-pico.19/bootloader.bin",
      size: 21232,
      sha256:
        "32b79bce1644bca66376e6374fafbe456c9dce3736cbeefa20953a5d407cf252",
      md5: "4b2dd31c62b7c51e259869a49ecde7be",
    },
    {
      offset: 32768,
      path: "firmware/v0.1.0-pico.19/partition-table.bin",
      size: 3072,
      sha256:
        "edba9d92e5fc51c706c12f4b4a5d5d23728ba8fb0fbc00be654f1eccef404bda",
      md5: "df2ed0060a239f811f1f456d3f0c4a97",
    },
    {
      offset: 65536,
      path: "firmware/v0.1.0-pico.19/Read_Pico.bin",
      size: 3308176,
      sha256:
        "0d86280b22d436a6f41587d1acc669d6aaab721ea8711c90071d0adbd8ac92f6",
      md5: "05b94ade692c3bb2ac113fab0e3b6e17",
    },
    {
      offset: 13697024,
      path: "firmware/v0.1.0-pico.19/ota_data_initial.bin",
      size: 8192,
      sha256:
        "7d2c7ac4888bfd75cd5f56e8d61f69595121183afc81556c876732fd3782c62f",
      md5: "84d04c9d6cc8ef35bf825d51a5277699",
    },
  ],
};
async function onlineParts() {
  show("正在下载并校验固件，请保持连接…");
  return Promise.all(
    release.parts.map(async (part) => {
      const response = await fetch(part.path, {
        signal: AbortSignal.timeout(90000),
        cache: "no-cache",
      });
      if (!response.ok) throw Error("HTTP " + response.status);
      const data = new Uint8Array(await response.arrayBuffer());
      if (data.length !== part.size || (await hash(data)) !== part.sha256)
        throw Error("Invalid firmware " + part.path);
      return { ...part, data, address: part.offset };
    }),
  );
}
function updateMode() {
  get("mode").textContent = localParts ? "本地固件" : "在线固件";
  get("info").textContent = localParts
    ? "v0.1.0-pico.19 · 本地文件已校验"
    : "v0.1.0-pico.19 · 3.2 MB · 自动下载并校验";
  get("action").textContent = localParts ? "烧录本地固件" : "一键在线烧录";
  get("reset").hidden = !localParts;
}
get("reset").onclick = () => {
  localParts = null;
  updateMode();
  get("name").textContent = "点击选择或拖入固件包";
  get("hint").textContent = "Pico-v0.1.0-pico.19.zip · 仅在本地处理";
  progress.hidden = true;
  get("local").open = false;
  show("已切回在线固件，选择串口后自动校验并写入。");
};
setBusy(false);
if (!window.isSecureContext) {
  setBusy(true);
  show("当前连接不安全，请通过 HTTPS 或本机 localhost 打开。", true);
}
