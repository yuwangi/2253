<template>
  <view class="edit-page">
    <Toast :show="toast.show" :message="toast.message" :type="toast.type" @close="toast.show = false" />
    <Loading :show="loading" text="处理中..." />

    <!-- 顶部导航栏 -->
    <NavBar title="编辑照片" background="#1a1a1a" color="#ffffff" :show-border="true" border-color="rgba(255,255,255,0.1)">
      <template #left>
        <view class="nav-btn-text" @tap="handleCancel">
          <text class="btn-text">取消</text>
        </view>
      </template>
    </NavBar>

    <!-- 预览区域 -->
    <view class="preview-area" ref="previewAreaRef">
      <view class="preview-container" :style="previewContainerStyle">
        <!-- 图片预览层（CSS filter 实时滤镜） -->
        <image
          v-if="currentPhoto"
          :src="currentPhoto.url"
          mode="aspectFit"
          class="preview-image"
          :style="previewImageStyle"
          @load="onImageLoad"
        />

        <!-- 裁剪遮罩层（仅裁剪模式显示） -->
        <view v-if="currentTool === 'crop' && imageLoaded" class="crop-overlay"
          @touchmove.stop.prevent="onGlobalMove"
          @mousemove.stop.prevent="onGlobalMove"
          @touchend.stop="onGlobalEnd"
          @mouseup.stop="onGlobalEnd"
          @mouseleave="onGlobalEnd"
        >
          <!-- 四周暗色遮罩 -->
          <view class="mask mask-top" :style="{ height: cropY + 'px' }"></view>
          <view class="mask mask-bottom" :style="{ height: (previewH - cropY - cropH) + 'px' }"></view>
          <view class="mask mask-left" :style="{ top: cropY + 'px', height: cropH + 'px', width: cropX + 'px' }"></view>
          <view class="mask mask-right" :style="{ top: cropY + 'px', height: cropH + 'px', width: (previewW - cropX - cropW) + 'px' }"></view>

          <!-- 裁剪框 -->
          <view
            class="crop-box"
            :style="{ left: cropX + 'px', top: cropY + 'px', width: cropW + 'px', height: cropH + 'px' }"
            @touchstart.stop.prevent="onCropBoxStart"
            @mousedown.stop.prevent="onCropBoxStart"
          >
            <!-- 边框线 -->
            <view class="crop-border"></view>
            <!-- 三分线 -->
            <view class="crop-grid">
              <view class="grid-line grid-v" style="left: 33.33%"></view>
              <view class="grid-line grid-v" style="left: 66.66%"></view>
              <view class="grid-line grid-h" style="top: 33.33%"></view>
              <view class="grid-line grid-h" style="top: 66.66%"></view>
            </view>
            <!-- 四角控制点 -->
            <view class="corner corner-tl"
              @touchstart.stop.prevent="onCornerStart('tl', $event)"
              @mousedown.stop.prevent="onCornerStart('tl', $event)"
            ></view>
            <view class="corner corner-tr"
              @touchstart.stop.prevent="onCornerStart('tr', $event)"
              @mousedown.stop.prevent="onCornerStart('tr', $event)"
            ></view>
            <view class="corner corner-bl"
              @touchstart.stop.prevent="onCornerStart('bl', $event)"
              @mousedown.stop.prevent="onCornerStart('bl', $event)"
            ></view>
            <view class="corner corner-br"
              @touchstart.stop.prevent="onCornerStart('br', $event)"
              @mousedown.stop.prevent="onCornerStart('br', $event)"
            ></view>
          </view>
        </view>
      </view>

      <!-- 隐藏 canvas（用于保存） -->
      <canvas
        id="export-canvas"
        canvas-id="export-canvas"
        :width="previewW"
        :height="previewH"
        :style="{ width: previewW + 'px', height: previewH + 'px', position: 'absolute', left: '-9999px', top: '-9999px', opacity: 0 }"
      ></canvas>
    </view>

    <!-- 工具栏 -->
    <view class="tool-bar">
      <view class="tool-tabs">
        <button
          v-for="tool in tools"
          :key="tool.id"
          class="tool-tab"
          :class="{ active: currentTool === tool.id }"
          @tap="selectTool(tool.id)"
        >
          <view class="tab-icon-wrap" :class="tool.id">
            <text class="tab-icon">{{ tool.icon }}</text>
          </view>
          <text class="tab-text">{{ tool.name }}</text>
          <view v-if="currentTool === tool.id" class="active-indicator"></view>
        </button>
      </view>

      <!-- 工具面板 -->
      <view class="tool-panel">
        <!-- 裁剪 -->
        <view v-if="currentTool === 'crop'" class="panel">
          <view class="panel-hint">
            <text class="hint-text">拖动裁剪框可调整区域，拖动四角可缩放</text>
          </view>
          <view class="ratio-list">
            <button
              v-for="ratio in cropRatios"
              :key="ratio.value"
              class="ratio-btn"
              :class="{ active: currentCropRatio === ratio.value }"
              @tap="setCropRatio(ratio.value)"
            >
              <text class="ratio-label">{{ ratio.label }}</text>
            </button>
          </view>
        </view>

        <!-- 旋转 -->
        <view v-else-if="currentTool === 'rotate'" class="panel">
          <view class="rotate-panel">
            <view class="angle-display">
              <text class="angle-num">{{ rotationAngle }}°</text>
            </view>
            <view class="rotate-btns">
              <button class="rotate-btn" @tap="rotateLeft">
                <text class="btn-icon">↺</text>
                <text class="btn-text">-90°</text>
              </button>
              <button class="rotate-btn" @tap="rotateRight">
                <text class="btn-icon">↻</text>
                <text class="btn-text">+90°</text>
              </button>
            </view>
          </view>
        </view>

        <!-- 滤镜 -->
        <view v-else-if="currentTool === 'filter'" class="panel">
          <scroll-view scroll-x class="filter-scroll">
            <view class="filter-list">
              <view
                v-for="filter in filters"
                :key="filter.id"
                class="filter-item"
                :class="{ active: currentFilter === filter.id }"
                @tap="applyFilter(filter.id)"
              >
                <view class="filter-preview">
                  <image v-if="currentPhoto" :src="currentPhoto.url" mode="aspectFill" class="filter-thumb" :style="{ filter: filter.css }" />
                </view>
                <text class="filter-label" :class="{ active: currentFilter === filter.id }">{{ filter.name }}</text>
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
    </view>
    <!-- 极简悬浮保存按钮 -->
    <view class="fab-save-mini" @tap="handleSave">
      <text class="save-icon">保存</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, getCurrentInstance } from 'vue'
import { usePhotoStore } from '@/store/photo'
import { PHOTO_FILTERS } from '@/utils/filters'
import Toast from '@/components/Toast.vue'
import Loading from '@/components/Loading.vue'
import NavBar from '@/components/NavBar.vue'

const photoStore = usePhotoStore()

const toast = ref({ show: false, message: '', type: 'success' })
const loading = ref(false)
const currentTool = ref('crop')
const currentCropRatio = ref('free')
const currentFilter = ref('original')
const rotationAngle = ref(0)
const imageLoaded = ref(false)

// 预览区域实际显示尺寸
const previewW = ref(0)
const previewH = ref(0)
// 原图尺寸（供保存计算比例用）
const naturalW = ref(0)
const naturalH = ref(0)
// 导出 canvas 尺寸
const exportW = ref(300)
const exportH = ref(300)

// 裁剪框在预览坐标系中的位置（像素）
const cropX = ref(0)
const cropY = ref(0)
const cropW = ref(0)
const cropH = ref(0)

// 图片在预览容器中实际占据的区域和显示的尺寸
const displayedImageRect = ref({ left: 0, top: 0, width: 0, height: 0 })

// 裁剪框拖拽状态
let dragStartX = 0
let dragStartY = 0
let dragStartCropX = 0
let dragStartCropY = 0
let dragStartCropW = 0
let dragStartCropH = 0
let activeCorner = null
let isDraggingBox = false

const currentPhoto = computed(() => photoStore.currentPhoto)

const tools = [
  { id: 'crop', name: '裁剪', icon: '✂️' },
  { id: 'rotate', name: '旋转', icon: '🔄' },
  { id: 'filter', name: '滤镜', icon: '🎨' }
]

const cropRatios = [
  { value: 'free', label: '自由' },
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
  { value: '16:9', label: '16:9' },
  { value: '3:4', label: '3:4' },
]

const filters = PHOTO_FILTERS

// 当前滤镜的 CSS filter 值
const currentFilterCss = computed(() => {
  const f = filters.find(f => f.id === currentFilter.value)
  return f ? f.css : 'none'
})

// 图片整体旋转后的 CSS transform
const previewImageStyle = computed(() => {
  // 旋转90/270度时，需要交换宽高显示，通过 scale 配合 rotate 实现整图旋转
  const angle = rotationAngle.value
  let transform = `rotate(${angle}deg)`
  // 旋转90/270时，图像实际宽高对调，需要额外缩放以适应容器
  if ((Math.abs(angle) % 180) === 90) {
    const scaleRatio = previewW.value && previewH.value
      ? Math.min(previewW.value / previewH.value, previewH.value / previewW.value)
      : 1
    transform = `rotate(${angle}deg) scale(${scaleRatio})`
  }
  return {
    filter: currentFilterCss.value,
    transform,
    transition: 'transform 0.3s ease'
  }
})

// 预览容器样式（固定宽高，保持方形以便旋转不溢出）
const previewContainerStyle = computed(() => ({
  position: 'relative',
  overflow: 'hidden'
}))

onMounted(() => {
  if (!currentPhoto.value) {
    showToast('未找到照片', 'error')
    return
  }
  
  // 初始化滤镜状态
  if (currentPhoto.value.filter) {
    currentFilter.value = currentPhoto.value.filter
  }
  
  // 1. 立即计算基于系统的安全兜底尺寸（保证 initTools 无论如何都有数可用）
  const sysInfo = uni.getSystemInfoSync()
  previewW.value = sysInfo.windowWidth
  previewH.value = sysInfo.windowHeight - 200 // 估算核心预览区高度
  
  // 2. 尝试精确获取容器尺寸
  nextTick(() => {
    uni.createSelectorQuery().in(instance).select('.preview-container').boundingClientRect(rect => {
      if (rect && rect.width > 0) {
        previewW.value = rect.width
        previewH.value = rect.height
        initTools()
      } else {
        // 如果 nextTick 失败，0.5s 后再看一次（H5 渲染树可能较慢）
        setTimeout(() => {
          uni.createSelectorQuery().in(instance).select('.preview-container').boundingClientRect(r => {
            if (r && r.width > 0) {
              previewW.value = r.width
              previewH.value = r.height
              initTools()
            } else {
              initTools() // 使用上面的兜底值
            }
          }).exec()
        }, 500)
      }
    }).exec()
  })
})

const calculateDisplayedImageRect = () => {
  if (!previewW.value || !previewH.value || !naturalW.value || !naturalH.value) {
    // 降级处理：如果没有尺寸，则占满预览区域
    if (previewW.value && previewH.value) {
      displayedImageRect.value = { left: 0, top: 0, width: previewW.value, height: previewH.value }
    }
    return
  }

  const containerRatio = previewW.value / previewH.value
  const imageRatio = naturalW.value / naturalH.value

  let dw, dh, dl, dt

  if (imageRatio > containerRatio) {
    // 图片较宽，上下留白
    dw = previewW.value
    dh = dw / imageRatio
    dl = 0
    dt = (previewH.value - dh) / 2
  } else {
    // 图片较高，左右留白
    dh = previewH.value
    dw = dh * imageRatio
    dl = (previewW.value - dw) / 2
    dt = 0
  }

  displayedImageRect.value = { left: dl, top: dt, width: dw, height: dh }
}

const instance = getCurrentInstance()

const initTools = () => {
  if (!previewW.value || !previewH.value || !naturalW.value || !naturalH.value) return
  
  calculateDisplayedImageRect()
  initCropBox()
}

const onImageLoad = (e) => {
  imageLoaded.value = true
  if (e.detail) {
    naturalW.value = e.detail.width || 0
    naturalH.value = e.detail.height || 0
  }
  
  const query = uni.createSelectorQuery().in(instance)
  query.select('.preview-container').boundingClientRect(rect => {
    if (rect) {
      previewW.value = rect.width
      previewH.value = rect.height
    } else {
      const sysInfo = uni.getSystemInfoSync()
      previewW.value = sysInfo.windowWidth
      previewH.value = sysInfo.windowHeight - 200
    }
    initTools()
  }).exec()
}

const initCropBox = () => {
  if (!displayedImageRect.value.width) return
  
  const { left, top, width, height } = displayedImageRect.value
  const padding = 10
  
  cropX.value = left + padding
  cropY.value = top + padding
  cropW.value = width - padding * 2
  cropH.value = height - padding * 2
}

// --------- 统一交互逻辑 (支持鼠标与触摸) ---------
const getPointer = (e) => {
  if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY }
  if (e.changedTouches && e.changedTouches.length > 0) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY }
  return { x: e.clientX || 0, y: e.clientY || 0 }
}

const onCropBoxStart = (e) => {
  if (!cropW.value || !cropH.value || !displayedImageRect.value.width) initTools()
  isDraggingBox = true
  activeCorner = null
  const ptr = getPointer(e)
  dragStartX = ptr.x
  dragStartY = ptr.y
  dragStartCropX = cropX.value
  dragStartCropY = cropY.value
  dragStartCropW = cropW.value
  dragStartCropH = cropH.value
}

const onCornerStart = (corner, e) => {
  if (!cropW.value || !cropH.value || !displayedImageRect.value.width) initTools()
  isDraggingBox = false
  activeCorner = corner
  const ptr = getPointer(e)
  dragStartX = ptr.x
  dragStartY = ptr.y
  dragStartCropX = cropX.value
  dragStartCropY = cropY.value
  dragStartCropW = cropW.value
  dragStartCropH = cropH.value
}

const onGlobalEnd = () => {
  isDraggingBox = false
  activeCorner = null
}

const MIN_CROP_SIZE = 40

const onGlobalMove = (e) => {
  if (!isDraggingBox && !activeCorner) return
  const ptr = getPointer(e)
  const dx = ptr.x - dragStartX
  const dy = ptr.y - dragStartY

  const { left, top, width: imgW, height: imgH } = displayedImageRect.value
  let safeImgW = imgW || previewW.value || 300
  let safeImgH = imgH || previewH.value || 300
  let safeLeft = left || 0
  let safeTop = top || 0

  if (isDraggingBox) {
    cropX.value = Math.max(safeLeft, Math.min(safeLeft + safeImgW - cropW.value, dragStartCropX + dx))
    cropY.value = Math.max(safeTop, Math.min(safeTop + safeImgH - cropH.value, dragStartCropY + dy))
    return
  }

  let newX = dragStartCropX
  let newY = dragStartCropY
  let newW = dragStartCropW
  let newH = dragStartCropH

  if (currentCropRatio.value === 'free') {
    if (activeCorner === 'tl') {
      newX = Math.max(safeLeft, Math.min(dragStartCropX + dragStartCropW - MIN_CROP_SIZE, dragStartCropX + dx))
      newW = dragStartCropW + (dragStartCropX - newX)
      newY = Math.max(safeTop, Math.min(dragStartCropY + dragStartCropH - MIN_CROP_SIZE, dragStartCropY + dy))
      newH = dragStartCropH + (dragStartCropY - newY)
    } else if (activeCorner === 'tr') {
      newW = Math.max(MIN_CROP_SIZE, Math.min(safeLeft + safeImgW - dragStartCropX, dragStartCropW + dx))
      newY = Math.max(safeTop, Math.min(dragStartCropY + dragStartCropH - MIN_CROP_SIZE, dragStartCropY + dy))
      newH = dragStartCropH + (dragStartCropY - newY)
    } else if (activeCorner === 'bl') {
      newX = Math.max(safeLeft, Math.min(dragStartCropX + dragStartCropW - MIN_CROP_SIZE, dragStartCropX + dx))
      newW = dragStartCropW + (dragStartCropX - newX)
      newH = Math.max(MIN_CROP_SIZE, Math.min(safeTop + safeImgH - dragStartCropY, dragStartCropH + dy))
    } else if (activeCorner === 'br') {
      newW = Math.max(MIN_CROP_SIZE, Math.min(safeLeft + safeImgW - dragStartCropX, dragStartCropW + dx))
      newH = Math.max(MIN_CROP_SIZE, Math.min(safeTop + safeImgH - dragStartCropY, dragStartCropH + dy))
    }
  } else {
    // 比例模式
    const ratioParts = currentCropRatio.value.split(':').map(Number)
    const ratio = ratioParts[0] / ratioParts[1]
    
    if (activeCorner === 'br' || activeCorner === 'tr') {
      newW = dragStartCropW + dx
    } else {
      newW = dragStartCropW - dx
    }
    
    newH = newW / ratio

    if (newW < MIN_CROP_SIZE) { newW = MIN_CROP_SIZE; newH = newW / ratio }
    if (newH < MIN_CROP_SIZE) { newH = MIN_CROP_SIZE; newW = newH * ratio }

    if (activeCorner === 'br') {
      if (dragStartCropX + newW > safeLeft + safeImgW) { newW = safeLeft + safeImgW - dragStartCropX; newH = newW / ratio }
      if (dragStartCropY + newH > safeTop + safeImgH) { newH = safeTop + safeImgH - dragStartCropY; newW = newH * ratio }
    } else if (activeCorner === 'tr') {
      if (dragStartCropX + newW > safeLeft + safeImgW) { newW = safeLeft + safeImgW - dragStartCropX; newH = newW / ratio }
      newY = dragStartCropY + dragStartCropH - newH
      if (newY < safeTop) { newY = safeTop; newH = dragStartCropY + dragStartCropH - safeTop; newW = newH * ratio }
    } else if (activeCorner === 'tl') {
      newX = dragStartCropX + dragStartCropW - newW
      if (newX < safeLeft) { newX = safeLeft; newW = dragStartCropX + dragStartCropW - safeLeft; newH = newW / ratio }
      newY = dragStartCropY + dragStartCropH - newH
      if (newY < safeTop) { newY = safeTop; newH = dragStartCropY + dragStartCropH - safeTop; newW = newH * ratio }
      newX = dragStartCropX + dragStartCropW - newW 
    } else if (activeCorner === 'bl') {
      newX = dragStartCropX + dragStartCropW - newW
      if (newX < safeLeft) { newX = safeLeft; newW = dragStartCropX + dragStartCropW - safeLeft; newH = newW / ratio }
      if (dragStartCropY + newH > safeTop + safeImgH) { newH = safeTop + safeImgH - dragStartCropY; newW = newH * ratio }
      newX = dragStartCropX + dragStartCropW - newW 
    }
  }

  cropX.value = newX
  cropY.value = newY
  cropW.value = newW
  cropH.value = newH
}

// --------- 工具操作 ---------
const selectTool = (toolId) => {
  currentTool.value = toolId
}

const setCropRatio = (ratio) => {
  currentCropRatio.value = ratio
  if (!previewW.value || !previewH.value) return
  if (ratio === 'free') {
    initCropBox()
    showToast('已设置自由比例')
    return
  }
  const [wPart, hPart] = ratio.split(':').map(Number)
  const targetRatio = wPart / hPart
  const availW = previewW.value
  const availH = previewH.value

  const { left, top, width, height } = displayedImageRect.value
  
  let cw, ch
  if (width / height > targetRatio) {
    ch = height * 0.9
    cw = ch * targetRatio
  } else {
    cw = width * 0.9
    ch = cw / targetRatio
  }
  cropX.value = left + (width - cw) / 2
  cropY.value = top + (height - ch) / 2
  cropW.value = cw
  cropH.value = ch
  showToast(`已设置 ${ratio} 比例`)
}

const rotateLeft = () => {
  rotationAngle.value = ((rotationAngle.value - 90) % 360 + 360) % 360
  showToast('已旋转 -90°')
}

const rotateRight = () => {
  rotationAngle.value = (rotationAngle.value + 90) % 360
  showToast('已旋转 +90°')
}

const applyFilter = (filterId) => {
  currentFilter.value = filterId
  const filterName = filters.find(f => f.id === filterId)?.name
  showToast(`已应用${filterName}`)
}

// --------- 保存 ---------
const handleSave = () => {
  loading.value = true
  if (!currentPhoto.value) {
    loading.value = false
    showToast('未找到照片', 'error')
    return
  }

  if (!cropW.value || !cropH.value) {
    initTools()
  }

  // 获取真实图片尺寸约束下的容器尺寸
  const { left: imgL, top: imgT, width: imgW, height: imgH } = displayedImageRect.value
  
  if (!imgW) {
    loading.value = false
    showToast('图片尚未加载完成', 'error')
    return
  }

  // Iteration 13: 彻底抛弃动态修改 Canvas 尺寸引发的 uniapp 底层框架 Race Condition (导致尺寸未绑定即渲染引发截图变形错位)
  // 我们直接用一个与屏幕 `previewContainer` 1:1 等大的巨型 Canvas 作为缓冲。
  // Canvas 的 width 和 height 绑定为 `previewW` 和 `previewH`。
  
  setTimeout(() => {
    // 关键：必须传入 instance 确保在 Vue3 Setup 语法下上下文不会丢失
    const ctx = uni.createCanvasContext('export-canvas', instance.proxy || instance)
    if (!ctx) {
      loading.value = false
      showToast('保存失败', 'error')
      return
    }

    // 保存滤镜元数据 (不直接在 Canvas 上烘焙滤镜，以保证小程序端一致性)
    const filterId = currentFilter.value

    const angle = rotationAngle.value

    ctx.save()

    // 1. 将画笔移动到屏幕中心点，在这个点旋转（保证和 CSS 的视觉中心完全一致）
    const previewCenterX = previewW.value / 2
    const previewCenterY = previewH.value / 2
    ctx.translate(previewCenterX, previewCenterY)
    
    // 2. 旋转
    ctx.rotate((angle * Math.PI) / 180)

    // 3. 对于 90/270 旋转，屏幕上 CSS 放大了图像以避免溢出，Canvas 也必须同样放大以保证和视觉 1:1 坐标对齐
    if (Math.abs(angle % 180) === 90) {
      const scaleRatio = Math.min(previewW.value / previewH.value, previewH.value / previewW.value)
      ctx.scale(scaleRatio, scaleRatio)
    }

    // 4. 画图。图片原始中心对准当前屏幕原点 (-imgW / 2)。这与 CSS 的 object-fit 渲染机制完全等效。
    ctx.drawImage(currentPhoto.value.url, -imgW / 2, -imgH / 2, imgW, imgH)
    
    ctx.restore()

    // 执行渲染，回调时提取指定区域
    ctx.draw(false, () => {
      // 保证渲染帧上屏
      setTimeout(() => {
        uni.canvasToTempFilePath({
          canvasId: 'export-canvas',
          // Exactly export the coordinate rectangle that the player's UI crop box was hovering over in layout space
          x: Math.round(cropX.value),
          y: Math.round(cropY.value),
          width: Math.round(cropW.value),
          height: Math.round(cropH.value),
          destWidth: Math.round(cropW.value * 2), // 2x清晰度
          destHeight: Math.round(cropH.value * 2),
          success: (res) => {
            photoStore.updatePhoto(currentPhoto.value.id, { 
              url: res.tempFilePath,
              filter: filterId
            })
            loading.value = false
            showToast('保存成功')
            // 返回上页
            setTimeout(() => uni.navigateBack(), 1000)
          },
          fail: (err) => {
            console.error('Save failed:', err)
            loading.value = false
            showToast('保存失败', 'error')
          }
        }, instance.proxy || instance)
      }, 300) 
    })
  }, 50) 
}

const handleCancel = () => {
  uni.navigateBack()
}

const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
}
</script>

<style scoped>
.edit-page {
  width: 100%;
  height: 100vh;
  background: #111111;
  display: flex;
  flex-direction: column;
  user-select: none;
  -webkit-user-select: none;
}

/* 导航栏按钮样式 */
.nav-btn-text, .nav-btn-primary {
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  border-radius: 15px;
  transition: all 0.2s;
}

.nav-btn-text:active {
  background: rgba(255, 255, 255, 0.1);
}

.nav-btn-primary {
  background: #6366f1;
}

.nav-btn-primary:active {
  background: #4f46e5;
  transform: scale(0.95);
}

.btn-text {
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
}

.nav-btn-text .btn-text {
  color: rgba(255, 255, 255, 0.8);
  font-weight: 400;
}

/* 极致简约悬浮保存按钮 */
.fab-save-mini {
  position: fixed;
  right: 20px;
  bottom: calc(210px + env(safe-area-inset-bottom)); /* 避开工具栏 */
  width: 44px;
  height: 44px;
  background: #6366f1;
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  transition: all 0.2s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}

.fab-save-mini:active {
  transform: scale(0.9);
  background: #4f46e5;
}

.save-icon {
  font-size: 11px;
  font-weight: 700;
  color: #ffffff;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* 预览区域 */
.preview-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #111111;
  overflow: hidden;
  position: relative;
}

.preview-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none; /* 关键：禁止图片拦截 touch 事件 */
}

/* 裁剪遮罩 */
.crop-overlay {
  position: absolute;
  inset: 0;
  pointer-events: auto; /* 保证容器层可以接事件 */
  z-index: 1000;
  touch-action: none;
}

.mask {
  position: absolute;
  background: rgba(0, 0, 0, 0.55);
  touch-action: none;
  pointer-events: none;
}

.mask-top { top: 0; left: 0; right: 0; }
.mask-bottom { bottom: 0; left: 0; right: 0; }
.mask-left { left: 0; }
.mask-right { right: 0; }

/* 裁剪框 */
.crop-box {
  position: absolute;
  pointer-events: auto;
  cursor: move;
  touch-action: none;
  z-index: 1005;
  background: rgba(255, 255, 255, 0.01); /* 关键：H5 某些浏览器不响应纯透明元素的点击 */
}

.crop-border {
  position: absolute;
  inset: 0;
  border: 2px solid rgba(255, 255, 255, 0.9);
  pointer-events: none;
}

/* 三分线 */
.crop-grid { 
  position: absolute; 
  inset: 0; 
  pointer-events: none;
}
.grid-line {
  position: absolute;
  background: rgba(255,255,255,0.3);
  pointer-events: none;
}
.grid-v { top: 0; bottom: 0; width: 1px; }
.grid-h { left: 0; right: 0; height: 1px; }

/* 四角控制点 */
.corner {
  position: absolute;
  width: 44px; /* H5 响应标准尺寸 */
  height: 44px;
  z-index: 1010;
  touch-action: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.corner::before, .corner::after {
  content: '';
  position: absolute;
  background: #ffffff;
}

.corner-tl { top: -2px; left: -2px; cursor: nw-resize; }
.corner-tl::before { top: 0; left: 0; width: 3px; height: 14px; }
.corner-tl::after { top: 0; left: 0; width: 14px; height: 3px; }

.corner-tr { top: -2px; right: -2px; cursor: ne-resize; }
.corner-tr::before { top: 0; right: 0; width: 3px; height: 14px; }
.corner-tr::after { top: 0; right: 0; width: 14px; height: 3px; }

.corner-bl { bottom: -2px; left: -2px; cursor: sw-resize; }
.corner-bl::before { bottom: 0; left: 0; width: 3px; height: 14px; }
.corner-bl::after { bottom: 0; left: 0; width: 14px; height: 3px; }

.corner-br { bottom: -2px; right: -2px; cursor: se-resize; }
.corner-br::before { bottom: 0; right: 0; width: 3px; height: 14px; }
.corner-br::after { bottom: 0; right: 0; width: 14px; height: 3px; }

/* 工具栏 */
.tool-bar {
  background: #121212;
  border-top: 1px solid #1a1a1a;
  padding: 8px 12px calc(8px + env(safe-area-inset-bottom));
  flex-shrink: 0;
}

.tool-tabs {
  display: flex;
  background: #1a1a1a;
  border-radius: 12px;
  overflow: hidden;
  padding: 4px;
}

.tool-tab {
  flex: 1;
  height: 64px;
  background: transparent;
  border: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: all 0.2s ease;
  position: relative;
}

.tool-tab.active {
  background: rgba(255, 255, 255, 0.03);
}

.tab-icon-wrap {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.tab-icon-wrap.crop { background: rgba(255, 69, 58, 0.1); }
.tab-icon-wrap.rotate { background: rgba(10, 132, 255, 0.1); }
.tab-icon-wrap.filter { background: rgba(255, 214, 10, 0.1); }

.tool-tab.active .tab-icon-wrap.crop { background: #ff453a; }
.tool-tab.active .tab-icon-wrap.rotate { background: #0a84ff; }
.tool-tab.active .tab-icon-wrap.filter { background: #ffd60a; }

.tab-icon { font-size: 16px; }
.tool-tab.active .tab-icon { filter: brightness(0) invert(1); }

.tab-text { 
  font-size: 12px; 
  font-weight: 500; 
  color: #8e8e93; 
}

.tool-tab.active .tab-text { 
  color: #ffffff; 
  font-weight: 600; 
}

.active-indicator {
  position: absolute;
  bottom: 6px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background: #6366f1;
  border-radius: 2px;
}

/* 工具面板 */
.tool-panel {
  padding: 16px 20px;
  min-height: 120px;
  overflow-y: auto;
}

.panel { animation: fadeIn 0.25s ease; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
}

.panel-hint { margin-bottom: 12px; }
.hint-text { font-size: 12px; color: rgba(255,255,255,0.35); }

/* 裁剪比例 */
.ratio-list { display: flex; gap: 8px; flex-wrap: wrap; }

.ratio-btn {
  min-width: 56px;
  height: 36px;
  padding: 0 12px;
  background: #2a2a2a;
  border: 1.5px solid transparent;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.ratio-btn.active { background: rgba(99,102,241,0.15); border-color: #6366f1; }
.ratio-btn:active { transform: scale(0.96); }

.ratio-label { font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.5); }
.ratio-btn.active .ratio-label { color: #6366f1; }

/* 旋转面板 */
.rotate-panel { display: flex; flex-direction: column; gap: 16px; }

.angle-display { text-align: center; }
.angle-num { font-size: 36px; font-weight: 200; color: #ffffff; letter-spacing: 2px; }

.rotate-btns { display: flex; gap: 12px; }

.rotate-btn {
  flex: 1;
  height: 44px;
  background: #2a2a2a;
  border: none;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.rotate-btn:active { background: #6366f1; transform: scale(0.98); }

.btn-icon { font-size: 18px; color: rgba(255,255,255,0.7); }
.btn-text { font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.7); }
.rotate-btn:active .btn-icon, .rotate-btn:active .btn-text { color: #ffffff; }

/* 滤镜列表 */
.filter-scroll { width: 100%; }

.filter-list {
  display: inline-flex;
  gap: 12px;
  padding-bottom: 4px;
}

.filter-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.filter-preview {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  overflow: hidden;
  border: 2px solid transparent;
  transition: all 0.2s ease;
}

.filter-item.active .filter-preview { border-color: #6366f1; }

.filter-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.filter-label {
  font-size: 11px;
  color: rgba(255,255,255,0.4);
  font-weight: 500;
  white-space: nowrap;
}

.filter-label.active { color: #6366f1; font-weight: 600; }
</style>
