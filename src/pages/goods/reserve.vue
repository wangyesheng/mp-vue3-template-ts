<template>
  <AppContainer>
    <div class="reserve flex flex-col gap-y-3 p-3">
      <div class="section">
        <div class="title flex items-center justify-between">
          <span>预约时间</span>
          <span
            v-if="extraDate"
            class="text-[24rpx] text-[var(--uvt-primary-color)]"
            @click="calendarVisible = true"
          >
            {{ extraDate.weekDay }} {{ extraDate.value }}
          </span>
        </div>
        <div class="date-wrap flex justify-between">
          <div
            v-for="d in dateList"
            :key="d.value"
            class="date-item"
            :class="{ active: selectedDate?.value == d.value }"
            @click="handleSelectTrigger(1, d)"
          >
            <text>{{ d.weekDay }}</text>
            <text>{{ d.formatValue }}</text>
          </div>
          <div class="more flex items-center" @click="calendarVisible = true">
            <div class="flex flex-col justify-center">
              <span>更多</span>
              <span>日期</span>
            </div>
            <div class="i-mdi-chevron-right h-4 w-4 text-[#A9AAAE]"></div>
          </div>
        </div>
      </div>
      <div class="section">
        <div class="title">选择课程</div>

        <div class="course-wrap flex flex-wrap items-center gap-2">
          <div
            v-for="item in goodsDetails.course_list"
            :key="item.id"
            class="course-item"
            :class="{ active: selectedCourse?.id == item.id }"
            @click="handleSelectTrigger(2, item)"
          >
            {{ item.title }}
          </div>
        </div>
      </div>
      <div class="section flex items-center justify-between">
        <div class="title !mb-0 flex items-center gap-x-[12rpx]">
          <span> 购买数量 </span>
          <span class="font-400 text-[19rpx] text-[#a9aaae]">
            {{ selectedCourse.restrict ? `每单限购${selectedCourse.restrict}张` : '不限购' }}
          </span>
        </div>

        <div class="flex items-center">
          <span
            class="i-mdi-minus-circle-outline text-[46rpx] text-[#C8C8C8]"
            @click="handleOperateNum('MINUS')"
          />
          <span class="w-[50rpx] text-center text-[31rpx] text-[#1d1d1d]">{{ number }}</span>
          <span
            class="i-mdi-plus-circle-outline text-[46rpx] text-[var(--uvt-primary-color)]"
            @click="handleOperateNum('PLUS')"
          />
        </div>
      </div>
      <nut-form star-position="right">
        <nut-form-item required label="您的姓名">
          <nut-input v-model="user_name" placeholder="请输入"></nut-input>
        </nut-form-item>
        <nut-form-item required label="手机号码">
          <nut-input v-model="user_mobile" placeholder="请输入"></nut-input>
        </nut-form-item>
      </nut-form>
    </div>

    <nut-calendar
      v-model:visible="calendarVisible"
      type="one"
      title="选择预约日期"
      :start-date="dateList[0]?.value"
      @choose="handleCalendarChoose"
    />

    <div class="footer">
      <div class="inner">
        <div class="price flex items-center self-end">
          <span>合计：</span>
          <span> ￥{{ computedTotalPrice }} </span>
        </div>
        <nut-button
          block
          size="large"
          type="primary"
          shape="square"
          :loading="payLoading"
          :disabled="payLoading"
          @click="pay"
        >
          {{ payLoading ? '支付中...' : '立即购买' }}
        </nut-button>
      </div>
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { callPayRes, getGoodsDetailsRes } from '@/api'
import Decimal from 'decimal.js'
import { useAppStore } from '@/stores/app'
import { debounce } from 'es-toolkit'
import { navTo, toast } from '@/utils/uni'

interface IDateItem {
  // 周几，如 “ 周四 ”
  weekDay: string
  // 年-月-日，如 “2026-07-09”
  value: string
  // 月-日，如 “ 07-09 ”
  formatValue: string
}

type OperateTypes = 'MINUS' | 'PLUS'

const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function getDateList(days = 5): IDateItem[] {
  const today = dayjs()
  return Array.from({ length: days }, (_, i) => {
    const d = today.add(i, 'day')
    return {
      weekDay: WEEK_NAMES[d.day()],
      value: d.format('YYYY-MM-DD'),
      formatValue: d.format('MM-DD'),
    }
  })
}

const { appUser } = storeToRefs(useAppStore())

const goodsDetails = ref<IGoodsInfo>({} as IGoodsInfo),
  dateList = ref<IDateItem[]>(getDateList()),
  selectedDate = ref<IDateItem>(dateList.value[0] ?? {}),
  selectedCourse = ref<ICourseInfo>({} as ICourseInfo),
  number = ref(1),
  user_name = ref(''),
  user_mobile = ref(appUser.value?.mobile),
  computedTotalPrice = computed(() =>
    Decimal(selectedCourse.value.price).times(Decimal(number.value)).toFixed(2),
  ),
  payLoading = ref(false),
  calendarVisible = ref(false),
  extraDate = ref<IDateItem | null>(null)

function handleSelectTrigger(type: number, data: IDateItem | ICourseInfo) {
  if (type == 1) {
    selectedDate.value = data as IDateItem
    // 切换回列表内的日期时，清空日历额外选择的日期
    extraDate.value = null
  } else if (type == 2) {
    number.value = 1
    selectedCourse.value = data as ICourseInfo
  }
}

function handleCalendarChoose(date: string | object) {
  const [, m, d, ymd, week] = date as string[]
  // 列表内已有的日期直接选中，不重复展示
  const exist = dateList.value.find((d) => d.value === ymd)
  if (exist) {
    extraDate.value = null
    selectedDate.value = exist
    return
  }
  const item: IDateItem = {
    weekDay: week,
    value: ymd,
    formatValue: m + d,
  }
  extraDate.value = item
  selectedDate.value = item
}

function handleOperateNum(type: OperateTypes) {
  if (type == 'MINUS' && number.value == 1) return
  if (
    type == 'PLUS' &&
    selectedCourse.value.restrict > 0 &&
    selectedCourse.value.restrict == number.value
  ) {
    return toast(`每单限购${selectedCourse.value.restrict}张`)
  }

  type == 'MINUS' ? number.value-- : number.value++
}

const pay = debounce(async () => {
  try {
    if (!user_name.value) return toast('请输入您的姓名')
    if (!user_mobile.value) return toast('请输入手机号码')

    payLoading.value = true
    const data = await callPayRes({
      goods_id: goodsDetails.value.id,
      course_id: selectedCourse.value.id,
      number: number.value,
      reserve_time: selectedDate.value.value,
      user_name: user_name.value,
      user_mobile: user_mobile.value!,
    })
    if (data && data.pay_params) {
      // 原生微信支付
      uni.requestPayment({
        ...data.pay_params,
        async success(result: any) {
          console.log('用户支付扣款成功', result)
          payLoading.value = false
          navTo('/pages/goods/success')
        },
        fail(error: any) {
          console.log('用户支付扣款失败', error)
          payLoading.value = false
        },
      })
    } else {
      navTo('/pages/goods/success')
    }
  } catch (error) {
    console.log('callPayRes', error)
    payLoading.value = false
  }
}, 500)

onLoad(async ({ id = '16' }: { id?: string | undefined } = {}) => {
  try {
    uni.showLoading({
      title: '加载中...',
      mask: true,
    })
    const data = await getGoodsDetailsRes(id!)
    goodsDetails.value = data
    selectedCourse.value = data.course_list?.[0] ?? {}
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
      width: 15%;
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
    .more {
      font-weight: 400;
      font-size: 27rpx;
      color: #2064fa;
    }
  }

  .course-wrap {
    .course-item {
      background: #f2f4f8;
      border-radius: 8rpx;
      border: 1rpx solid #d8d8d8;
      font-weight: 400;
      font-size: 27rpx;
      color: #545454;
      width: fit-content;
      padding: 6rpx 10px;

      &.active {
        background: #eaf0ff;
        border-radius: 8rpx;
        border: 1rpx solid #2064fa;
        color: var(--uvt-primary-color);
      }
    }
  }
}
:deep() {
  .nut-cell-group {
    .nut-cell-group__wrap {
      margin: 0 !important;
      border-radius: 23rpx !important;
    }
  }

  .nut-form-item__label,
  .input-placeholder {
    font-size: 31rpx !important;
    color: #1d1d1d !important;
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
        width: 55% !important;
      }
    }
  }
}
</style>
