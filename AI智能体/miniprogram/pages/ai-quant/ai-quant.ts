Page({
  data: {
    painPoints: [
      { icon: '⏰', title: '精力瓶颈', desc: '熬夜盯盘身心俱疲，无法覆盖全市场机会', bgClass: 'pain-red' },
      { icon: '💔', title: '情绪干扰', desc: '追涨杀跌、贪婪恐惧，人性弱点难克服', bgClass: 'pain-orange' },
      { icon: '⚡', title: '效率滞后', desc: '人工下单速度慢，错过毫秒级行情波动', bgClass: 'pain-blue' }
    ],
    features: [
      { icon: '🛡️', title: '全栈自研，安全可控', desc: '基于开源 Lean 引擎深度优化，支持本地私有化部署。自主搭建数据管道与风控模块，杜绝黑箱风险。', iconBg: 'icon-blue' },
      { icon: '🧠', title: '多模态智能决策', desc: '融合行情、财报、新闻、舆情、社交媒体等多源数据，实现全方位市场洞察。', iconBg: 'icon-purple', showAssets: true },
      { icon: '✨', title: '策略即服务', desc: '内置超跌反弹、缠论突破等实战模型。支持自然语言指令，一键回测，策略效果清晰可见。', iconBg: 'icon-amber' },
      { icon: '🤖', title: '全自动交易闭环', desc: '从信号发现到订单执行全程无人干预。对接主流券商，实盘无缝衔接，自动止损止盈。', iconBg: 'icon-green' }
    ],
    assets: [
      { name: '股票', detail: '美股 · A股 · 港股通', colorClass: 'asset-blue' },
      { name: '期货', detail: 'CME · ICE · 国内商品', colorClass: 'asset-amber' },
      { name: '期权', detail: '含 Greeks 实时计算', colorClass: 'asset-green' },
      { name: '加密货币', detail: 'Binance · Coinbase', colorClass: 'asset-orange' },
      { name: '外汇', detail: '全球主要货币对 24h 交易', colorClass: 'asset-indigo', full: true }
    ],
    scenarios: [
      { icon: '🏛️', title: '私募基金', desc: '构建差异化策略\n提升夏普比率', color: 'accent' },
      { icon: '🏦', title: '家族办公室', desc: '资产稳健增值\n降低人为风险', color: 'blue' },
      { icon: '👔', title: '资深股民', desc: '解放双手\n专注策略设计', color: 'green' },
      { icon: '💼', title: '企业财务', desc: '智能管理头寸\n提升资金效率', color: 'purple' }
    ]
  },
  onConsult() {
    wx.showModal({
      title: '预约咨询',
      content: '请添加微信咨询本地部署方案',
      confirmText: '我知道了',
      showCancel: false
    })
  }
})
