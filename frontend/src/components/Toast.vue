<template>
  <view v-if="visible" class="toast-container" :class="'toast-' + type">
    <view class="toast-content">
      <view class="toast-icon">
        <text v-if="type === 'success'">✓</text>
        <text v-else-if="type === 'error'">✕</text>
        <text v-else-if="type === 'warning'">⚠</text>
        <text v-else>ℹ</text>
      </view>
      <text class="toast-message">{{ message }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  message: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'info', // success, error, warning, info
    validator: (value) => ['success', 'error', 'warning', 'info'].includes(value)
  },
  duration: {
    type: Number,
    default: 2000
  },
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const visible = ref(false)
let timer = null

watch(() => props.show, (newVal) => {
  if (newVal) {
    visible.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      visible.value = false
      emit('close')
    }, props.duration)
  } else {
    visible.value = false
  }
}, { immediate: true })
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10000;
  animation: slideDown 0.3s ease;
  max-width: 80%;
}

.toast-content {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  border-radius: 12px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(10px);
}

.toast-success .toast-content {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.95), rgba(5, 150, 105, 0.95));
  color: #ffffff;
}

.toast-error .toast-content {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.95), rgba(220, 38, 38, 0.95));
  color: #ffffff;
}

.toast-warning .toast-content {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.95), rgba(217, 119, 6, 0.95));
  color: #ffffff;
}

.toast-info .toast-content {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.95), rgba(37, 99, 235, 0.95));
  color: #ffffff;
}

.toast-icon {
  font-size: 24px;
  margin-right: 12px;
  font-weight: bold;
}

.toast-message {
  font-size: 15px;
  font-weight: 500;
}

@keyframes slideDown {
  from {
    transform: translateX(-50%) translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateX(-50%) translateY(0);
    opacity: 1;
  }
}
</style>
