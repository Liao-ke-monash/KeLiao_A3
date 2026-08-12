import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import multer from 'multer'


dotenv.config({ path: '.env.local' })

const app = express()
const port = process.env.PORT || 3001
const sendCloudUrl = 'https://api.sendcloud.net/apiv2/mail/send'


const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
})

app.use(cors())
app.use(express.json())

app.get('/health', (request, response) => {
  response.json({ success: true, message: 'Email server is running.' })
})

app.post('/send-email', upload.single('attachment'), async (request, response) => {
  const { to, subject, message } = request.body
  const attachment = request.file

  if (!to || !subject || !message) {
    response.status(400).json({
      success: false,
      message: 'Recipient, subject and message are required.',
    })
    return
  }

  if (
    !process.env.SENDCLOUD_API_USER ||
    !process.env.SENDCLOUD_API_KEY ||
    !process.env.SENDCLOUD_FROM
  ) {
    response.status(500).json({
      success: false,
      message: 'SendCloud settings are missing in .env.local.',
    })
    return
  }

  try {
    const sendCloudForm = new FormData()
    sendCloudForm.append('apiUser', process.env.SENDCLOUD_API_USER)
    sendCloudForm.append('apiKey', process.env.SENDCLOUD_API_KEY)
    sendCloudForm.append('from', process.env.SENDCLOUD_FROM)
    sendCloudForm.append('to', to)
    sendCloudForm.append('subject', subject)
    sendCloudForm.append('plain', message)
    if (attachment) {
      sendCloudForm.append(
        'attachments',
        new Blob([attachment.buffer], { type: attachment.mimetype }),
        attachment.originalname,
      )
    }

    const sendCloudResponse = await fetch(sendCloudUrl, {
      method: 'POST',
      body: sendCloudForm,
    })
    const sendCloudResult = await sendCloudResponse.json()

    if (!sendCloudResponse.ok || !sendCloudResult.result) {
      response.status(502).json({
        success: false,
        message: sendCloudResult.message || 'SendCloud could not send the email.',
      })
      return
    }

    response.json({
      success: true,
      message: 'The email was sent successfully.',
    })
  } catch (error) {
    response.status(500).json({
      success: false,
      message: error.message || 'The email server could not send the message.',
    })
  }
})

app.post('/deepseek-health', async (request, response) => {
  const question = typeof request.body.question === 'string' ? request.body.question.trim() : ''

  if (question.length < 10 || question.length > 500) {
    response.status(400).json({
      success: false,
      message: 'Please enter a question between 10 and 500 characters.',
    })
    return
  }

  if (!process.env.DEEPSEEK_API_KEY) {
    response.status(500).json({
      success: false,
      message: 'DeepSeek settings are missing in .env.local.',
    })
    return
  }

  const systemMessage = 'You are a health information assistant for older adults and carers in Australia. Give a short answer using simple English. Give general wellbeing information only. Do not diagnose illness, prescribe medicine, or replace a doctor. If the question suggests an emergency, tell the user to call 000. End with this exact sentence: This information is general and does not replace advice from a health professional.'

  try {
    const deepSeekResponse = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-v4-flash',
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: question },
        ],
        stream: false,
      }),
    })
    const deepSeekData = await deepSeekResponse.json()
    const answer = deepSeekData.choices?.[0]?.message?.content

    if (!deepSeekResponse.ok || !answer) {
      response.status(502).json({
        success: false,
        message: 'DeepSeek could not answer the question. Please try again later.',
      })
      return
    }

    response.json({ success: true, answer })
  } catch {
    response.status(500).json({
      success: false,
      message: 'The health assistant could not process the question.',
    })
  }
})

app.use((error, request, response, _next) => {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
    response.status(400).json({
      success: false,
      message: 'The attachment must be smaller than 5 MB.',
    })
    return
  }

  response.status(500).json({
    success: false,
    message: 'The email server encountered an error.',
  })
})

app.listen(port, () => {
  console.log(`Email server is running at http://localhost:${port}`)
})
