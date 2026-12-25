/* Example behavior only. Not part of the design system build. */

function closest(element, selector) {
  return element instanceof Element ? element.closest(selector) : null;
}

function announce(message) {
  const region = document.querySelector("[data-ext-live]");
  if (region) region.textContent = message;
}

document.addEventListener("click", (event) => {
  const target = event.target;

  const opener = closest(target, "[data-ext-open]");
  if (opener) {
    const dialog = document.getElementById(opener.dataset.extOpen);
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
    return;
  }

  const closer = closest(target, "[data-ext-close]");
  if (closer) {
    const dialog = closer.closest("dialog");
    if (dialog) dialog.close();
    return;
  }

  const dismiss = closest(target, "[data-ext-dismiss]");
  if (dismiss) {
    const toast = dismiss.closest(".ext-toast");
    if (toast) toast.remove();
    return;
  }

  const trigger = closest(target, "[data-ext-toast]");
  if (trigger) {
    showToast(trigger.dataset.extToast || "LINK COPIED");
    return;
  }

  const copy = closest(target, "[data-ext-copy]");
  if (copy) {
    const value =
      copy.dataset.extCopy ||
      document.querySelector(copy.dataset.extCopyFrom || "")?.value ||
      "";
    copyText(value, copy);
    return;
  }

  const tab = closest(target, '[role="tab"]');
  if (tab) {
    activateTab(tab);
    return;
  }

  const toggle = closest(target, "[data-ext-password-toggle]");
  if (toggle) {
    const input = document.getElementById(toggle.dataset.extPasswordToggle);
    if (input instanceof HTMLInputElement) {
      const shown = input.type === "text";
      input.type = shown ? "password" : "text";
      toggle.setAttribute("aria-pressed", String(!shown));
      toggle.textContent = shown ? "[ show ]" : "[ hide ]";
    }
  }
});

document.addEventListener("keydown", (event) => {
  const tab = closest(event.target, '[role="tab"]');
  if (!tab) return;

  const list = tab.closest('[role="tablist"]');
  const tabs = list ? Array.from(list.querySelectorAll('[role="tab"]')) : [];
  const index = tabs.indexOf(tab);
  if (index === -1) return;

  let next = -1;
  if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
  if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = tabs.length - 1;

  if (next !== -1) {
    event.preventDefault();
    tabs[next].focus();
    activateTab(tabs[next]);
  }
});

function activateTab(tab) {
  const list = tab.closest('[role="tablist"]');
  if (!list) return;

  for (const item of list.querySelectorAll('[role="tab"]')) {
    const selected = item === tab;
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(item.getAttribute("aria-controls") || "");
    if (panel) panel.hidden = !selected;
  }
}

function showToast(message) {
  let region = document.querySelector(".ext-toast-region");
  if (!region) {
    region = document.createElement("div");
    region.className = "ext-toast-region";
    region.setAttribute("aria-live", "polite");
    document.body.append(region);
  }

  const toast = document.createElement("div");
  toast.className = "ext-toast";
  toast.setAttribute("role", "status");

  const glyph = document.createElement("span");
  glyph.className = "ext-toast__glyph";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = "[ok]";

  const text = document.createElement("span");
  text.className = "ext-toast__message";
  text.textContent = message;

  const close = document.createElement("button");
  close.className = "ext-toast__close";
  close.type = "button";
  close.innerHTML =
    '<span aria-hidden="true">[x]</span><span class="ext-sr-only">Dismiss notification</span>';
  close.addEventListener("click", () => toast.remove());

  toast.append(glyph, text, close);
  region.append(toast);

  while (region.children.length > 3) region.firstElementChild?.remove();

  window.setTimeout(() => {
    if (toast.isConnected) toast.remove();
  }, 5000);
}

async function copyText(value, button) {
  if (!value) return;
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const field = document.createElement("textarea");
    field.className = "ex__clipboard-proxy";
    field.value = value;
    field.setAttribute("readonly", "");
    document.body.append(field);
    field.select();
    document.execCommand("copy");
    field.remove();
  }
  if (button) {
    const original = button.textContent;
    button.textContent = "[ok] copied";
    window.setTimeout(() => {
      button.textContent = original;
    }, 1600);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const zone = document.querySelector("[data-ext-dropzone]");
  if (!zone) return;

  const status = zone.parentElement?.querySelector("[data-ext-dropzone-status]");

  for (const type of ["dragenter", "dragover"]) {
    zone.addEventListener(type, (event) => {
      event.preventDefault();
      zone.dataset.extState = "drag";
    });
  }

  for (const type of ["dragleave", "drop"]) {
    zone.addEventListener(type, (event) => {
      event.preventDefault();
      delete zone.dataset.extState;
    });
  }

  zone.addEventListener("drop", (event) => {
    const files = event.dataTransfer?.files;
    if (files && status) {
      status.textContent = `${files.length} file${files.length === 1 ? "" : "s"} ready to upload.`;
    }
  });

  const input = zone.querySelector('input[type="file"]');
  input?.addEventListener("change", () => {
    const count = input.files ? input.files.length : 0;
    if (status) {
      status.textContent = `${count} file${count === 1 ? "" : "s"} selected.`;
    }
  });
});
