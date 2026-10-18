<template>
  <pre>{{ jsondata }}</pre>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPublicEventsViaAPI, fetchPublicImpactViaAPI } from '../services/cloudFunctionsService'

const route = useRoute()
const jsondata = ref('')

onMounted(async () => {
  const isImpact = route.path.includes('impact')

  try {
    if (isImpact) {
      const data = await fetchPublicImpactViaAPI()
      jsondata.value = JSON.stringify(data, null, 2)
    } else {
      const data = await fetchPublicEventsViaAPI()
      jsondata.value = JSON.stringify(data, null, 2)
    }
  } catch (err) {
    console.error('API fetch error:', err)
    jsondata.value = JSON.stringify({
      error: err.message || 'Failed to fetch data from API endpoint'
    }, null, 2)
  }
})
</script>

<style scoped>
pre {
  margin: 0;
  padding: 1.5rem;
  background-color: transparent;
  color: #111;
  font-family: SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
