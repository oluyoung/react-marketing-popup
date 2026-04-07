import{j as o,a as t}from"./Center-nJr62ZQb.js";import{P as s,b as i}from"./PopupsTriggerPersistenceViews-BL0M1m7y.js";import"./iframe-DxR-K2qj.js";import"./preload-helper-PPVm8Dsz.js";import"./PopupsTriggerViews-ClvqT8E6.js";import"./usePersistence-DPTWvyea.js";const a=["open","onOpenChange","onClose","children","elemProps","triggerProps","trigger","isOk"],P={title:"Popout/Popout With Trigger Persistence",component:s,parameters:{layout:"centered"},args:{duration:300,animation:"fade"},argTypes:{duration:{control:{type:"range",min:300,max:1e4,step:100}},animation:{control:"radio",options:["zoom","fade","bounce"]},...t(a)}},r={args:{trigger:"timer",triggerProps:{ms:1500}},render:e=>o.jsx(i,{...e})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'timer',
    triggerProps: {
      ms: 1500
    }
  },
  render: args => <PopoutTriggerPersistenceView {...args} />
}`,...r.parameters?.docs?.source}}};const u=["Timer"];export{r as Timer,u as __namedExportsOrder,P as default};
