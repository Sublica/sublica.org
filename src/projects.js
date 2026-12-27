import candy from './art/candy.svg'
import stars from './art/stars.svg'
import moss from './art/moss.svg'
import jade from './art/jade.svg'

export const org = 'https://github.com/Sublica'
export const skins = [candy, stars, moss, jade].map((data) => 'data:image/svg+xml;base64,' + data)
export const skinNames = ['青糖', '星屑', '苔岩', '碎玉']
export const projects = [
  {
    name: 'Orditela',
    type: '智能体内核原型',
    building: '调度站',
    gear: 'key',
    doc: 'capabilities.md',
    about: '为智能体分配工作、限定权限，记录每次行动的结果。',
    question: '谁能发出开船通知？',
    note: '发布权限演示',
    explanation: '你起草了一份通知。先看看自己能不能直接发布。',
    run: '以起草人身份发布',
    alt: '换成发布人再试',
    labels: ['参与者', '权限表', '公告牌'],
  },
  {
    name: 'Pactium',
    type: '可验证的证明',
    building: '钟楼',
    gear: 'lens',
    doc: 'README.md',
    about: '为操作记录生成可核对的证明，让接收方独立验证内容。',
    question: '这封信改过吗？',
    note: '本地验签',
    explanation: '有人把「开船」改成了「停船」。用原来的签名验一验。',
    run: '核对改过的信',
    alt: '换回原文再核对',
    labels: ['航班通知', '签名核对', '收件人'],
  },
  {
    name: 'Cordinary',
    type: '通信协议',
    building: '双塔',
    gear: 'radio',
    doc: 'README.md',
    about: '定义端点、通讯站和网络之间的规则，让不同实现按同一份协议通信。',
    room: 'radio',
  },
  {
    name: 'BadTower.js',
    type: '盲中继',
    building: '灯塔',
    gear: 'lantern',
    doc: 'README.md',
    about: '按投递标识保管密封的数据包，等待收件人取件和确认。',
    question: '朋友离线，信能寄到吗？',
    note: '本地信箱演示',
    explanation: '朋友还没上线。先把信交给灯塔，看看它会停在哪儿。',
    run: '寄出这封信',
    alt: '让朋友上线取信',
    labels: ['发件人', '中继信箱', '收件人'],
  },
]
export const stops = [17, 39, 61, 83]
export const arrow =
  '<svg viewBox="0 0 16 16" class="arrow" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10"/></svg>'
export function link(i, doc = false) {
  const p = projects[i]
  const url = org + '/' + p.name + (doc ? '/blob/HEAD/docs/' + p.doc : '')
  return (
    '<a target="_blank" rel="noopener" class="link" aria-label="' +
    p.name +
    (doc ? ' 文档' : ' 源码') +
    '" href="' +
    url +
    '">' +
    (doc ? '文档' : '源码') +
    arrow +
    '</a>'
  )
}
