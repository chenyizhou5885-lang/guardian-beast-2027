import { isMockApi } from '@/api/client';

export default function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const privacy = type === 'privacy';
  const edition = isMockApi ? '前端体验版' : '正式版';

  const privacySections = isMockApi
    ? [
        { title: '我们处理哪些信息', body: '答题选择、匿名标识、订单与收藏记录仅用于完成测评和恢复本机收藏。当前体验版使用浏览器 localStorage 保存这些数据，不收集手机号、姓名或身份证。' },
        { title: '选填邮箱', body: '邮箱仅用于补发专属收藏链接，不是领取神兽的条件，也不会用于营销订阅。当前为模拟交付，不会真实发送邮件。' },
        { title: '保存与删除', body: '体验版数据保存在当前浏览器中，直到你清除网站数据或浏览器存储。你可以通过清除本网站数据删除本机记录。正式上线后，保存期限与删除方式以正式政策为准。' },
      ]
    : [
        { title: '我们处理哪些信息', body: '答题选择与结果、订单编号与支付状态、收藏卡编号、你主动填写的邮箱地址，仅用于完成测评、发放收藏卡与补发专属链接。我们不收集姓名、身份证或银行卡信息；支付过程由支付宝完成，本站不接触你的支付账号与支付密码。' },
        { title: '选填邮箱', body: '邮箱仅用于把专属收藏链接发送给你，不填写也不影响已购买的收藏卡使用，且不会用于营销订阅。邮件通过第三方邮件服务发出。' },
        { title: '保存与删除', body: '订单与收藏卡记录保存在本站服务器数据库中，用于支付对账与链接恢复。如需删除，可凭支付宝交易中的商户订单号联系运营方，我们会在核实订单归属后处理。服务端日志仅保留必要的运行与安全记录。' },
      ];

  const termsSections = isMockApi
    ? [
        { title: '娱乐性质', body: '本产品是基于日常选择的趣味测评，结果与祝福仅供娱乐，不构成预测、医疗、心理或财务建议。' },
        { title: '体验版支付', body: '页面展示的 6.88 元为正式产品确定的单次收藏价格。当前所有支付均为明确标识的模拟流程，不会扣款，也不构成真实交易。' },
        { title: '收藏凭证', body: '专属链接是查看收藏的凭证，请自行保存。清理浏览器或更换设备后，本机收藏列表可能消失；体验版不支持账号找回。' },
      ]
    : [
        { title: '娱乐性质', body: '本产品是基于日常选择的趣味测评，结果与祝福仅供娱乐，不构成预测、医疗、心理或财务建议。' },
        { title: '价格与支付', body: '每张数字收藏卡 6.88 元，单次一次性购买，非订阅、不自动续费。支付通过支付宝电脑网站支付完成，下单后请在支付宝收银台完成付款；未付款订单会在超时后关闭。' },
        { title: '交付方式', body: '付款成功后页面立即揭晓完整神兽形象，并生成带独立编号的数字收藏卡；你也可以选填邮箱，把专属链接寄到邮箱。专属链接是查看收藏的凭证，请自行保存。' },
        { title: '退款', body: '数字收藏卡属于即时交付的虚拟内容。若出现重复扣款、未到账或链接无法访问等问题，可凭支付宝交易号联系运营方核实，我们将按实际情况原路退款。' },
        { title: '收藏找回', body: '专属链接可长期重复访问。本产品不做账号体系，更换设备或清理浏览器后，请使用邮件中的链接或原始链接恢复收藏。' },
      ];

  const sections = privacy ? privacySections : termsSections;

  return (
    <article className="page-safe mx-auto max-w-[720px] pb-12 pt-8">
      <p className="text-label text-muted-foreground">守护神兽 2027 · {edition}</p>
      <h1 className="display-serif mt-3 text-title">{privacy ? '隐私政策' : '用户协议'}</h1>
      <div className="mt-7 space-y-6 text-body leading-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="display-serif text-heading">{section.title}</h2>
            <p className="mt-2 text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
