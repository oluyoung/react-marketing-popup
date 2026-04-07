import{j as a,a as i}from"./Center-nJr62ZQb.js";import{b as g,c as o}from"./PopupsTriggerViews-ClvqT8E6.js";import"./iframe-DxR-K2qj.js";import"./preload-helper-PPVm8Dsz.js";const c=["open","onOpenChange","onClose","children","elemProps","triggerProps","trigger","isOk"],u={title:"Banner/Banner With Trigger",component:g,parameters:{layout:"centered"},args:{position:"bottom",duration:300,animation:"slide"},argTypes:{position:{control:"radio",options:["top","bottom","left","right"]},duration:{control:{type:"range",min:300,max:1e4,step:100}},animation:{control:"radio",options:["slide","fade","bounce"]},...i(c)}},e={args:{trigger:"timer",triggerProps:{ms:3e3}},render:r=>a.jsx(o,{...r})},n={args:{trigger:"exit"},render:r=>a.jsx(o,{...r})},s={args:{trigger:"scroll",triggerProps:{percent:30}},render:r=>a.jsx(o,{...r})},t={args:{trigger:"inactivity",triggerProps:{ms:3e3}},render:r=>a.jsx(o,{...r})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: "timer",
    triggerProps: {
      ms: 3000
    }
  },
  render: args => <BannerTriggerView {...args} />
}`,...e.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: "exit"
  },
  render: args => <BannerTriggerView {...args} />
}`,...n.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: "scroll",
    triggerProps: {
      percent: 30
    }
  },
  render: args => <BannerTriggerView {...args} />
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    trigger: "inactivity",
    triggerProps: {
      ms: 3000
    }
  },
  render: args => <BannerTriggerView {...args} />
}`,...t.parameters?.docs?.source}}};const x=["Timer","ExitIntent","ScrollTrigger","Inactivity"];export{n as ExitIntent,t as Inactivity,s as ScrollTrigger,e as Timer,x as __namedExportsOrder,u as default};
