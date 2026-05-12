<template>
    <BaseModal :title="title" :show-close-button="false" @close="$emit('cancel')">
        <div class="confirm-modal__content">
            <p>{{ message }}</p>
        </div>
        <div class="confirm-modal__actions">
            <BaseButton @click="$emit('cancel')">{{ cancelText }}</BaseButton>
            <BaseButton is-danger @click="$emit('confirm')">{{ confirmText }}</BaseButton>
        </div>
    </BaseModal>
</template>

<script setup>
import BaseButton from '../BaseButton/BaseButton.vue';
import BaseModal from './BaseModal.vue';

/**
 * @property {string} title - The title of the modal.
 * @property {string} message - The message body.
 * @property {string} confirmText - Text for the confirmation button.
 * @property {string} cancelText - Text for the cancel button.
 */
defineProps({
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    confirmText: {
        type: String,
        default: 'Confirm'
    },
    cancelText: {
        type: String,
        default: 'Cancel'
    }
});

defineEmits(['confirm', 'cancel']);
</script>

<style scoped lang="scss">
    .confirm-modal__content {
        padding: var(--space-xl);
        font-size: var(--font-size-base);
        color: var(--color-text);

        p {
            margin: 0;
            line-height: 1.5;
        }
    }

    .confirm-modal__actions {
        display: flex;
        justify-content: space-between;
        gap: var(--space-md);
        padding: var(--space-lg) var(--space-xl);
        border-top: 1px solid var(--color-border);
        border-radius: 0 0 var(--radius-lg) var(--radius-lg);
    }
</style>
