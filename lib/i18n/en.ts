export const en = {
  language: 'English',
  navigation: { guides:'Guides', blog:'Blog', contact:'Contact Us', about:'About Us', dmca:'DMCA', terms:'Terms & Conditions', open:'Open navigation', close:'Close navigation', home:'Your Matrix Destiny home', readings:'Open my readings' },
  calculator: { personal:'Personal', compatibility:'Compatibility', child:'Child', name:'First name', dob:'Date of birth', age:'Age (years)', calculate:'Calculate my matrix', calculating:'Creating your reading?', intro:'Enter your details to create a personal reading.' },
} as const;
export type Messages = { [K in keyof typeof en]: typeof en[K] extends string ? string : { [P in keyof typeof en[K]]: string } };
