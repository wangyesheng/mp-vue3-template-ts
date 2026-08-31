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
          primary-key="order_sn"
          :active="Boolean(currentMonth)"
          :api="getOrderSummaryListRes"
          :params="{
            month: currentMonth,
            settle: currentSettleType,
            type: currentOrderType,
          }"
        >
          <template #item="{ data }">
            <div class="order-summary-card">
              <div v-if="currentSettleType == 0" class="reason-wrap">
                <div class="reason-tag" :class="[INVOICE_MAP[data[unsettleKey]].type]">
                  <span
                    class="text-[26rpx]"
                    :class="[
                      INVOICE_MAP[data[unsettleKey]].key == 3
                        ? 'i-mdi-close-circle-outline'
                        : 'i-mdi-clock-outline',
                    ]"
                  />
                  <span>{{
                    INVOICE_MAP[data[unsettleKey]].reason ?? INVOICE_MAP[data[unsettleKey]].label
                  }}</span>
                </div>
                <span
                  v-if="[0, 3].includes(INVOICE_MAP[data[unsettleKey]].key)"
                  @click="navTo('/pages/invoice/index')"
                >
                  点击去处理
                </span>
              </div>
              <div class="card-top">
                <div class="service-name-price">
                  <span>
                    {{ data?.service_name }}
                  </span>
                  <span class="total-price"
                    >¥ {{ currentOrderType == 'hour' ? data.hour_price : data.reward_price }}</span
                  >
                </div>
                <div class="card-footer">
                  <div>{{ data?.vehicle_type }}</div>
                  <div class="fee">{{ currentOrderType == 'hour' ? '工时费' : '奖励金' }}</div>
                </div>
              </div>
              <nut-divider />
              <div class="card-bottom">
                <div class="order-row">
                  <span>订单号：{{ data?.order_sn }}</span>
                  <span
                    class="ml-1 text-[var(--uvt-primary-color)]"
                    @click.stop="copy(data?.order_sn!)"
                  >
                    复制
                  </span>
                </div>
              </div>
            </div>
          </template>
        </PageList>
      </div>
    </div>
  </app-container>
</template>

<script setup lang="ts">
import { getOrderSummaryListRes, getOrderSummaryRes } from '@/api'
import type { PageListInstance, PageListInstanceHolder } from '@/components/PageList/instance'
import { INVOICE_MAP } from '@/const'
import type { ORDER_TYPE_KEY } from '@/const'
import { copy, navTo } from '@/utils/uni'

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

const unsettleKey = computed(() => {
  return currentOrderType.value == 'hour' ? 'is_hour_invoiced' : 'is_reward_invoiced'
})

function onSettleRadioGroupChange() {
  // 切换结算状态时订单类型重置为工时费；程序修改不触发 radio 的 @change，这里必须主动刷新
  currentOrderType.value = 'hour'
  pageListRef.value?.refresh()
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
