import{j as s,a as i}from"./Center-nJr62ZQb.js";import{S as o,c as t}from"./PopupsTriggerPersistenceViews-BL0M1m7y.js";import"./iframe-DxR-K2qj.js";import"./preload-helper-PPVm8Dsz.js";import"./PopupsTriggerViews-ClvqT8E6.js";import"./usePersistence-DPTWvyea.js";const n=["open","onOpenChange","onClose","children","elemProps","triggerProps","trigger","isOk","wrapperClassName","containerClassName","contentClassName","elemProps"],c={title:"SlideIn/SlideInWithTriggerPersistence",component:o,parameters:{layout:"centered"},args:{position:"left",duration:300,animation:"slide"},argTypes:{position:{control:"radio",options:["left","right"]},duration:{control:{type:"range",min:300,max:1e4,step:100}},animation:{control:"radio",options:["slide","fade","bounce"]},...i(n)}},e={args:{trigger:"timer",triggerProps:{ms:1500}},render:r=>s.jsx(t,{...r})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'timer',
    triggerProps: {
      ms: 1500
    }
  },
  render: args => <SlideInTriggerPersistenceView {...args} />
}`,...e.parameters?.docs?.source}}};const P=["Timer"];export{e as Timer,P as __namedExportsOrder,c as default};
