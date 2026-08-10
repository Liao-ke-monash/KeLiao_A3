// Cloudflare Pages Function for sending one email with one attachment.
// The SendCloud key stays on the server and is never sent to the browser.

const sendCloudUrl = 'https://api.sendcloud.net/apiv2/mail/send'

const jsonResponse = (data, status = 200) => {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

// POST /send-email is the route used by EmailView.vue.
export const onRequestPost = async (context) => {
  try {
    // Read the form and file sent by the Vue page.
    const formData = await context.request.formData()
    const recipient = formData.get('to')
    const subject = formData.get('subject')
    const message = formData.get('message')
    const attachment = formData.get('attachment')

    if (
      typeof recipient !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string' ||
      !attachment ||
      typeof attachment === 'string'
    ) {
      return jsonResponse(
        {
          success: false,
          message: 'Recipient, subject, message and attachment are required.',
        },
        400,
      )
    }

    if (attachment.size > 5 * 1024 * 1024) {
      return jsonResponse(
        {
          success: false,
          message: 'The attachment must be smaller than 5 MB.',
        },
        400,
      )
    }

    // These values are added in Cloudflare Pages as encrypted secrets.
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

    // SendCloud receives a new server-side form with the private API key.
    const sendCloudForm = new FormData()
    sendCloudForm.append('apiUser', apiUser)
    sendCloudForm.append('apiKey', apiKey)
    sendCloudForm.append('from', fromAddress)
    sendCloudForm.append('to', recipient)
    sendCloudForm.append('subject', subject)
    sendCloudForm.append('plain', message)
    sendCloudForm.append('attachments', attachment, attachment.name || 'attachment')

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
