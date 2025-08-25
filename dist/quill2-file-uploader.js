import i from "quill";
const l = i.import("blots/inline");
class s extends l {
  static tagName = "A";
  static blotName = "file";
  static className = "quill-file-uploader";
  options = {};
  static create(e) {
    const t = super.create();
    return t.dataset.file = JSON.stringify({
      url: e.url,
      name: e.name,
      size: e.size,
      type: e.type
    }), t.href = e.url, s.options.forceDownload && (t.download = e.name), s.options.target && (t.target = s.options.target), e.title || (t.textContent = e.name), t;
  }
  static formats(e) {
    const t = JSON.parse(e.dataset.file);
    return t.title = e.textContent, t;
  }
  removeChild(e) {
    const t = JSON.parse(e.parent.domNode.dataset.file);
    super.removeChild(e), s.options.remove && s.options.remove instanceof Function && s.options.remove(t);
  }
}
i.register("blots/file", s);
class f {
  constructor(e, t) {
    this.quill = e, this.options = {
      accept: "*",
      multiple: !0,
      forceDownload: !0,
      ...t
    }, this.options.loadingClass && (s.className = this.options.loadingClass), s.options = this.options;
    const o = this.quill.getModule("toolbar"), n = document.getElementsByClassName("ql-file");
    if (n.length > 0) {
      let a = document.createElement("svg");
      a.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc.--><path d="M342.6 73.4C330.1 60.9 309.8 60.9 297.3 73.4L169.3 201.4C156.8 213.9 156.8 234.2 169.3 246.7C181.8 259.2 202.1 259.2 214.6 246.7L288 173.3L288 384C288 401.7 302.3 416 320 416C337.7 416 352 401.7 352 384L352 173.3L425.4 246.7C437.9 259.2 458.2 259.2 470.7 246.7C483.2 234.2 483.2 213.9 470.7 201.4L342.7 73.4zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 480C96 533 139 576 192 576L448 576C501 576 544 533 544 480L544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480C480 497.7 465.7 512 448 512L192 512C174.3 512 160 497.7 160 480L160 416z"/></svg>';
      const r = n[0];
      if (!r) return;
      r?.children.length <= 0 && n[0].appendChild(a);
    }
    o && o.addHandler("file", this.selectLocalFile.bind(this)), this.handleDrop = this.handleDrop.bind(this), this.quill.root.addEventListener("drop", this.handleDrop, !1);
  }
  selectLocalFile() {
    this.fileHolder = document.createElement("input"), this.fileHolder.setAttribute("type", "file"), this.fileHolder.setAttribute("accept", this.options.accept || "*"), this.options.multiple && this.fileHolder.setAttribute("multiple", !0), this.fileHolder.onchange = this.fileChanged.bind(this), this.fileHolder.click();
  }
  fileChanged() {
    Array.from(this.fileHolder.files).forEach((e) => {
      this.readAndUploadFile(e);
    });
  }
  readAndUploadFile(e) {
    if (this.options.upload)
      if (this.options.upload instanceof Function) {
        const t = this.options.upload(e);
        t && t instanceof Promise ? t.then((o) => {
          e.url = o, this.insertToEditor(e);
        }) : console.error("[fileUploader] upload function must return a promise");
      } else
        console.warn("[fileUploader] upload must return a function");
    else {
      const t = new FileReader();
      t.addEventListener("load", () => {
        e.url = t.result, this.insertToEditor(e);
      }, !1), t.readAsDataURL(e);
    }
  }
  insertToEditor(e) {
    const t = this.quill.getSelection(!0);
    this.quill.insertEmbed(t.index, s.blotName, e, i.sources.USER), t.index += e.name.length, this.quill.setSelection(t, i.sources.SILENT);
  }
  handleDrop(e) {
    if (e.stopPropagation(), e.preventDefault(), e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
      const t = document.getSelection();
      if (document.caretRangeFromPoint) {
        const o = document.caretRangeFromPoint(e.clientX, e.clientY);
        t && o && t.setBaseAndExtent(
          o.startContainer,
          o.startOffset,
          o.startContainer,
          o.startOffset
        );
      } else {
        const o = document.caretPositionFromPoint(e.clientX, e.clientY);
        t && o && t.setBaseAndExtent(
          o.offsetNode,
          o.offset,
          o.offsetNode,
          o.offset
        );
      }
      this.options.multiple ? Array.from(e.dataTransfer.files).forEach((o) => {
        this.readAndUploadFile(o);
      }) : this.readAndUploadFile(e.dataTransfer.files[0]);
    }
  }
}
export {
  f as default
};
