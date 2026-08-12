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
    const body = await context.request.json()
    const question = typeof body.question === 'string' ? body.question.trim() : ''
    const apiKey = context.env.DEEPSEEK_API_KEY

    if (question.length < 10 || question.length > 500) {
      return jsonResponse(
        { success: false, message: 'Please enter a question between 10 and 500 characters.' },
        400,
      )
    }

    if (!apiKey) {
      return jsonResponse(
        { success: false, message: 'DeepSeek settings are missing on the server.' },
        500,
      )
    }

    const systemMessage = 'You are a health information assistant for older adults and carers in Australia. Give a short answer using simple English. Give general wellbeing information only. Do not diagnose illness, prescribe medicine, or replace a doctor. If the question suggests an emergency, tell the user to call 000. End with this exact sentence: This information is general and does not replace advice from a health professional.'

    const deepSeekResponse = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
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
      return jsonResponse(
        { success: false, message: 'DeepSeek could not answer the question. Please try again later.' },
        502,
      )
    }

    return jsonResponse({ success: true, answer })
  } catch {
    return jsonResponse(
      { success: false, message: 'The health assistant could not process the question.' },
      500,
    )
  }
}
