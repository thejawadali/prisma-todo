<script setup lang="ts">
import type { Todo } from '@prisma/client'

const { data: todos, refresh } = await useFetch<Todo[]>('/api/todos')

const newTodoTitle = ref('')
const loading = ref(false)

async function addTodo() {
  if (!newTodoTitle.value.trim() || loading.value) return
  
  loading.value = true
  try {
    await $fetch('/api/todos', {
      method: 'POST',
      body: { title: newTodoTitle.value }
    })
    newTodoTitle.value = ''
    await refresh()
  } catch (error) {
    console.error('Failed to add todo', error)
  } finally {
    loading.value = false
  }
}

async function toggleTodo(todo: Todo) {
  const newStatus = todo.status === 'active' ? 'inActive' : 'active' // Assuming 'inActive' based on schema enum, or usually 'completed'. Schema has 'inActive'.
  
  // Optimistic update could be done here, but keeping it simple with refresh for now to ensure consistency
  try {
    await $fetch(`/api/todos/${todo.id}`, {
      method: 'PATCH',
      body: { status: newStatus }
    })
    await refresh()
  } catch (error) {
    console.error('Failed to update todo', error)
  }
}

async function deleteTodo(id: string) {
  if (!confirm('Are you sure?')) return

  try {
    await $fetch(`/api/todos/${id}`, {
      method: 'DELETE'
    })
    await refresh()
  } catch (error) {
    console.error('Failed to delete todo', error)
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
      <div class="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <h1 class="text-xl font-semibold text-gray-800">My Todos</h1>
      </div>

      <div class="p-6">
        <form @submit.prevent="addTodo" class="flex gap-2 mb-6">
          <input 
            v-model="newTodoTitle"
            type="text" 
            placeholder="What needs to be done?" 
            class="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-4 py-2 border"
            :disabled="loading"
          />
          <button 
            type="submit"
            :disabled="loading || !newTodoTitle"
            class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {{ loading ? 'Adding...' : 'Add' }}
          </button>
        </form>

        <ul class="space-y-3">
          <li v-for="todo in todos" :key="todo.id" class="flex items-center justify-between group p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors">
            <div class="flex items-center gap-3 overflow-hidden">
              <input 
                type="checkbox" 
                :checked="todo.status !== 'active'" 
                @change="toggleTodo(todo)"
                class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
              />
              <span 
                :class="[
                  'truncate select-none cursor-pointer',
                  todo.status !== 'active' ? 'text-gray-400 line-through' : 'text-gray-700'
                ]"
                @click="toggleTodo(todo)"
              >
                {{ todo.title }}
              </span>
            </div>
            
            <button 
              @click="deleteTodo(todo.id)"
              class="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1"
              title="Delete"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 000-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
            </button>
          </li>
          
          <li v-if="todos?.length === 0" class="text-center text-gray-500 py-4">
            No todos yet. Add one above!
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

