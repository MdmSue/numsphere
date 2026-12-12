import { getStore } from '@netlify/blobs'

// Only the assessment server should write a marker, after accepting a submission.
// Keys contain a stable, server-generated student HMAC, never a student name or ID.
const types = ['quiz','test','final']
export async function countStudents(store) {
  const sets = Object.fromEntries(types.map(type => [type,new Set()]))
  for await (const {blobs} of store.list({prefix:'accepted/',paginate:true})) {
    for (const {key} of blobs) {
      const match = /^accepted\/(quiz|test|final)\/([a-f0-9]{64})$/.exec(key)
      if (match) sets[match[1]].add(match[2])
    }
  }
  return Object.fromEntries(types.map(type => [type,sets[type].size]))
}
export default async request => {
  if (request.method !== 'GET') return new Response(null,{status:405})
  try {
    const counts = await countStudents(getStore('numsphere-dbm30243-activity'))
    return Response.json(counts,{headers:{'Cache-Control':'public, max-age=60'}})
  } catch {
    return new Response(null,{status:503})
  }
}
