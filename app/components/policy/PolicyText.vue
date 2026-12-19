<script setup lang="ts">
import { policyBlanks, type PolicyBlankKey } from '~/content/policies'

// Renders one line of policy text: **bold**, {{blankKey}} and [[link text|/path]].
const props = defineProps<{ text: string }>()

type Seg =
  | { kind: 'text', text: string }
  | { kind: 'bold', text: string }
  | { kind: 'link', text: string, href: string }
  | { kind: 'blank', text: string, filled: boolean, href?: string }

const segments = computed<Seg[]>(() => {
  const out: Seg[] = []
  for (const part of props.text.split(/(\*\*[^*]+\*\*|\{\{\w+\}\}|\[\[[^\]|]+\|[^\]]+\]\])/)) {
    if (!part) continue
    if (part.startsWith('**') && part.endsWith('**')) {
      out.push({ kind: 'bold', text: part.slice(2, -2) })
    }
    else if (part.startsWith('{{') && part.endsWith('}}')) {
      const key = part.slice(2, -2) as PolicyBlankKey
      const blank = policyBlanks[key]
      if (!blank) throw new Error(`Unknown policy blank: ${key}`)
      const value = blank.value as string
      if (!value) out.push({ kind: 'blank', text: `[To confirm: ${blank.label}]`, filled: false })
      else if (key.endsWith('Email')) out.push({ kind: 'blank', text: value, filled: true, href: `mailto:${value}` })
      else out.push({ kind: 'blank', text: value, filled: true })
    }
    else if (part.startsWith('[[') && part.endsWith(']]')) {
      const [text = '', href = ''] = part.slice(2, -2).split('|')
      out.push({ kind: 'link', text, href })
    }
    else {
      out.push({ kind: 'text', text: part })
    }
  }
  return out
})
</script>

<template>
  <template v-for="(s, i) in segments" :key="i">
    <strong v-if="s.kind === 'bold'">{{ s.text }}</strong>
    <a v-else-if="s.kind === 'link'" :href="s.href">{{ s.text }}</a>
    <mark v-else-if="s.kind === 'blank' && !s.filled" class="tbc">{{ s.text }}</mark>
    <a v-else-if="s.kind === 'blank' && s.href" :href="s.href">{{ s.text }}</a>
    <template v-else>{{ s.text }}</template>
  </template>
</template>
