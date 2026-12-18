// Pixel landscape drawn at native grid size.
const ctx = document.querySelector("canvas").getContext("2d");
let seed = 743;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function box(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
}
const ink = "#26233e",
  white = "#fff9e9";
for (let y = 0; y < 110; y++)
  box(
    0,
    y,
    420,
    1,
    ["#d4cff9", "#dad5fc", "#e2ddfd", "#eae3fa", "#f4e9f7", "#ffeddf"][
      Math.min(5, y >> 4)
    ],
  );
for (let y = -17; y <= 17; y++) {
  let r = Math.round(Math.sqrt(306 - y * y));
  box(306 - r, 38 + y, 2 * r, 1, white);
}
for (let [x, y] of [
  [204, 29],
  [252, 18],
  [365, 35],
  [337, 52],
  [147, 78],
  [402, 12],
]) {
  for (let i = 0; i < 12; i++) {
    let h = rand() * 8 + 1;
    box(x + rand() * 34, y - h, 7 + rand() * 9, h, white);
  }
  box(x - 6, y, 54, 1, white);
  box(x + 27, y + 3, 11, 1, white);
}
for (let [x, y] of [
  [273, 37],
  [261, 42],
  [279, 46],
]) {
  for (let j = 0; j < 3; j++) {
    box(x + j * 2, y + j, 2, 1, ink);
    box(x + 8 - j * 2, y + j, 2, 1, ink);
  }
}
box(0, 78, 420, 32, "#ada3df");
for (let i = 0; i < 360; i++)
  box(
    rand() * 420,
    78 + rand() * 29,
    rand() * 15,
    1,
    rand() < 0.5 ? "#cfc3ee" : "#948acf",
  );
for (let i = 0; i < 45; i++)
  box(300 + rand() * 22 - rand() * 23, 78 + rand() * 26, rand() * 14, 1, white);
function ridge(points, color, trees) {
  for (let i = 1; i < points.length; i++) {
    let [a, b] = points[i - 1],
      [x, y] = points[i];
    for (let j = a; j < x; j++) {
      let top = b + ((y - b) * (j - a)) / (x - a) + rand() * 2;
      box(j, top, 1, 80 - top, color);
      if (trees && rand() < 0.23) pine(j, top + 2, rand() * trees + 3, color);
    }
  }
}
function pine(x, y, h, c) {
  box(x, y - h, 1, h, c);
  for (let j = 1; j < h * 0.9; j++) {
    let w = Math.floor((j % Math.ceil(h / 4)) * 0.32 + j * 0.13);
    box(x - w, y - h + j, w * 2 + 1, 1, c);
  }
}
ridge(
  [
    [135, 79],
    [198, 71],
    [218, 59],
    [234, 63],
    [259, 48],
    [275, 60],
    [280, 58],
    [314, 74],
    [350, 53],
    [420, 44],
  ],
  "#beb1ec",
);
ridge(
  [
    [100, 79],
    [189, 76],
    [225, 65],
    [239, 69],
    [260, 64],
    [298, 79],
    [330, 70],
    [373, 48],
    [420, 59],
  ],
  "#978bd1",
);
ridge(
  [
    [141, 79],
    [198, 74],
    [215, 71],
    [269, 79],
    [323, 79],
    [363, 66],
    [420, 56],
  ],
  "#7066aa",
  6,
);
for (let x = 0; x < 420; x++) {
  let y =
    107 -
    25 * Math.exp(-(((x - 371) / 63) ** 2)) -
    10 * Math.exp(-(((x - 26) / 50) ** 2)) +
    Math.sin(x / 14) * 2;
  box(x, y, 1, 30, "#554d8a");
  box(x, y + 4 + rand() * 4, 1, 30, ink);
  if (rand() < 0.7) box(x, y - rand() * 4, 1, 6, "#554d8a");
  if (rand() < 0.09) box(x, y - 3, 2, 2, white);
}
for (let [x, h] of [
  [1, 28],
  [10, 20],
  [26, 12],
  [390, 39],
  [403, 63],
  [414, 51],
  [378, 25],
  [420, 72],
  [281, 13],
  [272, 9],
])
  pine(x, x > 300 ? 92 : 104, h, ink);
// Cat, looking over the lake
for (let [i, w] of [
  8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 6, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 9, 9, 8,
].entries())
  box(344 - w, 63 + i, w * 2, 1, "#19182b");
for (let i = 0; i < 6; i++) {
  box(336, 58 + i, i + 1, 1, "#19182b");
  box(351 - i, 58 + i, i + 1, 1, "#19182b");
}
for (let i = 0; i < 22; i++)
  box(350 + i, 83 + Math.sin(i / 4) * 2, 2, 3, "#19182b");
box(338, 74, 12, 2, "#ed936b");
box(336, 76, 4, 5, "#ed936b");
