export const project = "X-laboratory-678/X-laboratory";
const workflow = "pages-cms-content.yml";
const repo = "https://api.github.com/repos/" + project;
export const runsURL = "https://github.com/" + project + "/actions/workflows/" + workflow;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function readCatalog() {
  const file = new URL(/\/live\/(index\.html)?$/.test(location.pathname) ? "../content.json" : "content.json", location.href);
  // Only retry the public read. Never replay a GitHub dispatch after a network error.
  for (const delay of [0, 450, 1300]) {
    if (delay) await sleep(delay);
    file.searchParams.set("fresh", Date.now());
    let response;
    try {
      response = await fetch(file, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12000) });
    } catch (error) {
      if (error instanceof TypeError || error.name === "TimeoutError") continue;
      throw error;
    }
    if ([408, 500, 502, 503, 504].includes(response.status)) continue;
    if (!response.ok) break;
    const data = await response.json();
    if (data.version !== 1 || !data.records?.length) throw new Error("官网数据不完整，请稍后再试。");
    return data;
  }
  throw new Error("暂时无法读取最新的官网版本。");
}

async function api(token, path, body) {
  const response = await fetch(repo + path, {
    method: body ? "POST" : "GET", credentials: "omit", cache: "no-store", redirect: "error",
    referrerPolicy: "no-referrer", signal: AbortSignal.timeout(20000),
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + token,
      "X-GitHub-Api-Version": "2026-03-10",
      ...(body ? { "Content-Type": "application/json" } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  if (!response.ok) {
    const msg = {
      401: "登录已失效，请重新登录。",
      403: "此授权无法执行发布。请检查仓库写入权限，或改用仅此仓库的 Actions 授权。",
      404: "无法访问实验室的发布流程，请检查仓库与 Actions 权限。",
      422: "GitHub 没有接受本次提交，请核对改动或缩小单次发布的内容。"
    }[response.status];
    const error = new Error(msg || "GitHub 暂时无法处理请求，请稍后查看发布记录。");
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? {} : response.json();
}

export async function authorize(token) {
  const repository = await api(token, "");
  if (!repository.permissions?.push || repository.full_name !== project || repository.default_branch !== "main") {
    throw new Error("当前账号没有本站的发布权限，可以用「交稿」把改动发给维护者。");
  }
  const action = await api(token, "/actions/workflows/" + workflow);
  if (action.state !== "active") throw new Error("本站的发布流程未启用，请联系维护者。");
}

function find(catalog, packet) {
  return catalog.records.find((row) => row.section === packet.section && row.slug === packet.slug);
}

export function matches(catalog, packets) {
  return packets.length > 0 && packets.every((packet) => {
    const row = find(catalog, packet);
    return row && row.base !== packet.base && Object.entries(packet.changes).every(([group, changes]) =>
      Object.entries(changes).every(([key, value]) => {
        const extra = packet.base === "new" && group === "common" ? row.creation?.[key] : undefined;
        return (row.values[group]?.[key] ?? extra) === value;
      }));
  });
}

export async function expectedEdits(packets) {
  const expected = structuredClone(packets);
  for (const packet of expected) {
    const data = packet.changes.common?.portrait;
    if (!data) continue;
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
    const hex = Array.from(new Uint8Array(digest, 0, 12), (n) => n.toString(16).padStart(2, "0")).join("");
    packet.changes.common.portrait = "/uploads/portrait-" + packet.slug + "-" + hex + ".jpg";
  }
  return expected;
}

export function submission(packets) {
  if (!packets.length) throw new Error("请先修改内容。");
  const data = JSON.stringify(packets.length === 1 ? packets[0] : { version: 2, edits: packets });
  if (new TextEncoder().encode(data).length > 52000) throw new Error("内容较长，请分两次发布。");
  return data;
}

export async function publish(packets, token, update) {
  if (!token) throw new Error("请先登录。");
  const payload = JSON.stringify({
    source: "x-laboratory", action: { name: "publish-edit" }, context: { type: "repository" },
    repository: { owner: "X-laboratory-678", repo: "X-laboratory", ref: "main" },
    inputs: { submission: submission(packets) }
  });
  if (new TextEncoder().encode(payload).length > 63000) throw new Error("本次改动较多，请分两次发布。");
  update("正在核对官网版本…");
  const latest = await readCatalog();
  if (packets.some((p) => p.base === "new" ? Boolean(find(latest, p)) : find(latest, p)?.base !== p.base)) {
    throw new Error("官网已更新，请刷新页面，对照旧稿后再修改。");
  }
  const expected = await expectedEdits(packets);
  update("正在提交改动…");
  const dispatch = await api(token, "/actions/workflows/" + workflow + "/dispatches", {
    ref: "main", inputs: { payload }
  });
  const id = dispatch.workflow_run_id;
  const exactRun = Number.isSafeInteger(id) && id > 0;
  const url = exactRun ? "https://github.com/" + project + "/actions/runs/" + id : runsURL;
  // Never trigger a second dispatch to retry a status read.
  if (exactRun) {
    for (let n = 0; n < 80; n++) {
      update("已提交，正在检查和部署…", url);
      const run = await api(token, "/actions/runs/" + id);
      if (run.status === "completed") {
        if (run.conclusion !== "success") throw new Error("发布流程未通过，改稿已保留。请查看发布记录。");
        break;
      }
      if (n === 79) throw new Error("发布仍在进行，请稍后查看发布记录。");
      await sleep(5000);
    }
  }
  update("正在核对线上内容…", url);
  for (let n = 0; n < (exactRun ? 30 : 80); n++) {
    const current = await readCatalog();
    if (matches(current, expected)) return current;
    await sleep(5000);
  }
  throw new Error("已提交，暂未在官网读到全部改动。请稍后查看发布记录。");
}
