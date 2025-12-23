import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { title } = body
  
  if (!title) {
    throw createError({
        statusCode: 400,
        statusMessage: 'Title is required'
    })
  }

  return await prisma.todo.create({
    data: {
      title,
      status: 'active'
    }
  })
})
