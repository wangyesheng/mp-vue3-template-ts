<template>
  <AppContainer>
    <div class="reserve flex flex-col gap-y-3 p-3">
      <div class="section">
        <div class="title">预约时间</div>
        <div class="date-wrap flex gap-x-2">
          <div
            v-for="d in dateList"
            :key="d.value"
            class="date-item"
            :class="{ active: selectedDate?.value == d.value }"
            @click="handleSelectDate(d)"
          >
            <text>{{ d.weekDay }}</text>
            <text>{{ d.value }}</text>
          </div>
        </div>
      </div>
      <div class="section"><div class="title">选择课程</div></div>
      <div class="section"><div class="title">购买数量</div></div>
      <div class="section"><div class="title">预约时间</div></div>
    </div>

    <div class="footer">
      <div class="inner">
        <div class="price flex items-center self-end">
          <span>合计：</span>
          <span> ￥{{ goodsDetails.price }} </span>
        </div>
        <nut-button block size="large" type="primary" open-type="getUserInfo" shape="square">
          立即购买
        </nut-button>
      </div>
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { getGoodsDetailsRes } from '@/api'

interface IDateItem {
  // 周几，如 “ 周四 ”
  weekDay: string
  // 月-日，如 “ 07-09 ”
  value: string
}

const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function getDateList(days = 5): IDateItem[] {
  const today = dayjs()
  return Array.from({ length: days }, (_, i) => {
    const d = today.add(i, 'day')
    return {
      weekDay: WEEK_NAMES[d.day()],
      value: d.format('MM-DD'),
      isToday: i === 0,
    }
  })
}

const goodsDetails = ref<IGoodsInfo>({} as IGoodsInfo),
  dateList = ref<IDateItem[]>(getDateList(7)),
  selectedDate = ref<IDateItem>(dateList.value[0] ?? {})
function handleSelectDate(date: IDateItem) {
  selectedDate.value = date
}

onLoad(async ({ id = '16' }: { id?: string | undefined } = {}) => {
  console.log(id)
  try {
    uni.showLoading({
      title: '加载中...',
      mask: true,
    })
    const data = await getGoodsDetailsRes(id!)
    goodsDetails.value = data
  } finally {
    uni.hideLoading()
  }
})
</script>

<style lang="scss" scoped>
.section {
  background: #ffffff;
  border-radius: 23rpx;
  padding: 20rpx 30rpx;

  .title {
    font-weight: 400;
    font-size: 31rpx;
    color: #1d1d1d;
    margin-bottom: 25rpx;
  }

  .date-wrap {
    .date-item {
      width: 16%;
      background: #f8fafc;
      border-radius: 12rpx;
      border: 1rpx solid #ebebeb;
      font-weight: 400;
      font-size: 27rpx;
      color: #1d1d1d;
      padding: 16rpx 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      row-gap: 10rpx;

      &.active {
        background: #eaf0ff;
        border-color: var(--uvt-primary-color);
        color: var(--uvt-primary-color);
      }
    }
  }
}

.footer {
  width: 100%;
  position: fixed;
  left: 0;
  bottom: 0;
  background: #fff;
  box-shadow: 0rpx -2rpx 2rpx #f5f5f5;
  padding-bottom: calc(env(safe-area-inset-bottom) + 10rpx);
  padding-top: 30rpx;

  .inner {
    width: 100%;
    height: 100%;
    padding: 0 30rpx;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .price {
      & > label:first-child {
        font-size: 23rpx;
        color: rgba(0, 0, 0, 0.7);
      }

      & > label:last-child {
        font-weight: bold;
        font-size: 40rpx;
        color: #2064fa;
      }
    }

    :deep() {
      .nut-button {
        width: 50% !important;
      }
    }
  }
}
</style>
