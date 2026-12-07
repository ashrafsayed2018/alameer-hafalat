'use client'

import { useRef } from 'react'
import { Editor } from '@tinymce/tinymce-react'
import { compressImage, randomFileName } from '../../lib/compressImage'
import { createClient } from '../../lib/supabase/client'

// Pasted/dropped images go to the gallery bucket instead of being embedded
// as base64 inside the post HTML (which bloated every posts query).
async function uploadEditorImage(blobInfo) {
  const blob = blobInfo.blob()
  const original = new File([blob], blobInfo.filename() || 'image', { type: blob.type })
  const file = await compressImage(original)
  const name = randomFileName(file)
  const supabase = createClient()
  const { error } = await supabase.storage
    .from('gallery')
    .upload(name, file, { contentType: file.type, upsert: false, cacheControl: '31536000' })
  if (error) throw new Error(error.message)
  return supabase.storage.from('gallery').getPublicUrl(name).data.publicUrl
}

export default function RichEditor({ value, onChange }) {
  const editorRef = useRef(null)

  return (
    <Editor
      apiKey="ccgla7ohunwe2tytetrl8zns3ccb529r88v7pi8g194gvdar"
      onInit={(evt, editor) => (editorRef.current = editor)}
      value={value}
      onEditorChange={(newValue) => onChange(newValue)}
      init={{
        height: 450,
        menubar: false,
        directionality: 'rtl',
        language: 'ar',
        plugins: 'anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount',
        toolbar: 'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table | align lineheight | numlist bullist indent outdent | emoticons charmap | removeformat',
        content_style: `
          body {
            font-family: 'Tajawal', Tahoma, Arial, sans-serif;
            font-size: 16px;
            direction: rtl;
            text-align: right;
            padding: 12px 16px;
            color: #374151;
            line-height: 1.8;
          }
        `,
        images_upload_handler: uploadEditorImage,
        automatic_uploads: true,
        paste_data_images: true,
        branding: false,
        promotion: false,
        resize: true,
        statusbar: true,
        elementpath: false,
      }}
    />
  )
}
