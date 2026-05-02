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
    import { computed } from 'vue';
    import * as LucideIcons from 'lucide-vue-next';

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

    const iconComponent = computed(() => {
        if (!props.icon) return null;
        return LucideIcons[props.icon] || null;
    });
</script>

<style scoped>
/* No styles needed, uses global .btn from styles.css */
</style>
