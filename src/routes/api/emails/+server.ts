import {error} from '@sveltejs/kit'
import {env} from 'cloudflare:workers'
import {PRIVATE_CF_SECRET} from '$app/env/private'
import type {RequestHandler} from './$types'

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

export const POST: RequestHandler = async ({request, getClientAddress}) => {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  if (!body || typeof body !== 'object') {
    error(400, 'Invalid request body')
  }

  const name = text(body.name, 60)
  const email = text(body.email, 60)
  const message = text(body.message, 1000)
  const token = text(body.token, 2048)

  if (name.length < 2 || message.length < 10 || !token || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    error(400, 'Invalid request body')
  }

  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({secret: PRIVATE_CF_SECRET, response: token, remoteip: getClientAddress()})
  })

  const result: {success?: boolean} = await verify.json()
  if (!result.success) {
    error(403, 'Invalid token')
  }

  // Service binding, the host is ignored
  const res = await env.API.fetch('https://api/inquiries', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({name, email, message})
  })

  if (!res.ok) {
    // TODO: remove debug detail
    error(502, `Inquiry failed: ${res.status}`)
  }

  return Response.json({success: true})
}
