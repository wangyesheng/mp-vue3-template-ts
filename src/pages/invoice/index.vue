<template>
  <app-container>
    <div class="invoice-page">
      <month-switcher v-model="currentMonth" />
      <div class="summary-card flex justify-between">
        <div class="summary-item uninvoiced">
          <div class="top">
            <div class="icon">
              <image src="@/static/images/uninvoiced.png" mode="aspectFit"></image>
            </div>
            <div class="info">
              <span class="label"> 未开票总额 </span>
              <span class="value">¥ {{ invoiceOverviewInfo.uninvoiced_amount }}</span>
            </div>
          </div>
          <div class="bottom flex items-center">
            <div class="flex flex-1 flex-col items-start">
              <span>工时费</span>
              <span>¥ {{ invoiceOverviewInfo.hour_uninvoiced_amount }}</span>
              <span class="count">{{ invoiceOverviewInfo.hour_uninvoiced_count }} 单未开</span>
            </div>
            <nut-divider direction="vertical" />
            <div class="flex flex-1 flex-col items-end">
              <span>奖励金</span>
              <span>¥ {{ invoiceOverviewInfo.reward_uninvoiced_amount }}</span>
              <span class="count">{{ invoiceOverviewInfo.reward_uninvoiced_count }} 单未开</span>
            </div>
          </div>
        </div>
        <div class="summary-item invoiced">
          <div class="top">
            <div class="icon">
              <image src="@/static/images/invoiced.png" mode="aspectFit"></image>
            </div>
            <div class="info">
              <span class="label"> 已开票总额 </span>
              <span class="value">¥ {{ invoiceOverviewInfo.invoiced_amount }}</span>
            </div>
          </div>
          <div class="bottom flex items-center">
            <div class="flex flex-1 flex-col items-start">
              <span>工时费</span>
              <span>¥ {{ invoiceOverviewInfo.hour_invoiced_amount }}</span>
              <span class="count">{{ invoiceOverviewInfo.hour_invoiced_count }} 单已开</span>
            </div>
            <nut-divider direction="vertical" />
            <div class="flex flex-1 flex-col items-end">
              <span>奖励金</span>
              <span>¥ {{ invoiceOverviewInfo.reward_invoiced_amount }}</span>
              <span class="count"> {{ invoiceOverviewInfo.reward_invoiced_count }} 单已开 </span>
            </div>
          </div>
        </div>
      </div>

      <nut-tabs v-if="currentMonth" v-model="checkedInvoiceTabKey">
        <nut-tab-pane v-for="item in invoiceTypes" :key="item.key" :title="item.label">
          <div v-if="checkedInvoiceTabKey == item.key" class="orderType mb-3">
            <nut-radio-group
              v-model="currentOrderType"
              direction="horizontal"
              @change="onRadioGroupChange"
            >
              <nut-radio
                v-for="orderItem in orderTypes"
                :key="orderItem.key"
                shape="button"
                size="small"
                :label="orderItem.key"
              >
                {{ orderItem.label }}
              </nut-radio>
            </nut-radio-group>
          </div>
          <page-list
            :ref="(ref) => setPageListRef(item, ref)"
            :api="getInvoiceListRes"
            :params="{ month: currentMonth, is_invoiced: item.key, type: currentOrderType }"
            :active="checkedInvoiceTabKey == item.key"
            :render-type="item.key == 0 || item.key == 3 ? 'checkbox' : 'text'"
          >
            <template #item="{ data }">
              <OrderInfo type="1" :data="data" :order-type="currentOrderType" />
            </template>
          </page-list>
        </nut-tab-pane>
      </nut-tabs>

      <!-- 底部开票栏 -->
      <div v-if="currentSelectedInvoiceKeys.length > 0" class="invoice-bar">
        <nut-button
          block
          size="large"
          type="primary"
          custom-color="linear-gradient(135deg, #22c55e, #16a34a)"
          @tap="
            navTo(
              `/pages/invoice/apply?ids=${currentSelectedInvoiceKeys.join()}&type=${currentOrderType}`,
            )
          "
        >
          {{ isReturn ? '重新提交' : '开具发票' }}
        </nut-button>
      </div>
    </div>
  </app-container>
</template>

<script setup lang="ts">
import { getInvoiceListRes, getInvoiceSummaryRes } from '@/api'
import { setPageListRef } from '@/components/PageList/instance'
import type { PageListInstanceHolder } from '@/components/PageList/instance'
import type { InvoiceType as InvoiceTypeBase, ORDER_TYPE_KEY } from '@/const'
import { INVOICE_TYPES } from '@/const'
import { useAppStore } from '@/stores/app'
import { navTo } from '@/utils/uni'

interface InvoiceType extends InvoiceTypeBase, PageListInstanceHolder {}
interface OrderType extends PageListInstanceHolder {
  key: ORDER_TYPE_KEY
  label: string
}

const appStore = useAppStore()
const invoiceTypes = ref<InvoiceType[]>(
    INVOICE_TYPES.map((x) => ({ ...x, instance: null }) as InvoiceType),
  ),
  orderTypes = ref<OrderType[]>([
    { key: 'hour', label: '工时费', instance: null },
    { key: 'reward', label: '奖励金', instance: null },
  ])
const currentMonth = ref(),
  invoiceOverviewInfo = ref<Partial<ISummaryInfo>>({}),
  checkedInvoiceTabKey = ref(0),
  currentOrderType = ref<ORDER_TYPE_KEY>('hour')

const currentInvoiceTab = computed(() => {
    const tab = invoiceTypes.value.find((x) => x.key == checkedInvoiceTabKey.value)
    return tab
  }),
  isReturn = computed(() => currentInvoiceTab.value?.key == 3),
  currentSelectedInvoiceKeys = computed(() => {
    return currentInvoiceTab.value?.instance?.getSelectedKeys() ?? []
  })

watch(() => currentMonth.value, getInvoiceOverview)

async function getInvoiceOverview() {
  if (!currentMonth.value) return
  const data = await getInvoiceSummaryRes(currentMonth.value)
  invoiceOverviewInfo.value = data
}

function onRadioGroupChange() {
  if ([0, 3].some((value) => value == currentInvoiceTab.value?.key)) {
    currentInvoiceTab.value?.instance?.setSelectedKeys()
  }
  currentInvoiceTab.value?.instance?.refresh()
}

onShow(() => {
  if (appStore.checkNeedRefresh(false)) {
    getInvoiceOverview()
    currentInvoiceTab.value?.instance?.refresh()
  }
})

onPullDownRefresh(getInvoiceOverview)
</script>

<style lang="scss" scoped>
.invoice-page {
  padding: 32rpx;
  padding-bottom: 160rpx;
  background: var(--uvt-primary-bg-color);

  :deep() {
    .nut-tab-pane {
      padding: 0 !important;
      margin-top: 20rpx;
      background: transparent !important;
    }

    .nut-divider.nut-divider-vertical {
      margin: 0 10rpx !important;
    }
  }
}

.summary-card {
  margin-top: 30rpx;

  .summary-item {
    width: 49%;
    background: #fff;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.03);
    border-radius: 20rpx;
    padding: 12rpx 20rpx;
    font-size: 24rpx;
    color: #333;
    display: flex;
    flex-direction: column;
    row-gap: 10rpx;

    &.uninvoiced {
      .icon {
        background: #fff7ed;
      }

      .value {
        color: #f97316;
      }

      // .count {
      //   background: #fff7ed;
      //   padding: 2rpx 4rpx;
      //   color: #f97316;
      //   border-radius: 2rpx;
      // }
    }

    &.invoiced {
      .icon {
        background: #f0fdf4;
      }

      .value {
        color: #22c55e;
      }

      // .count {
      //   background: #f0fdf4;
      //   padding: 2rpx 4rpx;
      //   color: #22c55e;
      //   border-radius: 5rpx;
      // }
    }

    .top {
      display: flex;
      align-items: center;
      column-gap: 20rpx;

      .icon {
        width: 80rpx;
        height: 80rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;

        image {
          width: 48rpx;
          height: 48rpx;
        }
      }

      .info {
        display: flex;
        flex-direction: column;
        justify-content: space-between;

        .label {
          font-size: 26rpx;
        }

        .value {
          font-size: 32rpx;
          font-weight: 700;
        }
      }
    }

    .bottom {
      color: #6b7280;

      & > view {
        row-gap: 5rpx;
      }
    }
  }

  .uninvoiced {
  }

  .invoiced {
  }
}

// 统计卡片
.stats-row {
  margin-top: 30rpx;
  display: flex;
  gap: 20rpx;

  .stat-card {
    flex: 1;
    display: flex;
    gap: 8rpx;
    align-items: center;
    flex-direction: column;
    justify-content: center;
    padding: 12rpx 10rpx;
    border-radius: 20rpx;
    color: #6b7280;

    &.uninvoiced {
      background: linear-gradient(135deg, #fff7ed, #ffedd5);
      border: 2rpx solid #f97316;

      .stat-amount .value {
        color: #f97316;
      }
    }

    &.invoiced {
      background: linear-gradient(135deg, #f0fdf4, #dcfce7);
      border: 2rpx solid #22c55e;

      .stat-amount .value {
        color: #22c55e;
      }
    }

    .stat-label {
      margin-bottom: 4rpx;
      font-size: 24rpx;
      color: #6b7280;
    }

    .stat-amount {
      margin-bottom: 4rpx;
      font-size: 24rpx;
    }

    .stat-sub {
      font-size: 22rpx;
      color: #9ca3af;
    }
  }
}

// 底部开票栏
.invoice-bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  border-top: 1rpx solid #f0f2f5;
  box-shadow: 0 -8rpx 32rpx rgb(0 0 0 / 6%);
}
</style>
