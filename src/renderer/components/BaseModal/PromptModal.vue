<template>
    <BaseModal :title="title" :show-close-button="false" @close="$emit('cancel')">
        <div class="prompt-modal__content">
            <p v-if="message">{{ message }}</p>
            <input ref="inputRef"
                   v-model="inputValue"
                   type="text"
                   :placeholder="placeholder"
                   class="prompt-modal__input"
                   @keyup.enter="handleConfirm" />
        </div>
        <div class="prompt-modal__actions">
            <BaseButton @click="$emit('cancel')">{{ cancelText }}</BaseButton>
            <BaseButton isPrimary @click="handleConfirm">{{ confirmText }}</BaseButton>
        </div>
    </BaseModal>
</template>

<script setup>
import BaseButton from '../BaseButton/BaseButton.vue';
import BaseModal from './BaseModal.vue';
import { nextTick, onMounted, ref } from 'vue';

/**
 * @property {string} title - The title of the modal.
 * @property {string} message - The message shown above the input.
 * @property {string} placeholder - Placeholder text for the input.
 * @property {string} initialValue - The initial value of the input.
 * @property {string} confirmText - Text for the confirmation button.
 * @property {string} cancelText - Text for the cancel button.
 */
const props = defineProps({
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        default: ''
    },
    placeholder: {
        type: String,
        default: ''
    },
    initialValue: {
        type: String,
        default: ''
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

const emit = defineEmits(['confirm', 'cancel']);

/** @type {import('vue').Ref<string>} The current value of the input. */
const inputValue = ref(props.initialValue);
/** @type {import('vue').Ref<HTMLInputElement | null>} Reference to the input element. */
const inputRef = ref(null);

/**
 * Emits the confirm event with the current input value.
 *
 * @returns {void}
 */
function handleConfirm() {
    emit('confirm', inputValue.value);
}

onMounted(() => {
    nextTick(() => {
        inputRef.value?.focus();
    });
});
</script>

<style scoped>
    .prompt-modal__content {
        padding: var(--space-xl);
        font-size: var(--font-size-base);
        color: var(--color-text);
    }

    .prompt-modal__content p {
        margin: 0 0 var(--space-md) 0;
        line-height: 1.5;
    }

    .prompt-modal__input {
        width: 100%;
        padding: var(--space-sm) var(--space-md);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-sm);
        font-size: var(--font-size-base);
        box-sizing: border-box;
    }

    .prompt-modal__input:focus {
        outline: none;
        border-color: var(--color-border-focus);
        box-shadow: 0 0 0 2px rgba(41, 97, 175, 0.1);
    }

    .prompt-modal__actions {
        display: flex;
        justify-content: space-between;
        gap: var(--space-md);
        padding: var(--space-lg) var(--space-xl);
        border-top: 1px solid var(--color-border);
        border-radius: 0 0 var(--radius-lg) var(--radius-lg);
    }
</style>
