<template>
  <nut-popup
    round
    position="bottom"
    pop-class="bind-mobile-popup"
    :visible="props.visible"
    @close="() => emits('update:visible', !props.visible)"
  >
    <div class="popup-wrap">
      <!-- 授权按钮 -->
      <nut-button
        v-if="isAgree"
        block
        type="primary"
        size="large"
        open-type="getPhoneNumber"
        @getphonenumber="props.getPhoneNumber"
      >
        微信快捷登录
      </nut-button>
      <nut-button v-else block type="primary" size="large" @click="handleCheck">
        微信快捷登录
      </nut-button>

      <nut-animate type="shake" :show="showAnimate">
        <nut-checkbox v-model="isAgree" icon-size="14">
          <text class="privacy-text">
            <text>我已阅读并同意</text>
            <text class="link" @click.stop="navTo(`/pages/login/richtext?type=1`, false)">
              《用户服务协议》
            </text>
            <text class="link" @click.stop="navTo(`/pages/login/richtext?type=2`, false)">
              《隐私政策》
            </text>
          </text>
        </nut-checkbox>
      </nut-animate>
    </div>
  </nut-popup>
</template>

<script setup>
import { navTo } from '@/utils/uni'
import { debounce } from 'es-toolkit'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  getPhoneNumber: {
    type: [Function, null],
    default: null,
  },
})
const emits = defineEmits(['update:visible'])

const isAgree = ref(false),
  showAnimate = ref(false)
const handleCheck = debounce(() => {
  if (!isAgree.value) {
    showAnimate.value = true
    uni.vibrateShort({ type: 'middle' })
    setTimeout(() => {
      showAnimate.value = false
    })
  }
}, 500)
</script>
