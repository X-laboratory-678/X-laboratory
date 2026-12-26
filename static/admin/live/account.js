import { authorize, project, publish } from "./publish.js";

const issuer = "https://sveltia-cms-auth.fangx6531.workers.dev";
const [owner, repository] = project.split("/");
const production = new URL("https://" + owner + ".github.io/" + repository + "/admin/");
const $ = (selector) => document.querySelector(selector);

// Keep the credential out of drafts, DOM attributes, messages to the frame,
// history and URLs. Only GitHub's API receives it after authentication.
export function publisher(report) {
  let token = "";
  let popup, watch, closed;
  let attempt = 0;
  // Only fixed interface markup is shared between the two editors.
  const template = document.createElement("template");
  template.innerHTML = `
  <dialog id="auth" aria-labelledby="auth-title">
    <div class="row"><h2 id="auth-title">连接发布账号</h2><button type="button" data-close>关闭</button></div>
    <section id="sign-in">
      <p>用有本站写入权限的 GitHub 账号登录。连接后，点一次「一键发布」即可提交改动。</p>
      <button id="login" type="button" class="primary">使用 GitHub 登录</button>
      <p>通过实验室配置的 Sveltia CMS Authenticator 登录。GitHub 的公开仓库授权范围包括你有权写入的其他公开仓库。</p>
      <details>
        <summary id="limited">仅授权 X-laboratory 仓库</summary>
        <ol>
          <li>使用网站所属账号打开 <a href="https://github.com/settings/personal-access-tokens/new?name=X-Laboratory+publisher&amp;target_name=X-laboratory-678&amp;expires_in=7&amp;actions=write" target="_blank" rel="noopener noreferrer">GitHub 授权设置 ↗</a>。</li>
          <li>选择 <b>Only select repositories</b>，只选 <b>X-laboratory</b>。确认 <b>Actions</b> 是 <b>Read and write</b>，再生成令牌。</li>
          <li>将令牌粘贴到下方。它只在此页面的内存中使用，刷新或退出时清除。</li>
        </ol>
        <label for="access">本站专用令牌</label>
        <input id="access" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="300">
        <button type="button" class="secondary" id="connect">连接本站</button>
      </details>
      <p>没有发布权限也能改稿。选择「交稿」，把改稿链接或文件交给维护者。</p>
    </section>
    <section id="connected" hidden><p>本站发布账号已连接。刷新页面或断开连接后需要重新登录。</p><button type="button" id="logout" class="secondary">断开连接</button></section>
    <p class="error" role="alert" id="auth-message"></p>
  </dialog>`;
  document.body.append(template.content);
  const dialog = $("#auth");
  const hint = $("#auth-message");
  function stop() {
    clearInterval(watch);
    clearTimeout(closed);
    if (popup && !popup.closed) popup.close();
    popup = null;
    window.removeEventListener("message", message);
  }
  function ready() {
    $("#login").disabled = $("#connect").disabled = false;
    $("#access").value = "";
    $("#account").textContent = token ? "已连接" : "登录";
    $("#connected").hidden = !token;
    $("#sign-in").hidden = Boolean(token);
  }
  function disconnect() {
    token = "";
    attempt++;
    stop();
    ready();
    dialog.close();
  }
  function open() {
    const page = location.pathname.replace(/index\.html$/, "");
    if (location.origin !== production.origin || ![production.pathname, production.pathname + "live/"].includes(page) ||
        window.top !== window.self) {
      report("请在 X-Laboratory 正式网站登录发布。", true);
      return;
    }
    hint.textContent = "";
    ready();
    dialog.showModal();
  }
  async function verify(value) {
    const id = ++attempt;
    stop();
    $("#access").value = "";
    $("#connect").disabled = $("#login").disabled = true;
    hint.textContent = "正在检查本站发布权限…";
    try {
      await authorize(value);
      if (id !== attempt || !dialog.open) return;
      token = value;
      ready();
      dialog.close();
      report("已连接 GitHub，可以一键发布本次改动。");
    } catch (err) {
      if (id !== attempt) return;
      hint.textContent = err instanceof TypeError ? "暂时无法连接 GitHub，请检查网络后重试。" : err.message;
      ready();
    }
  }
  function message(event) {
    if (!popup || event.origin !== issuer || event.source !== popup || typeof event.data !== "string") return;
    if (event.data === "authorizing:github") {
      popup.postMessage(event.data, issuer);
      return;
    }
    const success = "authorization:github:success:";
    if (event.data.startsWith(success)) {
      try {
        const data = JSON.parse(event.data.slice(success.length));
        if (data.provider === "github" && typeof data.token === "string" && data.token.length > 10) {
          verify(data.token);
          return;
        }
      } catch { /* Only a complete response from this popup can authorize. */ }
    } else if (!event.data.startsWith("authorization:github:error:")) return;
    stop();
    hint.textContent = "GitHub 登录未完成。请重试，或选择仅授权本站。";
    ready();
  }
  $("#account").onclick = open;
  $("#login").onclick = () => {
    stop();
    const url = new URL("/auth", issuer);
    url.search = new URLSearchParams({ provider: "github", site_id: location.hostname, scope: "public_repo" });
    popup = window.open(url.href, "_blank", "popup,width=640,height=760");
    if (!popup) {
      hint.textContent = "浏览器已拦截登录窗口。请允许弹窗，或选择仅授权本站。";
      return;
    }
    window.addEventListener("message", message);
    hint.textContent = "请在 GitHub 窗口中确认授权。";
    watch = setInterval(() => {
      if (popup?.closed) {
        clearInterval(watch);
        closed = setTimeout(() => {
          stop();
          hint.textContent = "登录窗口已关闭，可重新登录或选择仅授权本站。";
        }, 500);
      }
    }, 500);
  };
  $("#connect").onclick = () => {
    const value = $("#access").value.trim();
    if (!/^github_pat_[a-zA-Z0-9_]{25,}$/.test(value)) {
      hint.textContent = "请使用 GitHub 生成的细粒度令牌。";
      return;
    }
    verify(value);
  };
  $("#logout").onclick = () => {
    disconnect();
    report("已断开连接，改动仍保留在本标签页。");
  };
  dialog.addEventListener("close", () => {
    attempt++;
    stop();
    $("#access").value = "";
  });
  window.addEventListener("pagehide", disconnect);
  return {
    get connected() { return Boolean(token); },
    open,
    async send(packets, update) {
      if (!token) return;
      try { return await publish(packets, token, update); }
      catch (error) {
        if ([401, 403, 404].includes(error.status)) disconnect();
        throw error;
      }
    }
  };
}
