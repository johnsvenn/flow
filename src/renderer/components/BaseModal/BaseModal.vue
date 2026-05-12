<template>
    <div ref="modalRef"
         class="base-modal"
         tabindex="-1"
         @keydown.esc="$emit('close')"
         @click.self="$emit('close')">
        <div class="base-modal__wrapper">
            <div class="base-modal__header">
                <h2 class="base-modal__title">{{ title }}</h2>
                <button v-if="showCloseButton" class="base-modal__close" @click="$emit('close')">Close</button>
            </div>
            <div class="base-modal__body">
                <slot />
            </div>
        </div>
    </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';

/**
 * @property {string} title - The title displayed in the modal header.
 * @property {boolean} showCloseButton - Whether to display the close button.
 */
defineProps({
    title: {
        type: String,
        required: true,
    },
    showCloseButton: {
        type: Boolean,
        default: true,
    },
});

defineEmits(['close']);

/** @type {import('vue').Ref<HTMLElement | null>} Reference to the modal container. */
const modalRef = ref(null);

onMounted(() => {
    modalRef.value?.focus();
});
</script>

<style scoped>
    .base-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.4);
        z-index: 2000;
        display: flex;
        align-items: center;
        justify-content: center;
        outline: none;
    }

    .base-modal__wrapper {
        width: 600px;
        max-width: 90vw;
        max-height: 80vh;
        background: var(--color-surface);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-md);
        display: flex;
        flex-direction: column;
    }

    .base-modal__header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--space-lg) var(--space-xl);
        border-bottom: 1px solid var(--color-border);
        border-radius: var(--radius-lg) var(--radius-lg) 0 0;
        background: var(--color-bg);
    }

    .base-modal__title {
        margin: 0;
        font-size: var(--font-size-md);
        font-weight: 500;
    }

    .base-modal__close {
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-md);
        padding: 4px var(--space-md);
        font-size: var(--font-size-xs);
        cursor: pointer;
    }

    .base-modal__close:hover {
        background: var(--color-primary);
        border-color: var(--color-primary);
        color: var(--color-primary-contrast);
    }

    .base-modal__body {
        overflow-y: auto;
        flex: 1;
    }
</style>
