# Select files and read FormData in Vue

Set `name` to include selected files in the form. `accept` restricts file types,
`maxFiles` limits the count, and `required` enables native validation when the
list is empty. The `change:files` event exposes the new selection in `newValue`.

Save the `file-upload` example as `FileUploadExample.vue`. Choose a text file,
submit the form to read its name from `FormData`, then remove it with the
keyboard. The example reads the file names locally. An application supplies
its own upload endpoint or submits the form to a server.
