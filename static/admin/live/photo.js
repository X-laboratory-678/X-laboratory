const $ = (selector) => document.querySelector(selector);

// Decode locally, crop to the profile ratio and export only re-encoded pixels.
// The square within the preview is the tighter crop used in the directory.
export function choosePortrait(field, model, refresh) {
  const dialog = $("#photo-dialog");
  const file = $("#pick-image");
  const canvas = $("#crop");
  const ok = $("#apply-image");
  const tip = $("#image-tip");
  const ctx = canvas.getContext("2d", { alpha: false });
  const sliders = [$("#zoom"), $("#left"), $("#top")];
  let source = null, request = 0;
  file.value = "";
  ok.disabled = true;
  tip.textContent = "选择一张有权公开的 JPG、PNG 或 WebP 照片，最大 15 MB。";
  $("#crop-options").hidden = true;
  $("#photo-title").textContent = "更换头像 · " + field.row.title.zh;
  function draw() {
    if (!source) return;
    const [zoom, horizontal, vertical] = sliders.map((slider) => Number(slider.value) / 100);
    const scale = Math.max(canvas.width / source.width, canvas.height / source.height) * zoom;
    const w = source.width * scale, h = source.height * scale;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, (canvas.width - w) * horizontal, (canvas.height - h) * vertical, w, h);
    ok.disabled = false;
  }
  for (const slider of sliders) slider.oninput = draw;
  file.onchange = async () => {
    const id = ++request;
    const picture = file.files[0];
    ok.disabled = true;
    $("#crop-options").hidden = true;
    if (!picture || !["image/jpeg", "image/png", "image/webp"].includes(picture.type) || picture.size > 15 * 1024 * 1024) {
      tip.textContent = "请选择 15 MB 以内的 JPG、PNG 或 WebP 图片。";
      return;
    }
    try {
      const bitmap = await createImageBitmap(picture);
      if (id !== request || !dialog.open) { bitmap.close(); return; }
      source?.close();
      source = bitmap;
      sliders.forEach((el, i) => { el.value = i === 0 ? 100 : 50; });
      $("#crop-options").hidden = false;
      tip.textContent = "虚线内是成员列表的方形裁切范围，个人页保留完整预览。";
      draw();
    } catch { tip.textContent = "无法打开这张照片，请换一张图片。"; }
  };
  ok.onclick = () => {
    for (const quality of [0.9, 0.82, 0.74, 0.65, 0.54, 0.43, 0.32, 0.22]) {
      const data = canvas.toDataURL("image/jpeg", quality);
      if (data.length > 33000 || !data.startsWith("data:image/jpeg;base64,")) continue;
      const previous = model.get(field);
      model.set(field, data);
      model.remember(field, previous);
      dialog.close();
      refresh();
      return;
    }
    tip.textContent = "照片细节过多，请换一张背景简洁的照片。";
  };
  dialog.onclose = () => {
    request++;
    source?.close();
    source = null;
    file.value = "";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  dialog.showModal();
}
