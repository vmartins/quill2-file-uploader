import Quill from "quill"

const InlineBlot = Quill.import("blots/inline")

export default class FileBlot extends InlineBlot {
    static tagName = "A"
    static blotName = 'file'
    static className = 'quill-file-uploader'
    options = {}

    static create(file) {
        const node = super.create()
        
        node.dataset.file = JSON.stringify({
            url: file.url,
            name: file.name,
            size: file.size,
            type: file.type,
        })
        
        node.href = file.url

        if (FileBlot.options.forceDownload) {
            node.download = file.name
        }

        if (FileBlot.options.target) {
            node.target = FileBlot.options.target
        }

        if (!file.title) {
            node.textContent = file.name
        }

        return node
    }

    static formats(node) {
        const file = JSON.parse(node.dataset.file)
        file.title = node.textContent
        return file
    }

    removeChild(child) {
        const file = JSON.parse(child.parent.domNode.dataset.file)

        super.removeChild(child)
        if (FileBlot.options.remove && FileBlot.options.remove instanceof Function) {
            FileBlot.options.remove(file)
        }
    }
}

Quill.register("blots/file", FileBlot)