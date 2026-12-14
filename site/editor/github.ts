import { base64, documents } from './workspace.ts'
import type { Workspace } from './workspace.ts'

export async function github(repository: string, ref: string, token: string): Promise<Workspace> {
  const repo = repository.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '').replace(/\.git$/, '')
  if (!/^[\w-]+\/[\w.-]+$/.test(repo) || /^\.+$/.test(repo.split('/')[1]!)) throw Error('repo')
  const root = '/repos/' + repo
  async function request(path: string, body?: object, raw = false) {
    const response = await fetch('https://api.github.com' + path, {
      method: body ? 'POST' : 'GET', redirect: 'error', cache: 'no-store', credentials: 'omit',
      headers: {
        Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        ...(token && { Authorization: 'Bearer ' + token }),
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
    })
    if (!response.ok) throw Error(response.status === 403 ? 'denied' : 'repo')
    return response
  }

  const branch: string = ref.trim() || (await (await request(root)).json()).default_branch
  const head = async (): Promise<string> => (await (await request(root + '/branches/' + encodeURIComponent(branch))).json()).commit.sha
  let revision = await head()
  const tree = await (await request(root + '/git/trees/' + revision + '?recursive=1')).json()
  if (tree.truncated) throw Error('large')
  const committed = new Map<string, Blob>()
  const blobs = new Map<string, string>()
  for (const item of tree.tree) if (item.type === 'blob' && item.mode !== '120000') blobs.set(item.path, item.sha)
  return {
    name: repo, branch, paths: documents([...blobs.keys()]),
    async read(path) {
      if (committed.has(path)) return committed.get(path)!
      const sha = blobs.get(path)
      if (!sha) throw Error('asset')
      return (await request(root + '/git/blobs/' + sha, undefined, true)).blob()
    },
    save: token ? async (_, _original, files, message) => {
      // Bind all files to one commit and reject even a concurrent update during upload.
      if (await head() !== revision) throw Error('conflict')
      const additions = await Promise.all([...files].map(async ([path, file]) => ({ path, contents: await base64(file) })))
      const response = await request('/graphql', {
        query: 'mutation Save($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input:$input) { commit { oid } } }',
        variables: { input: { branch: { repositoryNameWithOwner: repo, branchName: branch },
          expectedHeadOid: revision, message: { headline: message }, fileChanges: { additions } } },
      })
      const result = await response.json()
      const oid = result.data?.createCommitOnBranch?.commit?.oid
      if (!oid) throw Error(await head() === revision ? 'denied' : 'conflict')
      revision = oid
      for (const [path, file] of files) committed.set(path, file)
    } : undefined,
  }
}
