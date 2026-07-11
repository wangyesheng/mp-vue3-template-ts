<template>
  <AppContainer>
    <div class="result flex flex-col items-center">
      <image class="h-[128rpx] w-[128rpx]" mode="aspectFill" src="@/static/images/success.png" />
      <span>支付成功</span>
    </div>
    <div class="action flex items-center justify-evenly">
      <nut-button plain type="primary" size="large" @click="navTo('/pages/order/index')">
        查看订单
      </nut-button>
      <nut-button plain type="primary" size="large" @click="switchTab('/pages/home/index')">
        返回首页
      </nut-button>
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import { navTo, switchTab } from '@/utils/uni'
</script>

<style lang="scss" scoped>
.result {
  margin: 200rpx 0 250rpx;

  & > label {
    font-size: 46rpx;
    color: rgba(0, 0, 0, 0.7);
    margin-top: 46rpx;
  }
}

.action {
  :deep() {
    .nut-button {
      width: 30%;
      background: transparent !important;
    }
  }
}
</style>
