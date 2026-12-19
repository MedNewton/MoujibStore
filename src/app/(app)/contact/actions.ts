'use server'

import { getPayloadClient } from '@/lib/store'

const FORM_TITLE = 'نموذج اتصل بنا'

export async function sendMessage(
  _prev: { ok: boolean; message: string } | null,
  formData: FormData,
): Promise<{ ok: boolean; message: string }> {
  if (formData.get('website')) return { ok: false, message: 'تعذر الإرسال' }
  const name = String(formData.get('name') || '').trim()
  const phone = String(formData.get('phone') || '').trim()
  const message = String(formData.get('message') || '').trim()
  if (name.length < 2 || phone.length < 6 || message.length < 3) {
    return { ok: false, message: 'المرجو ملء الاسم والهاتف والرسالة' }
  }

  const payload = await getPayloadClient()
  let form = (
    await payload.find({ collection: 'forms', where: { title: { equals: FORM_TITLE } }, limit: 1, overrideAccess: true })
  ).docs[0]
  if (!form) {
    form = await payload.create({
      collection: 'forms',
      overrideAccess: true,
      data: {
        title: FORM_TITLE,
        fields: [
          { blockType: 'text', name: 'name', label: 'الاسم', required: true },
          { blockType: 'text', name: 'phone', label: 'الهاتف', required: true },
          { blockType: 'textarea', name: 'message', label: 'الرسالة', required: true },
        ],
        confirmationType: 'message',
      },
    })
  }

  await payload.create({
    collection: 'form-submissions',
    overrideAccess: true,
    data: {
      form: form.id,
      submissionData: [
        { field: 'name', value: name },
        { field: 'phone', value: phone },
        { field: 'message', value: message },
      ],
    },
  })

  return { ok: true, message: 'شكرًا! توصلنا برسالتك وسنتصل بك قريبًا.' }
}
