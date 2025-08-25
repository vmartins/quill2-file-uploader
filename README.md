# Quill2 File Upload Module

A module for Quill rich text editor to allow files to be uploaded to a server.
Adds a button to the toolbar for users to click, also handles drag and drop files.

For any Quill version (even `2.0.3`). 

## Install

```bash
npm install https://github.com/vmartins/quill2-file-uploader.git
```

## Example

```javascript

import Quill from "quill"
import FileUploader from 'quill2-file-uploader'

Quill.register('modules/fileUploader', FileUploader)

const quill = new Quill('#editor', {
    // ...
    modules: {
        // ...
        fileUploader: {
            target: null,
            forceDownload: true,
            multiple: true,
            accept: "*",
            upload: (file) => new Promise((resolve, reject) => {
                // here is your upload function, e.g.:
                const formData = new FormData()
                formData.append('image', file)

                fetch('/upload-endpoint', {
                    method: 'POST',
                    body: formData
                }).then(response => {
                    resolve(response.url)
                })
            }),
            remove: (file) => {
                // here is your function to delete a file
            },
        },
    },
})

```

## Options
|Options|Type|Description|
|---|---|---|
| ```target``` | String | HTML &lt;a&gt; [target](https://www.w3schools.com/tags/att_a_target.asp) Attribute |
| ```forceDownload``` | Boolean | Force download file when clicking on the link |
| ```multiple``` | Boolean | Allow upload of more than one file |
| ```accept``` | String | Specify what [file types](https://www.w3schools.com/tags/att_input_accept.asp) the user can pick |
| ```upload```| Function | Upload the file to the server. Should return a Promise with the file's URL ```resolve("http://...")```.
| ```remove``` | Function | Delete the file on the server |