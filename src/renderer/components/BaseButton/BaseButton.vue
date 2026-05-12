<template>
    <button class="btn"
            :class="{ 'btn-danger': isDanger, 'btn-primary': isPrimary }"
            :aria-label="label"
            @click="$emit('click')">
        <component :is="iconComponent" v-if="iconComponent" class="btn-icon" :size="18" />
        <span v-if="$slots.default" class="btn-label">
            <slot />
        </span>
    </button>
</template>

<script setup>
import * as LucideIcons from 'lucide-vue-next';
import { computed } from 'vue';

/**
 * @property {string} icon - The name of the Lucide icon to display.
 * @property {boolean} isDanger - Whether to apply danger styling.
 * @property {boolean} isPrimary - Whether to apply primary styling.
 * @property {string} label - The accessibility label for the button.
 */
const props = defineProps({
    icon: {
        type: String,
        required: false,
        default: null,
    },
    isDanger: {
        type: Boolean,
        default: false,
    },
    isPrimary: {
        type: Boolean,
        default: false,
    },
    label: {
        type: String,
        required: false,
        default: null,
    },
});

defineEmits(['click']);

/**
 * Resolves the icon component from the lucide-vue-next library.
 *
 * @type {import('vue').ComputedRef<import('vue').Component | null>}
 */
const iconComponent = computed(() => {
    if (!props.icon) return null;
    return LucideIcons[props.icon] || null;
});
</script>

<style scoped>
/* No styles needed, uses global .btn from styles.css */
</style>
