import Quill from "quill"
import FileBlot from "./blots/file.js"

export default class FileUploader {
    constructor(quill, options) {
        this.quill = quill
        this.options = {
            ...{
                accept: "*",
                multiple: true,
                forceDownload: true,
            },
            ...options
        }

        if (this.options.loadingClass) {
            FileBlot.className = this.options.loadingClass
        }

        FileBlot.options = this.options

        const toolbar = this.quill.getModule("toolbar")

        const _elements = document.getElementsByClassName("ql-file")
        if (_elements.length > 0) {
            let node = document.createElement("svg")
            node.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc.--><path d="M342.6 73.4C330.1 60.9 309.8 60.9 297.3 73.4L169.3 201.4C156.8 213.9 156.8 234.2 169.3 246.7C181.8 259.2 202.1 259.2 214.6 246.7L288 173.3L288 384C288 401.7 302.3 416 320 416C337.7 416 352 401.7 352 384L352 173.3L425.4 246.7C437.9 259.2 458.2 259.2 470.7 246.7C483.2 234.2 483.2 213.9 470.7 201.4L342.7 73.4zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 480C96 533 139 576 192 576L448 576C501 576 544 533 544 480L544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480C480 497.7 465.7 512 448 512L192 512C174.3 512 160 497.7 160 480L160 416z"/></svg>`

            const _element = _elements[0]
            if (!_element) return
            if (_element?.children.length <= 0) _elements[0].appendChild(node)
        }

        if (toolbar) {
            toolbar.addHandler('file', this.selectLocalFile.bind(this))
        }

        this.handleDrop = this.handleDrop.bind(this)
        this.quill.root.addEventListener("drop", this.handleDrop, false)
    }

    selectLocalFile() {
        this.fileHolder = document.createElement("input")
        this.fileHolder.setAttribute("type", "file")
        this.fileHolder.setAttribute("accept", this.options.accept || "*")

        if (this.options.multiple) {
            this.fileHolder.setAttribute("multiple", true)
        }

        this.fileHolder.onchange = this.fileChanged.bind(this)
        this.fileHolder.click()
    }

    fileChanged() {
        Array.from(this.fileHolder.files).forEach(file => {
            this.readAndUploadFile(file)
        })
    }

    readAndUploadFile(file) {
        if (this.options.upload) {
            if (this.options.upload instanceof Function) {
                const result = this.options.upload(file)
                if (result && result instanceof Promise) {
                    result.then(url => {
                        file.url = url
                        this.insertToEditor(file)
                    })
                } else {
                    console.error("[fileUploader] upload function must return a promise")
                }
            } else {
                console.warn("[fileUploader] upload must return a function")
            }
        } else {
            const fileReader = new FileReader()

            fileReader.addEventListener("load", () => {
                file.url = fileReader.result
                this.insertToEditor(file)
            }, false)

            fileReader.readAsDataURL(file)
        }
    }

    insertToEditor(file) {
        const range = this.quill.getSelection(true)

        this.quill.insertEmbed(range.index, FileBlot.blotName, file, Quill.sources.USER)

        range.index += file.name.length
        this.quill.setSelection(range, Quill.sources.SILENT)
    }

    handleDrop(evt) {
        evt.stopPropagation()
        evt.preventDefault()

        if (
            evt.dataTransfer &&
            evt.dataTransfer.files &&
            evt.dataTransfer.files.length
        ) {
            const selection = document.getSelection()
            if (document.caretRangeFromPoint) { // Safari
                const range = document.caretRangeFromPoint(evt.clientX, evt.clientY)
                if (selection && range) {
                    selection.setBaseAndExtent(
                        range.startContainer,
                        range.startOffset,
                        range.startContainer,
                        range.startOffset
                    )
                }
            } else {
                const range = document.caretPositionFromPoint(evt.clientX, evt.clientY)
                if (selection && range) {
                    selection.setBaseAndExtent(
                        range.offsetNode,
                        range.offset,
                        range.offsetNode,
                        range.offset
                    )
                }
            }

            if (this.options.multiple) {
                Array.from(evt.dataTransfer.files).forEach(file => {
                    this.readAndUploadFile(file)
                })
            } else {
                this.readAndUploadFile(evt.dataTransfer.files[0])
            }
        }
    }
}
