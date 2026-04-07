import{j as a,a as i}from"./Center-nJr62ZQb.js";import{P as g,d as n}from"./PopupsTriggerViews-ClvqT8E6.js";import"./iframe-DxR-K2qj.js";import"./preload-helper-PPVm8Dsz.js";const p=["open","onOpenChange","onClose","children","elemProps","triggerProps","trigger","isOk"],l={title:"Popout/Popout With Trigger",component:g,parameters:{layout:"centered"},args:{duration:300,animation:"fade"},argTypes:{duration:{control:{type:"range",min:300,max:1e4,step:100}},animation:{control:"radio",options:["zoom","fade","bounce"]},...i(p)}},e={args:{trigger:"timer",triggerProps:{ms:3e3}},render:r=>a.jsx(n,{...r})},o={args:{trigger:"exit",triggerProps:{}},render:r=>a.jsx(n,{...r})},s={args:{trigger:"scroll",triggerProps:{percent:30}},render:r=>a.jsx(n,{...r})},t={args:{trigger:"inactivity",triggerProps:{ms:3e3}},render:r=>a.jsx(n,{...r})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'timer',
    triggerProps: {
      ms: 3000
    }
  },
  render: args => <PopoutTriggerView {...args} />
}`,...e.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'exit',
    triggerProps: {}
  },
  render: args => <PopoutTriggerView {...args} />
}`,...o.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'scroll',
    triggerProps: {
      percent: 30
    }
  },
  render: args => <PopoutTriggerView {...args} />
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: 'inactivity',
    triggerProps: {
      ms: 3000
    }
  },
  render: args => <PopoutTriggerView {...args} />
}`,...t.parameters?.docs?.source}}};const P=["Timer","ExitIntent","ScrollTrigger","Inactivity"];export{o as ExitIntent,t as Inactivity,s as ScrollTrigger,e as Timer,P as __namedExportsOrder,l as default};
