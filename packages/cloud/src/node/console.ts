import type { Hono } from 'hono'
import { CloudError, requireId, requireText } from '../domain/errors.ts'
import type { Database } from './database.ts'
import type { AuthService, CloudUser } from './auth.ts'

function verified(user: CloudUser) {
  if (!user.emailVerified || !user.email) throw new CloudError(403, 'email-unverified')
  return user.email.trim().toLowerCase()
}

function roleOf(role: unknown) {
  if (role !== 'editor' && role !== 'reader') throw new CloudError(400, 'invalid-role')
  return role
}

export function registerConsole(app: Hono, db: Database, auth: AuthService) {
  const mutate = async (request: Request) => {
    await auth.assertCsrf(request)
    return auth.requireUser(request)
  }

  app.post('/api/profile', async c => {
    const user = await mutate(c.req.raw)
    const body = await c.req.json()
    const name = requireText(body?.name, 'invalid-name', 80)
    if (!['zh-CN', 'en'].includes(body.locale)) throw new CloudError(400, 'invalid-locale')
    await db.query('UPDATE users SET display_name=$2, locale=$3, updated_at=now() WHERE id=$1', [user.id, name, body.locale])
    return c.json({ name, locale: body.locale })
  })
  app.get('/api/devices', async c => {
    const user = await auth.requireUser(c.req.raw)
    const current = auth.sessionHash(c.req.raw)
    if (!current) throw new CloudError(403, 'browser-only')
    const devices = await db.query(`SELECT device_id AS id, device_kind AS kind, last_active AS "lastActive",
      id_hash=$2 AS current FROM sessions WHERE user_id=$1 AND expires_at>now()
      ORDER BY (id_hash=$2) DESC, last_active DESC`, [user.id, current])
    return c.json({ devices: devices.rows })
  })
  app.delete('/api/devices/:id', async c => {
    const user = await mutate(c.req.raw)
    const current = auth.sessionHash(c.req.raw)
    if (!current || c.req.header('authorization')) throw new CloudError(403, 'browser-only')
    const target = c.req.param('id')
    const result = await db.query(`DELETE FROM sessions WHERE user_id=$1 AND id_hash<>$2
      AND ($3::uuid IS NULL OR device_id=$3) AND EXISTS
      (SELECT 1 FROM sessions WHERE user_id=$1 AND id_hash=$2 AND expires_at>now())`,
    [user.id, current, target === 'others' ? null : requireId(target)])
    return c.json({ removed: result.rowCount })
  })
  app.get('/api/spaces', async c => {
    const user = await auth.requireUser(c.req.raw)
    const result = await db.query(`SELECT m.id, m.owner_id AS owner, COALESCE(u.display_name,u.name) AS name,
      m.role, m.member_id IS NULL AS pending FROM workspace_members m JOIN users u ON u.id=m.owner_id
      WHERE m.member_id=$1 OR (m.member_id IS NULL AND m.email=$2 AND m.owner_id<>$1)
      ORDER BY m.created_at DESC`, [user.id, user.emailVerified && user.email ? verified(user) : null])
    return c.json({ spaces: result.rows })
  })
  app.get('/api/members', async c => {
    const user = await auth.requireUser(c.req.raw)
    const members = await db.query(`SELECT m.id,m.email,m.role,m.member_id IS NULL AS pending,
      COALESCE(u.display_name,u.name) AS name FROM workspace_members m LEFT JOIN users u ON u.id=m.member_id
      WHERE m.owner_id=$1 ORDER BY m.created_at`, [user.id])
    return c.json({ members: members.rows })
  })
  app.post('/api/members', async c => {
    const user = await mutate(c.req.raw)
    const body = await c.req.json()
    const email = requireText(body?.email, 'invalid-email', 254).toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || user.email?.toLowerCase() === email) throw new CloudError(400, 'invalid-email')
    const inserted = await db.query(`INSERT INTO workspace_members(owner_id,email,role) VALUES ($1,$2,$3)
      ON CONFLICT DO NOTHING RETURNING id`, [user.id, email, roleOf(body.role)])
    if (!inserted.rowCount) throw new CloudError(409, 'already-invited')
    return c.json({ id: inserted.rows[0].id }, 201)
  })
  app.post('/api/members/:id/role', async c => {
    const user = await mutate(c.req.raw)
    const body = await c.req.json()
    const changed = await db.query('UPDATE workspace_members SET role=$3 WHERE owner_id=$1 AND id=$2', [user.id, requireId(c.req.param('id')), roleOf(body?.role)])
    if (!changed.rowCount) throw new CloudError(404, 'member-not-found')
    return c.json({ updated: true })
  })
  app.post('/api/spaces/:id/accept', async c => {
    const user = await mutate(c.req.raw)
    const updated = await db.query(`UPDATE workspace_members m SET member_id=$1, accepted_at=now()
      WHERE m.id=$2 AND m.email=$3 AND m.owner_id<>$1 AND m.member_id IS NULL
      AND NOT EXISTS (SELECT 1 FROM workspace_members p WHERE p.owner_id=m.owner_id AND p.member_id=$1)`,
    [user.id, requireId(c.req.param('id')), verified(user)])
    if (!updated.rowCount) throw new CloudError(404, 'invite-not-found')
    return c.json({ joined: true })
  })
  app.delete('/api/members/:id', async c => {
    const user = await mutate(c.req.raw)
    await db.query(`DELETE FROM workspace_members WHERE id=$2 AND
      (owner_id=$1 OR member_id=$1 OR (member_id IS NULL AND email=$3))`,
    [user.id, requireId(c.req.param('id')), user.emailVerified && user.email ? verified(user) : null])
    return c.json({ removed: true })
  })
  app.get('/api/spaces/:owner/documents', async c => {
    const user = await auth.requireUser(c.req.raw)
    const result = await db.query(`SELECT s.title,s.slug,s.allow_copy AS "allowCopy",s.created_at AS "createdAt"
      FROM shares s JOIN workspace_members m ON s.user_id=m.owner_id
      WHERE m.member_id=$1 AND m.owner_id=$2 AND s.audience='members' AND s.revoked_at IS NULL
        AND s.state='ready' ORDER BY s.created_at DESC`, [user.id, requireId(c.req.param('owner'))])
    return c.json({ documents: result.rows })
  })
}
