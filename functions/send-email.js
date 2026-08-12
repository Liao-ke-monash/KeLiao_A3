const sendCloudUrl = 'https://api.sendcloud.net/apiv2/mail/send'

const jsonResponse = (data, status = 200) => {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

export const onRequestPost = async (context) => {
  try {
    const formData = await context.request.formData()
    const recipient = formData.get('to')
    const subject = formData.get('subject')
    const message = formData.get('message')
    const attachment = formData.get('attachment')

    if (
      typeof recipient !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string' ||
      (attachment && typeof attachment === 'string')
    ) {
      return jsonResponse(
        {
          success: false,
          message: 'Recipient, subject and message are required.',
        },
        400,
      )
    }

    if (attachment && attachment.size > 5 * 1024 * 1024) {
      return jsonResponse(
        {
          success: false,
          message: 'The attachment must be smaller than 5 MB.',
        },
        400,
      )
    }

    const apiUser = context.env.SENDCLOUD_API_USER
    const apiKey = context.env.SENDCLOUD_API_KEY
    const fromAddress = context.env.SENDCLOUD_FROM

    if (!apiUser || !apiKey || !fromAddress) {
      return jsonResponse(
        {
          success: false,
          message: 'SendCloud settings are missing on the server.',
        },
        500,
      )
    }

    const sendCloudForm = new FormData()
    sendCloudForm.append('apiUser', apiUser)
    sendCloudForm.append('apiKey', apiKey)
    sendCloudForm.append('from', fromAddress)
    sendCloudForm.append('to', recipient)
    sendCloudForm.append('subject', subject)
    sendCloudForm.append('plain', message)
    if (attachment) {
      sendCloudForm.append('attachments', attachment, attachment.name || 'attachment')
    }

    const sendCloudResponse = await fetch(sendCloudUrl, {
      method: 'POST',
      body: sendCloudForm,
    })
    const sendCloudResult = await sendCloudResponse.json()

    if (!sendCloudResponse.ok || !sendCloudResult.result) {
      return jsonResponse(
        {
          success: false,
          message: sendCloudResult.message || 'SendCloud could not send the email.',
        },
        502,
      )
    }

    return jsonResponse({
      success: true,
      message: 'The email was sent successfully.',
    })
  } catch (error) {
    return jsonResponse(
      {
        success: false,
        message: error.message || 'The email server could not send the message.',
      },
      500,
    )
  }
}
