import{P as s,j as t,b as a,a as p}from"./Center-nJr62ZQb.js";import{C as i,a as m}from"./PopupCoreViews-BsKiB2v3.js";import"./iframe-DxR-K2qj.js";import"./preload-helper-PPVm8Dsz.js";import"./usePersistence-DPTWvyea.js";const d=["open","onOpenChange","onClose","children","elemProps","triggerProps","trigger","isOk"],l={title:"Popout",component:s,args:{duration:300,animation:"zoom",closeOnOverlay:!0},argTypes:{duration:{control:{type:"range",min:300,max:1e4,step:100}},animation:{control:"radio",options:["zoom","fade","bounce"]},...p(d)}},o={render:e=>t.jsx(i,{Component:s,args:e,id:`popout-${e.animation}`,renderContent:({setOk:n})=>t.jsx(a,{onOk:n})})},r={render:e=>t.jsx(m,{Component:s,args:e,id:`popout-${e.animation}`,persistenceKey:"popout-persisted",renderContent:({setOk:n})=>t.jsx(a,{onOk:n})})};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: args => <CoreView Component={PopoutCore} args={args} id={\`popout-\${args.animation}\`} renderContent={({
    setOk
  }) => <PopoutCenter onOk={setOk} />} />
}`,...o.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: args => <CorePersistenceView Component={PopoutCore} args={args} id={\`popout-\${args.animation}\`} persistenceKey="popout-persisted" renderContent={({
    setOk
  }) => <PopoutCenter onOk={setOk} />} />
}`,...r.parameters?.docs?.source}}};const O=["Popout","PopoutWithPersistence"];export{o as Popout,r as PopoutWithPersistence,O as __namedExportsOrder,l as default};
