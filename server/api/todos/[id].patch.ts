import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const { status } = body

  return await prisma.todo.update({
    where: { id },
    data: { status }
  })
})
