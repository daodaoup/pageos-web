// 一页孤舟 — reuse the Read Pico home illustration at its original proportions.
const canvas = document.querySelector(".hero canvas");
const ctx = canvas.getContext("2d");
const river = new Image();
river.onload = () => {
  const { width: w, height: h } = canvas;
  const scale = h / 222;
  const offset = w - 620 * scale;
  ctx.drawImage(river, offset, 0, w - offset, h);
  const image = ctx.getImageData(0, 0, w, h);
  const paper = [249, 247, 239],
    ink = [26, 38, 38];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const u = (x - offset) / scale;
      const mist = Math.min(1, Math.max(0, (u - 44) / 144));
      const shade = (1 - image.data[i] / 255) * mist * mist * (3 - 2 * mist);
      for (let c = 0; c < 3; c++) {
        const color = paper[c] + (ink[c] - paper[c]) * shade;
        image.data[i + c] = color;
      }
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
};
river.src = "./river.svg";
