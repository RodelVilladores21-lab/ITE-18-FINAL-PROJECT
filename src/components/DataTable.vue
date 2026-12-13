<script setup>
defineProps({
  columns: Array,
  records: Array,
  showActions: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['edit', 'delete'])
</script>

<template>
  <div class="table-scroll">
    <table>
      <thead>
        <tr>
          <th v-for="column in columns" :key="column.key">
            {{ column.label }}
          </th>

          <th v-if="showActions">Actions</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="record in records" :key="record.id">
          <td v-for="column in columns" :key="column.key">
            {{
              column.format
                ? column.format(record[column.key], record)
                : record[column.key]
            }}
          </td>

          <td v-if="showActions">
            <button class="link" @click="emit('edit', record)">
              Edit
            </button>

            <button class="link danger" @click="emit('delete', record)">
              Delete
            </button>
          </td>
        </tr>

        <tr v-if="records.length === 0">
          <td :colspan="columns.length + (showActions ? 1 : 0)">
            No records found.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>