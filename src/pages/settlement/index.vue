<template>
  <app-container>
    <div class="settlement-page">
      <!-- 顶部月份选择器 -->
      <MonthSwitcher v-model="currentMonth" />

      <!-- 汇总卡片 -->
      <Summary :data="summaryInfo" />

      <!-- 明细列表 -->
      <div class="detail-section">
        <div class="section-header">
          <span class="section-title">结算明细</span>
          <!-- <span class="section-count">共 {{ list.length }} 条</span> -->
        </div>

        <div class="mb-2 flex justify-between">
          <nut-radio-group
            v-model="currentSettleType"
            direction="horizontal"
            shape="button"
            @change="onSettleRadioGroupChange"
          >
            <nut-radio
              v-for="item in settleTypes"
              :key="item.key"
              shape="button"
              size="small"
              :label="item.key"
            >
              {{ item.label }}
            </nut-radio>
          </nut-radio-group>

          <div class="orderType">
            <nut-radio-group
              v-model="currentOrderType"
              direction="horizontal"
              @change="onOrderRadioGroupChange"
            >
              <nut-radio
                v-for="item in orderTypes"
                :key="item.key"
                shape="button"
                size="small"
                :label="item.key"
              >
                {{ item.label }}
              </nut-radio>
            </nut-radio-group>
          </div>
        </div>

        <PageList
          ref="pageListRef"
          :active="Boolean(currentMonth)"
          :api="getOrderSummaryListRes"
          :params="{
            month: currentMonth,
            settle: currentSettleType,
            type: currentOrderType,
          }"
        >
          <template #item="{ data }">
            <OrderInfo type="2" :data="data" :order-type="currentOrderType" />
          </template>
        </PageList>
      </div>
    </div>
  </app-container>
</template>

<script setup lang="ts">
import { getOrderSummaryListRes, getOrderSummaryRes } from '@/api'
import type { PageListInstance, PageListInstanceHolder } from '@/components/PageList/instance'
import type { ORDER_TYPE_KEY } from '@/const'

interface SettleType extends PageListInstanceHolder {
  key: 0 | 1
  label: string
}

interface OrderType extends PageListInstanceHolder {
  key: ORDER_TYPE_KEY
  label: string
}

const currentMonth = ref(),
  summaryInfo = ref<Partial<ISummaryInfo>>({}),
  pageListRef = ref<PageListInstance>(),
  settleTypes = ref<SettleType[]>([
    { key: 0, label: '未结算', instance: null },
    { key: 1, label: '已结算', instance: null },
  ]),
  currentSettleType = ref(0),
  orderTypes = ref<OrderType[]>([
    { key: 'hour', label: '工时费', instance: null },
    { key: 'reward', label: '奖励金', instance: null },
  ]),
  currentOrderType = ref<ORDER_TYPE_KEY>('hour')

async function getOrderSummary(month: string) {
  const data = await getOrderSummaryRes(month)
  summaryInfo.value = data
}

let isResetOrderType = false
function onSettleRadioGroupChange() {
  if (currentOrderType.value != 'hour') {
    currentOrderType.value = 'hour'
    isResetOrderType = true
  }
  if (!isResetOrderType) {
    pageListRef.value?.refresh()
  }
  isResetOrderType = false
}

function onOrderRadioGroupChange() {
  pageListRef.value?.refresh()
}

watch(
  () => currentMonth.value,
  (newValue, oldValue) => {
    getOrderSummary(newValue)
    if (oldValue) {
      pageListRef.value?.refresh()
    }
  },
)
</script>

<style lang="scss" scoped>
.settlement-page {
  background: var(--uvt-primary-bg-color);
  padding: 32rpx;
  padding-bottom: 48rpx;
  display: flex;
  flex-direction: column;
  row-gap: 30rpx;
}

// 明细区域
.detail-section {
  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24rpx;

    .section-title {
      font-size: 34rpx;
      font-weight: 700;
      color: #1a1a2e;
    }

    .section-count {
      padding: 6rpx 18rpx;
      font-size: 24rpx;
      color: #6b7280;
      background: #fff;
      border-radius: 20rpx;
    }
  }
}
</style>
