<template>
  <AppContainer>
    <div class="order-wrap">
      <div class="tabs-wrap mb-[24rpx] flex items-center justify-around">
        <div
          v-for="item in orderTabs"
          :key="item.key"
          class="tab-item"
          :class="activeTabKey == item.key ? 'active' : ''"
          @click="handleTabChange(item)"
        >
          {{ item.label }}
        </div>
      </div>

      <PageList
        ref="pageListRef"
        :active="activeTabKey !== undefined"
        :api="getOrdersRes"
        :params="{ status: activeTabKey }"
      >
        <template #item="{ data }">
          <div class="section">
            <OrderInfo
              show-status
              show-full-title
              :data="data"
              @click="navTo(`/pages/order/details?id=${data.id}`)"
            />
            <div class="mt-3 flex items-center justify-between">
              <div v-if="data.status == 0" class="remaining flex items-center">
                <span> 剩余时间： </span>
                <nut-countdown format="mm:ss" :end-time="getCountdownEnd(data)" />
              </div>
              <div class="flex items-center justify-between gap-x-2">
                <nut-button v-if="data.status == 0" size="mini" @click="handleCancelOrder(data)">
                  取消订单
                </nut-button>
                <nut-button
                  v-if="data.status == 0"
                  plain
                  type="primary"
                  size="mini"
                  :loading="currentOrder.id == data.id && payLoading"
                  :disabled="currentOrder.id == data.id && payLoading"
                  @click="repay(data)"
                >
                  {{ currentOrder.id == data.id && payLoading ? '支付中...' : '继续付款' }}
                </nut-button>
              </div>
            </div>
          </div>
        </template>
      </PageList>
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import { cancelOrderRes, getOrdersRes, repayRes } from '@/api'
import type { PageListInstance } from '@/components/PageList/instance'
import { navTo } from '@/utils/uni'
import { debounce } from 'es-toolkit'

interface ITabInfo {
  key: number
  label: string
}

const orderTabs = [
  { key: -1, label: '全部' },
  { key: 0, label: '待付款' },
  { key: 1, label: '待核销' },
  { key: 2, label: '已完成' },
  { key: 4, label: '退款/售后' },
]
const activeTabKey = ref(),
  pageListRef = ref<PageListInstance>(),
  currentOrder = ref<IOrderInfo>({} as IOrderInfo),
  payLoading = ref(false)

function getCountdownEnd(data: IOrderInfo) {
  return data.createtime * 1000 + 15 * 60 * 1000
}

function handleTabChange(data: ITabInfo) {
  activeTabKey.value = data.key
  pageListRef.value?.refresh()
}

function handleCancelOrder(data: IOrderInfo) {
  uni.showModal({
    title: '提示',
    content: '确定取消订单吗？',
    async success({ confirm }) {
      if (confirm) {
        await cancelOrderRes(data.id)
        pageListRef.value?.refresh()
      }
    },
  })
}

const repay = debounce(async (payload: IOrderInfo) => {
  try {
    currentOrder.value = payload
    payLoading.value = true
    const data = await repayRes(payload.id)
    if (data) {
      // 原生微信支付
      uni.requestPayment({
        ...data.pay_params,
        async success(result: any) {
          console.log('用户支付扣款成功', result)
          payLoading.value = false
          pageListRef.value?.refresh()
          // navTo('/pages/me/wallet')
        },
        fail(error: any) {
          console.log('用户支付扣款失败', error)
          payLoading.value = false
        },
      })
    }
  } catch (error) {
    console.log('callPayRes', error)
    payLoading.value = false
  }
}, 500)

onLoad(({ type }: { type?: string | undefined } = {}) => {
  activeTabKey.value = type ? +type : -1
  pageListRef.value?.refresh()
})
</script>

<style lang="scss" scoped>
.order-wrap {
  padding: 20rpx 24rpx;

  .tabs-wrap {
    width: 100%;
    background: #ffffff;
    border-radius: 15rpx;
    padding: 5rpx;

    .tab-item {
      font-weight: 500;
      font-size: 27rpx;
      color: rgba(0, 0, 0, 0.4);
      width: 25%;
      height: 60rpx;
      line-height: 60rpx;
      text-align: center;

      &.active {
        background: var(--uvt-primary-color);
        border-radius: 15rpx;
        color: #fff;
      }
    }
  }

  .section {
    background: #ffffff;
    border-radius: 23rpx;
    padding: 15rpx 24rpx 30rpx;
  }
}
</style>
