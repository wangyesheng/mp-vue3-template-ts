interface IPageParams {
  page: number
  limit: number
  [key: string]: any
}

interface IPageData<T> {
  total: number
  data: T[]
}

interface ILoginReqData {
  account: string
  password: string
  platform_type: string
}

interface IUserInfo {
  id: number
  user_id: number
  token: string
  username: string
  nickname: string
  mobile: string
  avatar: string
  group_id: string
}

interface IBannerInfo {
  id: number
  title: string
  image: string
  weigh: number
}

interface IGoodsTypeInfo {
  id: number
  name: string
  weigh: number
}

interface IGoodsInfo {
  id: number
  title: string
  image: string
  old_price: string
  price: string
  guide: string
  content: string
  group_code: string
  course_ids: string
  status_text: string
  goods_type_text: string
  course_list: ICourseInfo[]
}

interface ICourseInfo {
  id: number
  price: string
  status: string
  status_text: string
  title: string
  restrict: number
}

interface IPayRequest {
  goods_id: number
  course_id: number
  number: number
  reserve_time: string
  user_name: string
  user_mobile: string
}

interface IOrderInfo extends IGoodsInfo {
  is_pay: string
  is_pay_text: string
  number: string
  order_sn: string
  pay_sn: string
  pay_time: string
  reserve_time: string
  status: string | number
  status_text: string
  total: string
  user_id: string
  user_mobile: string
  user_name: string
  goods_info: IGoodsInfo
  createtime: number
  [key: string]: any
}

interface IAfterSaleReqData {
  order_id: number
  after_type: string
  after_reason: string
  after_explain: string
  after_images: string[] | string
  _after_images_list?: string[]
}

type OrderReqData = {
  order_id: number | string
  front_photos: string
  side_photos: string
  back_photos: string
  plate_number?: string
  frame_photo?: string
}

type OrderCarPhoto = Pick<
  OrderReqData,
  'front_photos' | 'side_photos' | 'back_photos' | 'frame_photo'
>

interface IStepInfo {
  id: number
  content: string
  createtime: string
  [key: string]: any
}

interface IAfterSaleInfo {
  id: number
  problem_desc: string
  images: string[]
  contact_name: string
  contact_phone: string
  createtime: string
  handle_status: number
  [key: string]: any
}

interface IInvoiceItem {
  id: number
  order_sn: string
  vehicle_type: string
  service_name: string
  hour_price: string
  reward_price: string
  total_amount: string
  is_special_text: string
  is_construction_text: string
  status_text: string
}

interface IInvoiceApplyInfo {
  total_number: number
  total_price: string
  invoice_info: { label: string; value: string }[]
}

interface ISummaryInfo {
  total_amount: string
  hour_amount: string
  reward_amount: string
  un_invoiced_amount: string
  un_invoiced_count: number
  invoiced_amount: number
  invoiced_count: number
  current_month: string
}

interface IPasswordInfo {
  oldpassword: string
  newpassword: string
  [key: string]: any
}
