import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const { action, subscription, subscriptions } = req.body

  try {
    if (action === 'analyse') {
      // Analyse all subscriptions and flag waste
      const prompt = `You are a personal finance AI. Analyse this list of subscriptions and give brutally honest advice.

Subscriptions:
${subscriptions.map(s => `- ${s.name}: $${s.amount}/mo (status: ${s.status}, category: ${s.category})`).join('\n')}

Total monthly spend: $${subscriptions.reduce((t,s)=>t+s.amount,0).toFixed(2)}

Respond ONLY in this JSON format, no markdown:
{
  "verdict": "one punchy sentence about their subscription situation",
  "wastScore": <0-100 number representing how wasteful their spending is>,
  "topCuts": ["name 3 specific subscriptions they should cancel first with one reason each"],
  "savings": "<what they could save per year if they cut unused ones>",
  "insight": "one surprising or specific insight about their spending pattern"
}`

      const msg = await client.messages.create({
        model: 'claude-opus-4-5',
        max_tokens: 600,
        messages: [{ role: 'user', content: prompt }]
      })
      const raw = msg.content[0].text.replace(/```json|```/g, '').trim()
      return res.status(200).json(JSON.parse(raw))
    }

    if (action === 'cancel_letter') {
      // Generate a cancellation email for a specific subscription
      const prompt = `Write a firm, professional cancellation request email for ${subscription.name}.

Details:
- Service: ${subscription.name}
- Monthly cost: $${subscription.amount}
- Category: ${subscription.category}
- Reason: Cutting unnecessary expenses

Rules:
- Under 80 words
- Polite but firm — make it clear they want to cancel, not be retained
- Include a request for confirmation of cancellation
- No fluff, no apology for cancelling
- End with a clear deadline: "Please confirm cancellation within 48 hours."

Respond ONLY in JSON:
{
  "subject": "email subject line",
  "body": "full email body with \\n line breaks",
  "tip": "one practical tip for making sure the cancellation goes through"
}`

      const msg = await client.messages.create({
        model: 'claude-opus-4-5',
        max_tokens: 400,
        messages: [{ role: 'user', content: prompt }]
      })
      const raw = msg.content[0].text.replace(/```json|```/g, '').trim()
      return res.status(200).json(JSON.parse(raw))
    }

    if (action === 'negotiate') {
      // Generate a negotiation / retention offer script
      const prompt = `Write a short negotiation script someone can use to get a discount on ${subscription.name} ($${subscription.amount}/mo) by threatening to cancel.

Respond ONLY in JSON:
{
  "script": "exact words to say/type to the support agent, with \\n line breaks",
  "expectedDiscount": "realistic discount % they might get",
  "tip": "one tactical tip for this specific service"
}`

      const msg = await client.messages.create({
        model: 'claude-opus-4-5',
        max_tokens: 400,
        messages: [{ role: 'user', content: prompt }]
      })
      const raw = msg.content[0].text.replace(/```json|```/g, '').trim()
      return res.status(200).json(JSON.parse(raw))
    }

    return res.status(400).json({ error: 'Unknown action' })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'AI request failed' })
  }
}
