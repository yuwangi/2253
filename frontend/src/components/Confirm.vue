<template>
  <view v-if="visible" class="confirm-overlay" @tap="handleOverlayClick">
    <view class="confirm-container" :class="'confirm-' + type" @tap.stop>
      <view class="confirm-icon">
        <text v-if="type === 'warning'">⚠️</text>
        <text v-else-if="type === 'danger'">🗑️</text>
        <text v-else-if="type === 'success'">✓</text>
        <text v-else>ℹ️</text>
      </view>
      <text class="confirm-title">{{ title }}</text>
      <text class="confirm-message" v-if="message">{{ message }}</text>
      <view class="confirm-buttons">
        <button class="btn btn-cancel" @tap="handleCancel">
          {{ cancelText }}
        </button>
        <button class="btn btn-confirm" :class="'btn-' + type" @tap="handleConfirm">
          {{ confirmText }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    default: 'info', // warning, danger, success, info
    validator: (value) => ['warning', 'danger', 'success', 'info'].includes(value)
  },
  title: {
    type: String,
    default: '提示'
  },
  message: {
    type: String,
    default: ''
  },
  confirmText: {
    type: String,
    default: '确认'
  },
  cancelText: {
    type: String,
    default: '取消'
  },
  closeOnClickOverlay: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['confirm', 'cancel', 'close'])

const visible = ref(false)

watch(() => props.show, (newVal) => {
  visible.value = newVal
}, { immediate: true })

const handleConfirm = () => {
  visible.value = false
  emit('confirm')
  emit('close')
}

const handleCancel = () => {
  visible.value = false
  emit('cancel')
  emit('close')
}

const handleOverlayClick = () => {
  if (props.closeOnClickOverlay) {
    handleCancel()
  }
}
</script>

<style scoped>
.confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  animation: fadeIn 0.2s ease;
}

.confirm-container {
  background: #ffffff;
  border-radius: 16px;
  width: 85%;
  max-width: 360px;
  padding: 32px 24px 24px;
  text-align: center;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  animation: scaleIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.confirm-icon {
  font-size: 48px;
  margin-bottom: 16px;
  animation: bounce 0.6s ease;
}

.confirm-title {
  display: block;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 12px;
}

.confirm-message {
  display: block;
  font-size: 15px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 24px;
}

.confirm-buttons {
  display: flex;
  gap: 12px;
}

.confirm-buttons .btn {
  flex: 1;
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-cancel {
  background: #f3f4f6;
  color: #6b7280;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-confirm {
  color: #ffffff;
}

.btn-warning {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.btn-danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.btn-success {
  background: linear-gradient(135deg, #10b981, #059669);
}

.btn-info {
  background: linear-gradient(135deg, #6366f1, #4f46e5);
}

.btn-confirm:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-confirm:active {
  transform: translateY(0);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes scaleIn {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
</style>
