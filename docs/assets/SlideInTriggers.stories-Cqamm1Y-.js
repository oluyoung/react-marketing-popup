import{j as n,a}from"./Center-nJr62ZQb.js";import{f as g,g as o}from"./PopupsTriggerViews-ClvqT8E6.js";import"./iframe-DxR-K2qj.js";import"./preload-helper-PPVm8Dsz.js";const c=["open","onOpenChange","onClose","children","elemProps","triggerProps","trigger","isOk"],u={title:"SlideIn/SlideInWithTrigger",component:g,parameters:{layout:"centered"},args:{position:"left",duration:300,animation:"slide"},argTypes:{position:{control:"radio",options:["left","right"]},duration:{control:{type:"range",min:300,max:1e4,step:100}},animation:{control:"radio",options:["slide","fade","bounce"]},...a(c)}},e={args:{trigger:"timer",triggerProps:{ms:3e3}},render:r=>n.jsx(o,{...r})},s={args:{trigger:"exit",triggerProps:{}},render:r=>n.jsx(o,{...r})},t={args:{trigger:"scroll",triggerProps:{percent:30}},render:r=>n.jsx(o,{...r})},i={args:{trigger:"inactivity",triggerProps:{ms:3e3}},render:r=>n.jsx(o,{...r})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'timer',
    triggerProps: {
      ms: 3000
    }
  },
  render: args => <SlideInTriggerView {...args} />
}`,...e.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'exit',
    triggerProps: {}
  },
  render: args => <SlideInTriggerView {...args} />
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'scroll',
    triggerProps: {
      percent: 30
    }
  },
  render: args => <SlideInTriggerView {...args} />
}`,...t.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'inactivity',
    triggerProps: {
      ms: 3000
    }
  },
  render: args => <SlideInTriggerView {...args} />
}`,...i.parameters?.docs?.source}}};const S=["Timer","ExitIntent","Scroll","Inactivity"];export{s as ExitIntent,i as Inactivity,t as Scroll,e as Timer,S as __namedExportsOrder,u as default};
