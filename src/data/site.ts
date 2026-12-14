const postal = {
  street: { zh: '沙河口区西南路730号', en: 'No. 730 Xinan Road, Shahekou District' },
  locality: { zh: '大连市', en: 'Dalian' },
  postalCode: '116021',
  country: 'CN',
};

export const site = {
  url: (import.meta.env.SITE ?? 'https://www.dlhontek.com').replace(/\/$/, ''),
  brand: 'HOGT',
  company: { zh: '大连宏泰仪器有限公司', en: 'Dalian HOGT Instrument Co., Ltd.' },
  slogan: {
    zh: '浓度、水质、流量、液位与气体检测仪表',
    en: 'Concentration, Water Quality, Flow, Level & Gas Detection Instruments',
  },
  phone: '400-6653-599',
  tel: '0411-66886116 / 0411-66886115',
  fax: '0411-66886115',
  email: 'dlhogt@126.com',
  postal,
  address: {
    zh: `${postal.locality.zh}${postal.street.zh}（邮编 ${postal.postalCode}）`,
    en: `${postal.street.en}, ${postal.locality.en} ${postal.postalCode}, China`,
  },
  icp: '辽ICP备14015145号',
  wechatQr: '/images/wechat-qr.svg',
  inquiryEndpoint: import.meta.env.PUBLIC_INQUIRY_ENDPOINT ?? '',
  chatScript: import.meta.env.PUBLIC_CHAT_SCRIPT ?? '',
  baiduTongji: import.meta.env.PUBLIC_BAIDU_TONGJI ?? '',
};
