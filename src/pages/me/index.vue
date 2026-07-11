<template>
  <AppContainer>
    <div
      class="mb-[80rpx] flex flex-col items-center justify-center"
      :style="{ marginTop: `${menuButtonInfo.top + menuButtonInfo.height + 10}px` }"
    >
      <image class="h-[123rpx] w-[123rpx] rounded-full" mode="aspectFill" :src="appUser?.avatar" />
      <span class="mobile">{{ appUser?.mobile }}</span>
    </div>

    <div class="section">
      <div
        class="mb-[46rpx] flex items-center justify-between"
        hover-class="press"
        @click="navTo('/pages/order/index')"
      >
        <div class="left flex items-center gap-x-[25rpx]">
          <image mode="aspectFill" src="@/static/images/menu.png" />
          <span>全部订单</span>
        </div>
        <div class="i-mdi-chevron-right h-4 w-4 text-[#A9AAAE]"></div>
      </div>
      <div class="flex items-center justify-between" hover-class="press">
        <div class="left flex items-center gap-x-[25rpx]">
          <image mode="aspectFill" src="@/static/images/me-contract.png" />
          <span>客服热线</span>
        </div>
        <div class="i-mdi-chevron-right h-4 w-4 text-[#A9AAAE]"></div>
      </div>
    </div>

    <div class="section !mt-[30rpx]">
      <div class="flex items-center justify-between" hover-class="press" @click="appStore.logout">
        <div class="left flex items-center gap-x-[25rpx]">
          <image mode="aspectFill" src="@/static/images/logout.png" />
          <span>退出登录</span>
        </div>
        <div class="i-mdi-chevron-right h-4 w-4 text-[#A9AAAE]"></div>
      </div>
    </div>
  </AppContainer>
</template>

<script lang="ts" setup>
import { useAppStore } from '@/stores/app'
import { getMenuButtonInfo, navTo } from '@/utils/uni'

const menuButtonInfo = getMenuButtonInfo()

const appStore = useAppStore(),
  { appUser } = storeToRefs(appStore)
</script>

<style lang="scss" scoped>
.press {
  opacity: 0.7;
}
.mobile {
  font-weight: 600;
  font-size: 31rpx;
  color: rgba(0, 0, 0, 0.7);
  margin-top: 24rpx;
}

.section {
  background: #ffffff;
  border-radius: 23rpx;
  padding: 20rpx 30rpx;
  margin: 0 24rpx;

  image {
    width: 64rpx;
    height: 64rpx;
  }

  .left > label {
    font-weight: 400;
    font-size: 31rpx;
    color: #4d5464;
  }
}
</style>
