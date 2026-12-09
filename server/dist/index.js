// src/index.ts
import { pathToFileURL } from "node:url";
import path4 from "node:path";

// src/app.ts
import express from "express";
import fs2 from "node:fs";
import { timingSafeEqual } from "node:crypto";
import path3 from "node:path";

// ../frontend/src/data/roles.ts
var ROLE_ORDER = [
  "wealth",
  "rest",
  "fate",
  "wisdom",
  "courage",
  "action",
  "ease",
  "luck",
  "peace"
];
var ROLES = {
  wealth: {
    code: "wealth",
    serial: "01",
    name: "\u8D22\u5BCC",
    beast: "\u62DB\u8D22\u517D",
    proto: "\u8C94\u8C85",
    accent: "#9A6D16",
    keywords: ["\u4EF7\u503C\u79EF\u7D2F", "\u9009\u62E9\u5E95\u6C14", "\u4E30\u76DB"],
    reading: ["\u4F60\u4E0D\u8FFD\u94B1\uFF0C\u4F46\u4F60\u7B97\u5F97\u6E05\u3002", "\u4F60\u5728\u610F\u7684\u4E0D\u662F\u6570\u5B57\u672C\u8EAB\uFF0C\u800C\u662F\u5B83\u5E26\u6765\u7684\u9009\u62E9\u3002", "2027 \u5E74\uFF0C\u628A\u8BA4\u771F\u6362\u6210\u5E94\u6709\u7684\u56DE\u62A5\u3002"],
    blessing: "\u613F\u4F60\u6240\u7231\u7686\u6709\u6240\u5F97\uFF0C\u6240\u957F\u7686\u6709\u6240\u503C\u3002",
    why: "\u4F60\u671F\u5F85\u7684\u4E0D\u53EA\u662F\u8D26\u6237\u91CC\u591A\u51E0\u4E2A\u6570\u5B57\uFF0C\u800C\u662F\u62E5\u6709\u66F4\u591A\u9009\u62E9\u751F\u6D3B\u7684\u5E95\u6C14\u30022027\u5E74\uFF0C\u613F\u4F60\u7684\u624D\u534E\u5F97\u5230\u5E94\u6709\u7684\u56DE\u62A5\uFF0C\u559C\u6B22\u7684\u4E8B\u4E5F\u80FD\u6210\u4E3A\u6536\u5165\u7684\u6765\u6E90\uFF0C\u6BCF\u4E00\u4EFD\u8BA4\u771F\u90FD\u6709\u6240\u503C\u3002",
    lore: "\u8EAB\u62AB\u91D1\u7389\u534E\u670D\uFF0C\u624B\u6367\u805A\u5B9D\u91D1\u5143\uFF0C\u8170\u95F4\u60AC\u6302\u53E4\u94B1\u3002\u62DB\u8D22\u517D\u8C61\u5F81\u8D22\u5BCC\u3001\u4E30\u76DB\u4E0E\u4EF7\u503C\u7684\u79EF\u7D2F\uFF0C\u5B88\u62A4\u6BCF\u4E00\u4EFD\u51ED\u672C\u4E8B\u8D5A\u6765\u7684\u597D\u8FD0\u3002"
  },
  rest: {
    code: "rest",
    serial: "02",
    name: "\u4F11\u61A9",
    beast: "\u5BFB\u68A6\u517D",
    proto: "\u98DF\u68A6\u8C98",
    accent: "#6F639F",
    keywords: ["\u6062\u590D\u80FD\u91CF", "\u7559\u65F6\u95F4\u7ED9\u81EA\u5DF1", "\u597D\u68A6"],
    reading: ["\u4F60\u4E0D\u662F\u61D2\uFF0C\u4F60\u662F\u61C2\u5F97\u5728\u4EC0\u4E48\u65F6\u5019\u505C\u4E0B\u3002", "\u628A\u89C9\u7761\u591F\u3001\u628A\u6C14\u5598\u5300\uFF0C\u4E8B\u60C5\u53CD\u800C\u505A\u5F97\u6210\u3002", "2027 \u5E74\uFF0C\u628A\u4E00\u90E8\u5206\u65F6\u95F4\u6BEB\u65E0\u4FDD\u7559\u5730\u7559\u7ED9\u81EA\u5DF1\u3002"],
    blessing: "\u613F\u4F60\u6709\u5954\u8D74\u8FDC\u65B9\u7684\u81EA\u7531\uFF0C\u4E5F\u6709\u865A\u5EA6\u65F6\u5149\u7684\u5E95\u6C14\u3002",
    why: "\u8FC7\u53BB\u7684\u4E00\u5E74\uFF0C\u4F60\u53EF\u80FD\u5DF2\u7ECF\u4E60\u60EF\u4E86\u628A\u65F6\u95F4\u5B89\u6392\u5F97\u6EE1\u6EE1\u5F53\u5F53\u30022027\u5E74\uFF0C\u613F\u4F60\u7761\u51E0\u4E2A\u81EA\u7136\u9192\u7684\u597D\u89C9\uFF0C\u91CD\u62FE\u90A3\u4E9B\u6401\u7F6E\u5DF2\u4E45\u7684\u7231\u597D\uFF0C\u628A\u4E00\u90E8\u5206\u65F6\u95F4\u6BEB\u65E0\u4FDD\u7559\u5730\u7559\u7ED9\u81EA\u5DF1\u3002",
    lore: "\u8EAB\u62AB\u6708\u8272\uFF0C\u6000\u62B1\u5F2F\u6708\uFF0C\u5728\u6D41\u4E91\u4E4B\u95F4\u5B89\u7136\u5165\u68A6\u3002\u5BFB\u68A6\u517D\u8C61\u5F81\u4F11\u61A9\u3001\u4FEE\u590D\u4E0E\u91CD\u65B0\u79EF\u84C4\u7684\u80FD\u91CF\uFF0C\u5B88\u62A4\u6BCF\u4E00\u4E2A\u4E0D\u5FC5\u5306\u5FD9\u7684\u65E5\u591C\u3002"
  },
  fate: {
    code: "fate",
    serial: "03",
    name: "\u7F18\u5206",
    beast: "\u6843\u7F18\u517D",
    proto: "\u4E5D\u5C3E\u72D0",
    accent: "#A94F68",
    keywords: ["\u771F\u8BDA\u76F8\u9047", "\u4E3B\u52A8\u56DE\u5E94", "\u73CD\u8D35\u8054\u7ED3"],
    reading: ["\u4F60\u5728\u610F\u7684\u662F\u8C01\u5728\u8EAB\u8FB9\uFF0C\u4E0D\u662F\u6709\u591A\u5C11\u4EBA\u3002", "\u4F60\u613F\u610F\u4E3A\u4E00\u4E2A\u4EBA\u817E\u51FA\u65F6\u95F4\uFF0C\u4E5F\u613F\u610F\u5148\u9012\u51FA\u90A3\u4E00\u6B65\u3002", "2027 \u5E74\uFF0C\u613F\u6BCF\u4E00\u6B21\u4E3B\u52A8\u90FD\u6709\u56DE\u5E94\u3002"],
    blessing: "\u613F\u4F60\u9047\u89C1\u6709\u8DA3\u7684\u7075\u9B42\uFF0C\u4E5F\u88AB\u4EBA\u8BA4\u771F\u5730\u559C\u6B22\u3002",
    why: "\u6BD4\u8D77\u8BA4\u8BC6\u66F4\u591A\u7684\u4EBA\uFF0C\u4F60\u66F4\u671F\u5F85\u9047\u89C1\u771F\u6B63\u804A\u5F97\u6765\u7684\u4EBA\u3002\u53EF\u4EE5\u5206\u4EAB\u65E0\u804A\u7684\u5C0F\u4E8B\uFF0C\u4E5F\u53EF\u4EE5\u7545\u8C08\u9065\u8FDC\u7684\u7406\u60F3\u30022027\u5E74\uFF0C\u613F\u6BCF\u4E00\u6B21\u4E3B\u52A8\u90FD\u6709\u56DE\u5E94\uFF0C\u6BCF\u4E00\u573A\u76F8\u9047\u90FD\u6709\u503C\u5F97\u8BB0\u4F4F\u7684\u6545\u4E8B\u3002",
    lore: "\u751F\u4E8E\u6843\u82B1\u4E4B\u95F4\uFF0C\u624B\u7CFB\u7EA2\u7EF3\uFF0C\u8E0F\u82B1\u800C\u6765\u3002\u6843\u7F18\u517D\u8C61\u5F81\u4EBA\u4E0E\u4EBA\u4E4B\u95F4\u5947\u5999\u7684\u8054\u7ED3\uFF0C\u5B88\u62A4\u53CB\u60C5\u3001\u7231\u60C5\uFF0C\u4EE5\u53CA\u90A3\u4E9B\u4E0D\u671F\u800C\u9047\u7684\u73CD\u8D35\u7F18\u5206\u3002"
  },
  wisdom: {
    code: "wisdom",
    serial: "04",
    name: "\u667A\u6167",
    beast: "\u73B2\u73D1\u517D",
    proto: "\u767D\u6CFD",
    accent: "#3F779C",
    keywords: ["\u4FDD\u6301\u597D\u5947", "\u72EC\u7ACB\u5224\u65AD", "\u6C42\u77E5"],
    reading: ["\u4F60\u4E60\u60EF\u5148\u628A\u4E8B\u60C5\u60F3\u660E\u767D\uFF0C\u518D\u52A8\u624B\u3002", "\u4F60\u4EAB\u53D7\u628A\u4E00\u4EF6\u4E8B\u771F\u6B63\u5F04\u660E\u767D\u7684\u8FC7\u7A0B\u3002", "2027 \u5E74\uFF0C\u5728\u7EB7\u7E41\u7684\u4FE1\u606F\u91CC\u5F62\u6210\u81EA\u5DF1\u7684\u5224\u65AD\u3002"],
    blessing: "\u613F\u4F60\u6240\u5B66\u7686\u6709\u6240\u7528\uFF0C\u6240\u60D1\u7EC8\u6709\u7B54\u6848\u3002",
    why: "\u4F60\u5BF9\u4E16\u754C\u59CB\u7EC8\u4FDD\u6709\u597D\u5947\uFF0C\u4E5F\u4EAB\u53D7\u628A\u4E00\u4EF6\u4E8B\u60C5\u771F\u6B63\u5F04\u660E\u767D\u7684\u8FC7\u7A0B\u30022027\u5E74\uFF0C\u613F\u4F60\u5B66\u4F1A\u65B0\u7684\u672C\u9886\uFF0C\u89E3\u5F00\u66FE\u7ECF\u56F0\u6270\u4F60\u7684\u96BE\u9898\uFF0C\u5728\u7EB7\u7E41\u7684\u4FE1\u606F\u4E0E\u9009\u62E9\u4E2D\uFF0C\u9010\u6E10\u5F62\u6210\u81EA\u5DF1\u7684\u5224\u65AD\u3002",
    lore: "\u5934\u751F\u78A7\u84DD\u7075\u89D2\uFF0C\u624B\u6267\u91D1\u699C\u5377\u8F74\uFF0C\u4E8E\u6D41\u4E91\u4E4B\u4E0A\u9759\u601D\u4E07\u7269\u3002\u73B2\u73D1\u517D\u8C61\u5F81\u667A\u6167\u3001\u6D1E\u5BDF\u4E0E\u6C42\u77E5\uFF0C\u5B88\u62A4\u6BCF\u4E00\u6B21\u5B66\u4E60\u3001\u63A2\u7D22\u4E0E\u7075\u5149\u4E4D\u73B0\u3002"
  },
  courage: {
    code: "courage",
    serial: "05",
    name: "\u52C7\u6C14",
    beast: "\u65E0\u754F\u517D",
    proto: "\u767D\u864E",
    accent: "#9D453E",
    keywords: ["\u76F4\u9762\u672A\u77E5", "\u4E3A\u81EA\u5DF1\u9009\u62E9", "\u80C6\u8BC6"],
    reading: ["\u4F60\u66F4\u6015\u6CA1\u8BD5\u8FC7\uFF0C\u4E0D\u592A\u6015\u6CA1\u6210\u3002", "\u6709\u4E9B\u51B3\u5B9A\u65E9\u5DF2\u5728\u5FC3\u91CC\uFF0C\u53EA\u7B49\u4E00\u4E2A\u65F6\u673A\u3002", "2027 \u5E74\uFF0C\u6015\u4E86\u4E5F\u53EF\u4EE5\u5411\u524D\u4E00\u6B65\u3002"],
    blessing: "\u613F\u4F60\u6562\u8D74\u672A\u77E5\uFF0C\u4E5F\u6562\u6210\u4E3A\u81EA\u5DF1\u3002",
    why: "\u4F60\u7684\u5FC3\u91CC\u6216\u8BB8\u65E9\u5DF2\u6709\u4E86\u67D0\u4E2A\u5927\u80C6\u7684\u51B3\u5B9A\uFF0C\u53EA\u662F\u8FD8\u5728\u7B49\u5F85\u4E00\u4E2A\u5408\u9002\u7684\u65F6\u673A\u30022027\u5E74\uFF0C\u613F\u4F60\u6562\u4E8E\u4E89\u53D6\u60F3\u8981\u7684\u673A\u4F1A\uFF0C\u6562\u4E8E\u79BB\u5F00\u4E0D\u518D\u9002\u5408\u81EA\u5DF1\u7684\u5730\u65B9\uFF0C\u4E5F\u6562\u4E8E\u627F\u62C5\u6BCF\u4E00\u6B21\u9009\u62E9\u5E26\u6765\u7684\u672A\u77E5\u3002",
    lore: "\u8EAB\u7740\u6731\u7EA2\u6218\u888D\uFF0C\u624B\u6267\u957F\u5251\uFF0C\u864E\u7EB9\u662D\u7136\u3002\u65E0\u754F\u517D\u8C61\u5F81\u80C6\u8BC6\u3001\u51B3\u65AD\u4E0E\u76F4\u9762\u672A\u77E5\u7684\u529B\u91CF\uFF0C\u5B88\u62A4\u6BCF\u4E00\u4E2A\u6562\u4E8E\u4E3A\u81EA\u5DF1\u505A\u51FA\u9009\u62E9\u7684\u4EBA\u3002"
  },
  action: {
    code: "action",
    serial: "06",
    name: "\u884C\u52A8\u529B",
    beast: "\u9010\u98CE\u517D",
    proto: "\u98DE\u5EC9",
    accent: "#3F7358",
    keywords: ["\u5F00\u59CB\u884C\u52A8", "\u7A81\u7834", "\u5411\u524D"],
    reading: ["\u4F60\u5E76\u4E0D\u7F3A\u5C11\u60F3\u6CD5\uFF0C\u8111\u6D77\u91CC\u5DF2\u9884\u6F14\u8FC7\u8BB8\u591A\u53EF\u80FD\u3002", "\u4F60\u8BA8\u538C\u4E8B\u60C5\u505C\u5728\u534A\u8DEF\uFF0C\u60F3\u5230\u5C31\u613F\u610F\u5148\u8BD5\u4E00\u6B65\u3002", "2027 \u5E74\uFF0C\u4E0D\u518D\u7B49\u5F85\u90A3\u4E2A\u5B8C\u7F8E\u7684\u5F00\u59CB\u3002"],
    blessing: "\u613F\u4F60\u6240\u60F3\u7686\u6709\u884C\u52A8\uFF0C\u6240\u884C\u7686\u6709\u56DE\u54CD\u3002",
    why: "\u4F60\u5E76\u4E0D\u7F3A\u5C11\u60F3\u6CD5\uFF0C\u8111\u6D77\u91CC\u751A\u81F3\u5DF2\u7ECF\u9884\u6F14\u8FC7\u65E0\u6570\u79CD\u53EF\u80FD\u30022027\u5E74\uFF0C\u613F\u4F60\u4E0D\u518D\u7B49\u5F85\u90A3\u4E2A\u5B8C\u7F8E\u7684\u5F00\u59CB\uFF0C\u800C\u662F\u5728\u884C\u52A8\u4E2D\u627E\u5230\u81EA\u5DF1\u7684\u7B54\u6848\u3002",
    lore: "\u4EE5\u98DE\u5EC9\u4E3A\u521B\u4F5C\u539F\u578B\uFF0C\u624B\u6301\u5FA1\u98CE\u6CD5\u8F6E\uFF0C\u8E0F\u98CE\u800C\u884C\uFF0C\u8C61\u5F81\u7A81\u7834\u3001\u884C\u52A8\u4E0E\u5411\u524D\u7684\u529B\u91CF\u3002"
  },
  ease: {
    code: "ease",
    serial: "07",
    name: "\u81EA\u5728",
    beast: "\u6D6E\u4E91\u517D",
    proto: "\u9CB2",
    accent: "#66758D",
    keywords: ["\u81EA\u5DF1\u7684\u8282\u594F", "\u4E0D\u53D7\u62D8\u675F", "\u65F7\u8FBE"],
    reading: ["\u4F60\u8981\u7684\u4E0D\u662F\u66F4\u591A\uFF0C\u662F\u66F4\u677E\u3002", "\u4F60\u53EF\u4EE5\u6709\u81EA\u5DF1\u7684\u8282\u594F\uFF0C\u4E5F\u53EF\u4EE5\u968F\u65F6\u6539\u53D8\u65B9\u5411\u3002", "2027 \u5E74\uFF0C\u5C11\u4E00\u4E9B\u5BF9\u6807\u51C6\u7B54\u6848\u7684\u6267\u7740\u3002"],
    blessing: "\u613F\u4F60\u81EA\u6709\u5929\u5730\uFF0C\u81EA\u6709\u53BB\u5904\u3002",
    why: "\u4EBA\u751F\u5E76\u6CA1\u6709\u4E00\u5F20\u5FC5\u987B\u6309\u65F6\u5B8C\u6210\u7684\u8FDB\u5EA6\u8868\u3002\u4F60\u53EF\u4EE5\u62E5\u6709\u81EA\u5DF1\u7684\u8282\u594F\uFF0C\u4E5F\u53EF\u4EE5\u968F\u65F6\u6539\u53D8\u65B9\u5411\u30022027\u5E74\uFF0C\u613F\u4F60\u5C11\u4E00\u4E9B\u5BF9\u6807\u51C6\u7B54\u6848\u7684\u6267\u7740\uFF0C\u591A\u4E00\u4E9B\u6309\u7167\u81EA\u5DF1\u5FC3\u610F\u751F\u6D3B\u7684\u65F6\u523B\u3002",
    lore: "\u8EAB\u62AB\u6D41\u5149\u7FBD\u8863\uFF0C\u5750\u5367\u4E91\u95F4\uFF0C\u4EE5\u4E00\u66F2\u6E05\u7B1B\u4F34\u5929\u5730\u800C\u6E38\u3002\u6D6E\u4E91\u517D\u8C61\u5F81\u81EA\u7531\u3001\u65F7\u8FBE\u4E0E\u4E0D\u53D7\u62D8\u675F\u7684\u5FC3\u5883\uFF0C\u5B88\u62A4\u6BCF\u4E00\u79CD\u81EA\u5F97\u5176\u4E50\u7684\u751F\u6D3B\u65B9\u5F0F\u3002"
  },
  luck: {
    code: "luck",
    serial: "08",
    name: "\u673A\u9047",
    beast: "\u9022\u5409\u517D",
    proto: "\u9752\u9E1F",
    accent: "#A85820",
    keywords: ["\u65B0\u7684\u53EF\u80FD", "\u5076\u7136\u5C1D\u8BD5", "\u60CA\u559C"],
    reading: ["\u4F60\u5BF9\u5C1A\u672A\u53D1\u751F\u7684\u4E8B\u60C5\u59CB\u7EC8\u7559\u6709\u671F\u5F85\u3002", "\u522B\u4EBA\u8DEF\u8FC7\u7684\u4E8B\uFF0C\u4F60\u4F1A\u505C\u4E0B\u6765\u591A\u770B\u4E00\u773C\u3002", "2027 \u5E74\uFF0C\u7ED9\u5076\u7136\u4E00\u6B21\u6210\u4E3A\u5F00\u7AEF\u7684\u673A\u4F1A\u3002"],
    blessing: "\u613F\u4F60\u5728\u5BFB\u5E38\u65E5\u5B50\u91CC\uFF0C\u649E\u89C1\u610F\u6599\u4E4B\u5916\u7684\u597D\u8FD0\u3002",
    why: "\u4F60\u5BF9\u5C1A\u672A\u53D1\u751F\u7684\u4E8B\u60C5\u5145\u6EE1\u671F\u5F85\uFF0C\u4E5F\u76F8\u4FE1\u4EBA\u751F\u968F\u65F6\u53EF\u80FD\u51FA\u73B0\u65B0\u7684\u8F6C\u6298\u30022027\u5E74\uFF0C\u613F\u4E00\u6B21\u5076\u7136\u7684\u5C1D\u8BD5\u3001\u4E00\u573A\u4E34\u65F6\u7684\u8D74\u7EA6\u3001\u4E00\u4E2A\u7A81\u5982\u5176\u6765\u7684\u5FF5\u5934\uFF0C\u90FD\u6709\u673A\u4F1A\u6210\u4E3A\u7CBE\u5F69\u6545\u4E8B\u7684\u5F00\u7AEF\u3002",
    lore: "\u8EAB\u62AB\u6696\u6A59\u534E\u670D\uFF0C\u624B\u6267\u5982\u610F\uFF0C\u8E0F\u7965\u4E91\u800C\u81F3\u3002\u9022\u5409\u517D\u8C61\u5F81\u673A\u7F18\u3001\u9645\u9047\u4E0E\u610F\u60F3\u4E0D\u5230\u7684\u60CA\u559C\uFF0C\u5B88\u62A4\u6BCF\u4E00\u4E2A\u5C1A\u672A\u63ED\u6653\u7684\u7F8E\u597D\u53EF\u80FD\u3002"
  },
  peace: {
    code: "peace",
    serial: "09",
    name: "\u5E73\u5B89",
    beast: "\u957F\u5B81\u517D",
    proto: "\u767D\u9E7F",
    accent: "#5B526D",
    keywords: ["\u5C81\u5C81\u5B89\u7A33", "\u957F\u4E45\u76F8\u4F34", "\u5B88\u62A4"],
    reading: ["\u4F60\u73CD\u60DC\u90A3\u4E9B\u770B\u4F3C\u5E73\u5E38\u5374\u5F25\u8DB3\u73CD\u8D35\u7684\u65E5\u5B50\u3002", "\u8EAB\u4F53\u5EB7\u5065\uFF0C\u5BB6\u4EBA\u5E73\u5B89\uFF0C\u670B\u53CB\u5E38\u89C1\uFF0C\u5F52\u5BB6\u6709\u706F\u3002", "2027 \u5E74\uFF0C\u613F\u73CD\u89C6\u7684\u4E00\u5207\u957F\u4E45\u76F8\u4F34\u3002"],
    blessing: "\u613F\u4F60\u5C81\u5C81\u5B89\u7A33\uFF0C\u6240\u5FF5\u4E4B\u4EBA\u7686\u5B89\u597D\u3002",
    why: "\u6BD4\u8D77\u8F70\u8F70\u70C8\u70C8\u7684\u6545\u4E8B\uFF0C\u4F60\u66F4\u73CD\u60DC\u90A3\u4E9B\u770B\u4F3C\u5E73\u5E38\u5374\u5F25\u8DB3\u73CD\u8D35\u7684\u65E5\u5B50\u3002\u8EAB\u4F53\u5EB7\u5065\uFF0C\u5BB6\u4EBA\u5E73\u5B89\uFF0C\u670B\u53CB\u5E38\u89C1\uFF0C\u5F52\u5BB6\u6709\u706F\u30022027\u5E74\uFF0C\u613F\u4F60\u6240\u73CD\u89C6\u7684\u4E00\u5207\u90FD\u80FD\u957F\u4E45\u76F8\u4F34\u3002",
    lore: "\u7384\u7532\u62A4\u8EAB\uFF0C\u7075\u86C7\u76F8\u4F34\uFF0C\u9759\u5750\u4E8E\u5929\u5730\u4E4B\u95F4\u3002\u957F\u5B81\u517D\u8C61\u5F81\u5B89\u5B9A\u3001\u957F\u4E45\u4E0E\u5B88\u62A4\uFF0C\u5BC4\u6258\u7740\u56DB\u5B63\u65E0\u6059\u3001\u5C81\u5C81\u957F\u5B81\u7684\u7F8E\u597D\u5FC3\u613F\u3002"
  }
};
function isRoleCode(value) {
  return ROLE_ORDER.includes(value);
}

// ../frontend/src/data/questions.ts
var options = (a, aw, b, bw, c, cw) => [
  { id: "a", text: a, weights: [{ code: aw[0], score: 2 }, { code: aw[1], score: 1 }] },
  { id: "b", text: b, weights: [{ code: bw[0], score: 2 }, { code: bw[1], score: 1 }] },
  { id: "c", text: c, weights: [{ code: cw[0], score: 2 }, { code: cw[1], score: 1 }] }
];
var QUESTIONS = [
  { id: 1, title: "\u5468\u4E94\u6BD4\u5E73\u5E38\u65E9\u4E0B\u73ED\u4E24\u5C0F\u65F6\uFF0C\u4F60\u6700\u60F3\u5E72\u4EC0\u4E48\uFF1F", options: options(
    "\u7EA6\u670B\u53CB\u5403\u987F\u597D\u7684\uFF0C\u987A\u4FBF\u4EA4\u6362\u4E00\u4E0B\u672C\u5468\u7684\u74DC\u3002",
    ["fate", "ease"],
    "\u56DE\u5BB6\u6D17\u6FA1\u3001\u70B9\u5916\u5356\uFF0C\u5F00\u542F\u52FF\u6270\u6A21\u5F0F\u3002",
    ["rest", "peace"],
    "\u6253\u5F00\u5730\u56FE\uFF0C\u627E\u4E2A\u6CA1\u53BB\u8FC7\u7684\u5730\u65B9\uFF0C\u73B0\u5728\u5C31\u51FA\u53D1\u3002",
    ["luck", "action"]
  ) },
  { id: 2, title: "\u6700\u8FD1\u54EA\u79CD\u53D8\u5316\u6700\u8BA9\u4F60\u6709\u6210\u5C31\u611F\uFF1F", options: options(
    "\u4E0D\u518D\u56E0\u4E3A\u73A9\u4E86\u4E00\u5929\u800C\u4EA7\u751F\u8D1F\u7F6A\u611F\u3002",
    ["ease", "rest"],
    "\u4EE5\u524D\u53EA\u6536\u85CF\u6559\u7A0B\uFF0C\u73B0\u5728\u771F\u7684\u5F00\u59CB\u505A\u4E86\u3002",
    ["action", "courage"],
    "\u9047\u5230\u7A81\u53D1\u72B6\u51B5\u4E5F\u4E0D\u614C\u4E86\uFF0C\u77E5\u9053\u8BE5\u600E\u4E48\u5904\u7406\u3002",
    ["peace", "wisdom"]
  ) },
  { id: 3, title: "\u5FD9\u5B8C\u4E00\u4EF6\u5927\u4E8B\uFF0C\u4F60\u901A\u5E38\u4F1A\uFF1F", options: options(
    "\u7B80\u5355\u590D\u76D8\u4E00\u4E0B\uFF0C\u8D81\u72B6\u6001\u597D\u7EE7\u7EED\u63A8\u8FDB\u4E0B\u4E00\u4EF6\u4E8B\u3002",
    ["action", "wisdom"],
    "\u5956\u52B1\u81EA\u5DF1\u4E00\u4E2A\u6CA1\u6709\u4EFB\u4F55\u5B89\u6392\u7684\u665A\u4E0A\u3002",
    ["rest", "ease"],
    "\u7B54\u5E94\u670B\u53CB\u521A\u521A\u53D1\u6765\u7684\u964C\u751F\u6D3B\u52A8\u9080\u8BF7\u3002",
    ["luck", "fate"]
  ) },
  { id: 4, title: "\u5982\u679C\u65B0\u5E74\u7A81\u7136\u6536\u52302000\u5143\u5956\u91D1\uFF0C\u4F60\u4F1A\uFF1F", options: options(
    "\u5B58\u8D77\u6765\uFF0C\u79BB\u7ECF\u6D4E\u81EA\u7531\u53C8\u8FD1\u4E86\u4E00\u70B9\u3002",
    ["wealth", "peace"],
    "\u7ACB\u523B\u4E70\u7968\uFF0C\u53BB\u4E00\u4E2A\u6CA1\u53BB\u8FC7\u7684\u57CE\u5E02\u3002",
    ["luck", "courage"],
    "\u5B66\u4E00\u9879\u81EA\u5DF1\u611F\u5174\u8DA3\u3001\u8BF4\u4E0D\u5B9A\u8FD8\u80FD\u53D8\u73B0\u7684\u65B0\u6280\u80FD\u3002",
    ["wisdom", "wealth"]
  ) },
  { id: 5, title: "\u4F60\u6700\u60F3\u6539\u6389 2026 \u5E74\u7684\u54EA\u4E2A\u4E60\u60EF\uFF1F", options: options(
    "\u60F3\u592A\u591A\uFF0C\u8FDF\u8FDF\u4E0D\u52A8",
    ["action", "courage"],
    "\u4EC0\u4E48\u90FD\u81EA\u5DF1\u625B",
    ["fate", "rest"],
    "\u6BCF\u4E2A\u6708\u90FD\u5728\u7814\u7A76\u600E\u4E48\u8D5A\u94B1\uFF0C\u6BCF\u4E2A\u6708\u90FD\u4E0D\u77E5\u9053\u94B1\u53BB\u54EA\u4E86\u3002",
    ["wealth", "wisdom"]
  ) },
  { id: 6, title: "\u9047\u5230\u65E0\u6CD5\u89E3\u51B3\u7684\u56F0\u96BE\uFF0C\u4F60\u7B2C\u4E00\u53CD\u5E94\u662F\uFF1F", options: options(
    "\u5148\u53BB\u5403\u996D\u7761\u89C9\uFF0C\u5929\u5927\u7684\u4E8B\u660E\u5929\u518D\u8BF4\u3002",
    ["rest", "peace"],
    "\u95EE\u95EEAI\uFF0C\u518D\u627E\u670B\u53CB\u804A\u804A\uFF0C\u770B\u770B\u6709\u6CA1\u6709\u81EA\u5DF1\u6CA1\u60F3\u5230\u7684\u89E3\u6CD5\u3002",
    ["wisdom", "fate"],
    "\u6000\u7591\u662F\u4E0D\u662F\u65B9\u5411\u9519\u4E86\uFF0C\u5E72\u8106\u6362\u4E2A\u73A9\u6CD5\u3002",
    ["courage", "luck"]
  ) },
  { id: 7, title: "\u4F60\u66F4\u613F\u610F\u522B\u4EBA\u600E\u4E48\u5F62\u5BB9\u4F60\uFF1F", options: options(
    "\u9760\u8C31\uFF0C\u4EA4\u7ED9\u4ED6\u653E\u5FC3",
    ["peace", "wisdom"],
    "\u6709\u610F\u601D\uFF0C\u8DDF\u4ED6\u5F85\u7740\u8F7B\u677E",
    ["ease", "fate"],
    "\u6709\u51B2\u52B2\uFF0C\u6562\u7B2C\u4E00\u4E2A\u4E0A",
    ["courage", "action"]
  ) },
  { id: 8, title: "\u5982\u679C\u63D0\u524D\u6536\u5230\u4E00\u5C01\u6765\u81EA2027\u5E74\u5E74\u5E95\u7684\u4FE1\uFF0C\u4F60\u6700\u60F3\u770B\u5230\u54EA\u53E5\u8BDD\uFF1F", options: options(
    "\u4ECA\u5E74\u8D5A\u5230\u4E86\u94B1\uFF0C\u4E5F\u6709\u4E86\u66F4\u591A\u9009\u62E9\u751F\u6D3B\u7684\u5E95\u6C14\u3002",
    ["wealth", "luck"],
    "\u4ECA\u5E74\u8BA4\u8BC6\u4E86\u51E0\u4E2A\u7279\u522B\u6295\u7F18\u7684\u4EBA\u3002",
    ["fate", "luck"],
    "\u90A3\u4EF6\u62C5\u5FE7\u4E86\u5F88\u4E45\u7684\u4E8B\uFF0C\u4ECA\u5E74\u771F\u7684\u505A\u6210\u4E86\uFF01",
    ["action", "courage"]
  ) },
  { id: 9, title: "\u5468\u672B\u7684\u8BA1\u5212\u88AB\u6253\u4E71\u4E86\uFF0C\u4F60\u4F1A\u600E\u4E48\u529E\uFF1F", options: options(
    "\u5E72\u8106\u91CD\u65B0\u5B89\u6392\uFF0C\u8BF4\u4E0D\u5B9A\u66F4\u597D",
    ["luck", "ease"],
    "\u6309\u539F\u8BA1\u5212\u8865\u56DE\u6765\uFF0C\u4E0D\u559C\u6B22\u4E71",
    ["peace", "wealth"],
    "\u5C31\u5730\u8EBA\u5E73\uFF0C\u6B63\u597D\u4F11\u606F",
    ["rest", "ease"]
  ) },
  { id: 10, title: "\u7A81\u7136\u5BF9\u4E00\u4E2A\u5B8C\u5168\u964C\u751F\u7684\u9886\u57DF\u4EA7\u751F\u5174\u8DA3\uFF0C\u4F60\u4F1A\uFF1F", options: options(
    "\u5148\u8BA9AI\u5E2E\u6211\u7B5B\u9009\u514D\u8D39\u8D44\u6E90\u548C\u503C\u5F97\u4E70\u7684\u8BFE\u7A0B\u3002",
    ["wisdom", "wealth"],
    "\u76F4\u63A5\u5BF9AI\u53E3\u55B7\u9700\u6C42\uFF0C\u4F5C\u51FA\u4E00\u4E2Ademo\u3002",
    ["courage", "action"],
    "\u53D1\u6761\u52A8\u6001\u627E\u4E2A\u540C\u597D\uFF0C\u770B\u770B\u80FD\u4E0D\u80FD\u4E00\u8D77\u73A9\u3002",
    ["fate", "luck"]
  ) },
  { id: 11, title: "\u4EE5\u4E0B\u54EA\u4E2A\u77AC\u95F4\u6700\u8BA9\u4F60\u89C9\u5F97\u4EBA\u751F\u5F88\u4E0D\u9519\uFF1F", options: options(
    "\u6253\u5F00\u94F6\u884CAPP\uFF0C\u53D1\u73B0\u5B58\u6B3E\u53C8\u6DA8\u4E86\u4E00\u70B9\u3002",
    ["wealth", "peace"],
    "\u548C\u5389\u5BB3\u7684\u4EBA\u804A\u5B8C\u5929\uFF0C\u7A81\u7136\u60F3\u901A\u4E86\u5F88\u591A\u4E8B\u60C5\u3002",
    ["wisdom", "fate"],
    "\u6CA1\u6709\u4EFB\u4F55\u5F85\u529E\u4E8B\u9879\uFF0C\u53EF\u4EE5\u5C3D\u60C5\u6295\u5165\u81EA\u5DF1\u7684\u7231\u597D\u3002",
    ["ease", "rest"]
  ) },
  { id: 12, title: "\u5982\u679C\u7ED9\u81EA\u5DF1\u76842027\u5E74\u5B9A\u4E00\u4E2A\u751F\u6D3B\u5B97\u65E8\uFF0C\u4F60\u4F1A\u9009\uFF1F", options: options(
    "\u60F3\u505A\u5C31\u505A\uFF0C\u5927\u4E0D\u4E86\u4ECE\u5934\u518D\u6765\u3002",
    ["courage", "action"],
    "\u65E5\u5B50\u662F\u81EA\u5DF1\u7684\uFF0C\u600E\u4E48\u559C\u6B22\u600E\u4E48\u8FC7\u3002",
    ["ease", "rest"],
    "\u5BB6\u4EBA\u5E38\u89C1\uFF0C\u8EAB\u4F53\u5065\u5EB7\uFF0C\u65E5\u5B50\u5B89\u7A33\u3002",
    ["peace", "wealth"]
  ) }
];
var QUIZ_VERSION = "2027.1";

// ../frontend/src/lib/scoring.ts
function emptyScores() {
  return ROLE_ORDER.reduce((acc, code) => ({ ...acc, [code]: 0 }), {});
}
function tally(answers) {
  const scores = emptyScores();
  answers.forEach((choice, index) => {
    const option = QUESTIONS[index]?.options[choice];
    option?.weights.forEach((weight) => {
      scores[weight.code] += weight.score;
    });
  });
  return scores;
}
function pickWinner(scores, answers) {
  const top = Math.max(...ROLE_ORDER.map((code) => scores[code]));
  const candidates = ROLE_ORDER.filter((code) => scores[code] === top);
  if (candidates.length === 1) return candidates[0];
  for (let index = QUESTIONS.length - 1; index >= 0; index -= 1) {
    const primary = QUESTIONS[index].options[answers[index]]?.weights.find((weight) => weight.score === 2)?.code;
    if (primary && candidates.includes(primary)) return primary;
  }
  return candidates[0];
}
function score(answers) {
  if (answers.length !== QUESTIONS.length || answers.some((answer, index) => !QUESTIONS[index]?.options[answer])) {
    throw new Error("\u7B54\u6848\u4E0D\u5B8C\u6574\u6216\u9009\u9879\u4E0D\u5408\u6CD5");
  }
  const scores = tally(answers);
  return { code: pickWinner(scores, answers), scores, answers, finishedAt: (/* @__PURE__ */ new Date()).toISOString() };
}

// src/tokens.ts
import crypto from "node:crypto";
var ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
function randomCode(length) {
  const bytes = crypto.randomBytes(Math.ceil(length * 1.3));
  let out = "";
  for (const value of bytes) {
    if (value < 248) out += ALPHABET[value % ALPHABET.length];
    if (out.length === length) return out;
  }
  return randomCode(length);
}
var newToken = () => randomCode(32);
var newShareCode = () => randomCode(8);
var newOrderNo = () => `GB${Date.now().toString(36).toUpperCase()}${randomCode(14)}`.toUpperCase();
var newAttemptId = () => `att_${randomCode(20)}`;
var isToken = (value) => typeof value === "string" && /^[a-z2-9]{32}$/.test(value);
var isOrderNo = (value) => typeof value === "string" && /^[A-Z0-9_]{8,64}$/.test(value);
var isShareCode = (value) => typeof value === "string" && /^[a-z2-9]{8}$/.test(value);
var isValidEmail = (value) => typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

// src/store.ts
var ApiError = class extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
};
function centsOf(amount) {
  return Math.round(Number(amount) * 100);
}
function normalizeAmount(input) {
  const text = typeof input === "number" ? input.toFixed(2) : typeof input === "string" ? input.trim() : "";
  if (!/^\d+(\.\d{1,2})?$/.test(text)) throw new ApiError(400, "\u9000\u6B3E\u91D1\u989D\u683C\u5F0F\u4E0D\u5408\u6CD5");
  if (centsOf(text) <= 0) throw new ApiError(400, "\u9000\u6B3E\u91D1\u989D\u5FC5\u987B\u5927\u4E8E 0");
  return Number(text).toFixed(2);
}
var GuardianStore = class {
  constructor(db, config, provider) {
    this.db = db;
    this.config = config;
    this.provider = provider;
  }
  log(orderNo, source, outcome, detail = "") {
    this.db.prepare("INSERT INTO payment_events(order_no, source, outcome, detail, created_at) VALUES(?,?,?,?,?)").run(orderNo, source, outcome, detail, (/* @__PURE__ */ new Date()).toISOString());
  }
  /** 测评计分在服务端完成，与前端共用同一份题目和计分代码。 */
  submitAttempt(answers) {
    const list = Array.isArray(answers) ? answers : [];
    const picked = [];
    for (let index = 0; index < QUESTIONS.length; index += 1) {
      const item = list.find((entry2) => entry2 && Number(entry2.seq) === index + 1);
      const optionId = item?.option_id;
      const optionIndex = QUESTIONS[index].options.findIndex((option) => option.id === optionId);
      if (optionIndex < 0) throw new ApiError(400, "\u7B54\u6848\u4E0D\u5B8C\u6574\u6216\u9009\u9879\u4E0D\u5408\u6CD5");
      picked.push(optionIndex);
    }
    const result = score(picked);
    const id = newAttemptId();
    this.db.prepare("INSERT INTO attempts(id, result_code, scores, answers, created_at) VALUES(?,?,?,?,?)").run(id, result.code, JSON.stringify(result.scores), JSON.stringify(picked), result.finishedAt);
    return { attempt_id: id, result_code: result.code, scores: result.scores };
  }
  orderRow(orderNo) {
    return this.db.prepare("SELECT * FROM orders WHERE out_trade_no = ?").get(orderNo);
  }
  cardRow(token) {
    return this.db.prepare("SELECT * FROM cards WHERE token = ?").get(token);
  }
  /** 同一测评结果同时只保留一笔待支付订单；过期订单关闭后才会创建新订单。 */
  async createOrder(attemptId) {
    if (typeof attemptId !== "string" || attemptId.length > 64) throw new ApiError(400, "\u6D4B\u8BC4\u7ED3\u679C\u4E0D\u5B58\u5728\uFF0C\u8BF7\u91CD\u65B0\u5B8C\u6210\u6D4B\u8BC4");
    const attempt = this.db.prepare("SELECT id, result_code FROM attempts WHERE id = ?").get(attemptId);
    if (!attempt) throw new ApiError(400, "\u6D4B\u8BC4\u7ED3\u679C\u4E0D\u5B58\u5728\uFF0C\u8BF7\u91CD\u65B0\u5B8C\u6210\u6D4B\u8BC4");
    const now = Date.now();
    const ttl = this.config.orderTtlMinutes * 6e4;
    const pending = this.db.prepare("SELECT * FROM orders WHERE attempt_id = ? AND status = 'pending'").get(attemptId);
    if (pending) {
      if (now - Date.parse(pending.created_at) < ttl) return await this.paymentResponse(pending);
      this.db.prepare("UPDATE orders SET status = 'closed' WHERE out_trade_no = ?").run(pending.out_trade_no);
      this.log(pending.out_trade_no, "system", "expired");
    }
    const paid = this.db.prepare("SELECT token FROM orders WHERE attempt_id = ? AND status = 'paid' ORDER BY paid_at DESC LIMIT 1").get(attemptId);
    if (paid) throw new ApiError(409, "\u8BE5\u6D4B\u8BC4\u7ED3\u679C\u5DF2\u89E3\u9501\uFF0C\u8BF7\u76F4\u63A5\u6253\u5F00\u6536\u85CF\u94FE\u63A5");
    const orderNo = newOrderNo();
    const buyerId = `gb_${attempt.id}`;
    this.db.prepare("INSERT INTO orders(out_trade_no, attempt_id, status, amount, provider, buyer_id, created_at) VALUES(?,?, 'pending', ?, ?, ?, ?)").run(orderNo, attempt.id, this.config.price, this.provider.name, buyerId, (/* @__PURE__ */ new Date()).toISOString());
    try {
      const payment = await this.provider.createPayment({ outTradeNo: orderNo, amount: this.config.price, subject: this.config.productName, buyerId });
      this.log(orderNo, "order", "created");
      return { out_trade_no: orderNo, pay_url: payment.payUrl };
    } catch (error) {
      this.db.prepare("DELETE FROM orders WHERE out_trade_no = ? AND status = ?").run(orderNo, "pending");
      this.log(orderNo, "order", "create_failed", error instanceof Error ? error.message : String(error));
      throw new ApiError(502, "\u6682\u65F6\u65E0\u6CD5\u53D1\u8D77\u652F\u4ED8\u5B9D\u652F\u4ED8\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    }
  }
  async paymentResponse(order) {
    if (this.provider.name === "pagepay") return { out_trade_no: order.out_trade_no, pay_url: `${this.config.publicUrl}/pay/redirect/${order.out_trade_no}` };
    if (this.provider.name === "mock") return { out_trade_no: order.out_trade_no, pay_url: `${this.config.publicUrl}/mock-pay/${order.out_trade_no}` };
    const payment = await this.provider.createPayment({ outTradeNo: order.out_trade_no, amount: order.amount, subject: this.config.productName, buyerId: order.buyer_id });
    return { out_trade_no: order.out_trade_no, pay_url: payment.payUrl };
  }
  /**
   * 确认到账的唯一入口。条件更新保证一笔订单只会发放一次权益，重复通知、轮询与回跳同时到达也不会重复发卡。
   */
  markPaid(orderNo, source, tradeNo = "") {
    const order = this.orderRow(orderNo);
    if (!order) return void 0;
    if (order.token) return this.cardRow(order.token);
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const changed = this.db.prepare("UPDATE orders SET status = 'paid', paid_at = ? WHERE out_trade_no = ? AND status = 'pending'").run((/* @__PURE__ */ new Date()).toISOString(), orderNo).changes;
      if (changed !== 1) {
        this.db.exec("COMMIT");
        return this.cardByOrder(orderNo);
      }
      const code = this.db.prepare("SELECT result_code FROM attempts WHERE id = ?").get(order.attempt_id);
      if (!code || !isRoleCode(code.result_code)) throw new Error(`\u8BA2\u5355 ${orderNo} \u5173\u8054\u7684\u6D4B\u8BC4\u7ED3\u679C\u4E0D\u5408\u6CD5`);
      const token = newToken();
      let serialNo = "";
      let shareCode = "";
      for (; ; ) {
        serialNo = `GB2027-${code.result_code.toUpperCase()}-${this.nextSerial(code.result_code)}`;
        shareCode = newShareCode();
        try {
          this.db.prepare("INSERT INTO cards(token, order_no, code, serial_no, share_code, created_at) VALUES(?,?,?,?,?,?)").run(token, orderNo, code.result_code, serialNo, shareCode, (/* @__PURE__ */ new Date()).toISOString());
          break;
        } catch (error) {
          if (String(error.message).includes("share_code")) continue;
          throw error;
        }
      }
      this.db.prepare("UPDATE orders SET token = ? WHERE out_trade_no = ?").run(token, orderNo);
      this.db.prepare("INSERT INTO payment_events(order_no, source, outcome, detail, created_at) VALUES(?,?,?,?,?)").run(orderNo, source, "paid", tradeNo, (/* @__PURE__ */ new Date()).toISOString());
      this.db.exec("COMMIT");
      return this.cardRow(token);
    } catch (error) {
      this.db.exec("ROLLBACK");
      this.log(orderNo, source, "grant_failed", error instanceof Error ? error.message : String(error));
      throw error;
    }
  }
  nextSerial(code) {
    const row = this.db.prepare("SELECT COUNT(*) AS n FROM cards WHERE code = ?").get(code);
    return String(row.n + 1).padStart(5, "0");
  }
  cardByOrder(orderNo) {
    const row = this.db.prepare("SELECT token FROM cards WHERE order_no = ?").get(orderNo);
    return row ? this.cardRow(row.token) : void 0;
  }
  close(orderNo) {
    this.db.prepare("UPDATE orders SET status = 'closed' WHERE out_trade_no = ? AND status = 'pending'").run(orderNo);
    this.db.prepare("UPDATE cards SET email_status = 'failed', email_error = '\u8BA2\u5355\u5DF2\u5173\u95ED' WHERE order_no = ? AND email_status = 'pending'").run(orderNo);
  }
  /** 查询订单；待支付订单会向支付宝核对一次，防止通知丢失导致已付款未到账。 */
  async getOrder(orderNo, source = "query") {
    const order = this.orderRow(orderNo);
    if (!order) throw new ApiError(404, "\u8BA2\u5355\u4E0D\u5B58\u5728");
    if (order.status === "pending") {
      if (Date.parse(order.created_at) + this.config.orderTtlMinutes * 6e4 < Date.now()) {
        await this.reconcile(order, source);
        if (this.orderRow(orderNo).status === "pending") this.close(orderNo);
      } else {
        await this.reconcile(order, source);
      }
    }
    const fresh = this.orderRow(orderNo);
    return { out_trade_no: fresh.out_trade_no, status: fresh.status, token: fresh.token ?? void 0 };
  }
  async reconcile(order, source) {
    try {
      const snapshot = await this.provider.query({ outTradeNo: order.out_trade_no, buyerId: order.buyer_id });
      if (snapshot.status === "paid") this.markPaid(order.out_trade_no, source, snapshot.tradeNo);
      else if (snapshot.status === "closed") this.close(order.out_trade_no);
    } catch (error) {
      this.log(order.out_trade_no, source, "query_failed", error instanceof Error ? error.message : String(error));
    }
  }
  /** 支付宝异步通知：验签与字段核对通过后才确认到账。 */
  async handleNotify(body, verify) {
    const verdict = verify(body ?? {});
    if (!verdict.ok || !verdict.outTradeNo || !this.orderRow(verdict.outTradeNo)) {
      if (verdict.outTradeNo) this.log(verdict.outTradeNo, "notify", "rejected", verdict.reason ?? "");
      return "failure";
    }
    this.markPaid(verdict.outTradeNo, "notify");
    return "success";
  }
  /**
   * 退款：同一 out_request_no 幂等重试；累计退款不得超过实付金额；结果最终以支付宝退款查询为准。
   * 只有 refetch 到 REFUND_SUCCESS 才把订单标记为已退款，受理成功不等于资金已退。
   */
  async refund(orderNo, amountInput, outRequestNo) {
    const order = this.orderRow(orderNo);
    if (!order) throw new ApiError(404, "\u8BA2\u5355\u4E0D\u5B58\u5728");
    if (order.status !== "paid" && order.status !== "refunded") throw new ApiError(409, "\u53EA\u6709\u5DF2\u652F\u4ED8\u7684\u8BA2\u5355\u53EF\u4EE5\u9000\u6B3E");
    const amount = normalizeAmount(amountInput);
    const reqNo = typeof outRequestNo === "string" && /^[A-Za-z0-9_]{1,64}$/.test(outRequestNo) ? outRequestNo : `r_${orderNo}`;
    const existing = this.db.prepare("SELECT amount, status FROM refunds WHERE out_request_no = ?").get(reqNo);
    if (existing) {
      const snapshot2 = await this.provider.refundQuery({ outTradeNo: orderNo, outRequestNo: reqNo });
      if (snapshot2.status === "refunded") this.markRefunded(orderNo, reqNo, existing.amount);
      this.log(orderNo, "refund_retry", snapshot2.status, reqNo);
      return { out_request_no: reqNo, status: snapshot2.status === "refunded" ? "refunded" : existing.status, amount: existing.amount };
    }
    const refunded = this.db.prepare("SELECT COALESCE(SUM(CAST(amount AS REAL)), 0) AS total FROM refunds WHERE order_no = ? AND status = 'refunded'").get(orderNo);
    if (centsOf(refunded.total.toFixed(2)) + centsOf(amount) > centsOf(order.amount)) {
      throw new ApiError(409, "\u7D2F\u8BA1\u9000\u6B3E\u91D1\u989D\u8D85\u8FC7\u8BA2\u5355\u5B9E\u4ED8\u91D1\u989D");
    }
    const snapshot = await this.provider.refund({ outTradeNo: orderNo, outRequestNo: reqNo, amount, reason: "\u7528\u6237\u7533\u8BF7\u9000\u6B3E" });
    let status = snapshot.status;
    if (status !== "refunded") {
      const confirmed = await this.provider.refundQuery({ outTradeNo: orderNo, outRequestNo: reqNo }).catch(() => ({ status }));
      status = confirmed.status;
    }
    this.db.prepare("INSERT INTO refunds (out_request_no, order_no, amount, status, created_at) VALUES (?, ?, ?, ?, ?)").run(reqNo, orderNo, amount, status, (/* @__PURE__ */ new Date()).toISOString());
    if (status === "refunded") this.markRefunded(orderNo, reqNo, amount);
    this.log(orderNo, "refund", status, reqNo);
    return { out_request_no: reqNo, status, amount };
  }
  markRefunded(orderNo, reqNo, amount) {
    this.db.exec("BEGIN");
    try {
      this.db.prepare("UPDATE refunds SET status = 'refunded' WHERE out_request_no = ?").run(reqNo);
      this.db.prepare("UPDATE orders SET status = 'refunded' WHERE out_trade_no = ?").run(orderNo);
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
    this.log(orderNo, "refund", "refunded", amount);
  }
  /** 关闭未支付订单：先向支付宝确认是否其实已付款，再关单，避免把已付款订单关掉。 */
  async closeOrder(orderNo) {
    const order = this.orderRow(orderNo);
    if (!order) throw new ApiError(404, "\u8BA2\u5355\u4E0D\u5B58\u5728");
    if (order.status !== "pending") return { out_trade_no: orderNo, status: order.status };
    await this.reconcile(order, "close");
    if (this.orderRow(orderNo).status === "pending") {
      await this.provider.close({ outTradeNo: orderNo });
      this.close(orderNo);
    }
    return { out_trade_no: orderNo, status: this.orderRow(orderNo).status };
  }
  setEmailState(token, email, status, attempts, error = null) {
    this.db.prepare("UPDATE cards SET email = ?, email_status = ?, email_attempts = COALESCE(?, email_attempts), email_error = ? WHERE token = ?").run(email, status, attempts ?? null, error, token);
  }
  roleSummary() {
    return ROLE_ORDER.map((code) => ({ code, name: ROLES[code].name }));
  }
};

// src/mailer.ts
import nodemailer from "nodemailer";
var MAX_ATTEMPTS = 3;
var Mailer = class {
  constructor(config, store) {
    this.config = config;
    this.store = store;
    if (config.emailMode === "smtp") this.transport = nodemailer.createTransport(config.smtpUrl);
  }
  transport = null;
  failed = [];
  /** 用户提交邮箱，或为已受理的同一地址重复提交（幂等）。 */
  async sendCardEmail(token, email) {
    const card = this.store.cardRow(token);
    if (!card) throw new ApiError(404, "\u6536\u85CF\u5361\u4E0D\u5B58\u5728");
    const target = email.trim().toLowerCase();
    if (card.email_status === "accepted" && card.email === target) return { status: "accepted", email: target };
    this.store.setEmailState(token, target, "pending", card.email_attempts + 1);
    const outcome = await this.deliver(card.token, target);
    if (!outcome.ok) {
      this.store.setEmailState(token, target, "failed", void 0, outcome.reason);
      this.failed.push({ token, email: target });
      throw new ApiError(502, "\u90AE\u4EF6\u6682\u672A\u5BC4\u51FA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    }
    this.store.setEmailState(token, target, "accepted");
    return { status: "accepted", email: target };
  }
  async deliver(token, email) {
    const card = this.store.cardRow(token);
    if (!card) return { ok: false, reason: "\u6536\u85CF\u5361\u4E0D\u5B58\u5728" };
    const role = ROLES[card.code];
    const link = `${this.config.publicUrl}/c/${token}`;
    const subject = `\u4F60\u7684 2027 \u5B88\u62A4\u795E\u517D\u300C${role.beast}\u300D\u5DF2\u5BC4\u5230`;
    const text = [
      `\u8FD9\u662F\u5C5E\u4E8E\u4F60\u7684 2027 \u5E74\u5EA6\u5B88\u62A4\u795E\u517D\uFF1A${role.beast} \xB7 ${role.name}\uFF08\u7F16\u53F7 ${card.serial_no}\uFF09\u3002`,
      "",
      "\u4E13\u5C5E\u6536\u85CF\u9875\u9762\uFF1A",
      link,
      "",
      "\u8BF7\u59A5\u5584\u4FDD\u5B58\u8FD9\u5C01\u90AE\u4EF6\uFF0C\u94FE\u63A5\u968F\u65F6\u53EF\u4EE5\u91CD\u65B0\u6253\u5F00\u3002",
      "",
      `\u2014\u2014 ${this.config.productName}`
    ].join("\n");
    const html = `<div style="font-family:-apple-system,'PingFang SC','Noto Sans SC',sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#272923;background:#f3f0e9;border-radius:24px">
      <p style="margin:0;font-size:14px;color:#6b6f66">2027 \u5E74\u5EA6\u5B88\u62A4\u795E\u517D</p>
      <h1 style="margin:8px 0 4px;font-size:26px">${role.beast} \xB7 ${role.name}</h1>
      <p style="margin:0;font-size:13px;color:#6b6f66">\u7F16\u53F7 ${card.serial_no}</p>
      <p style="margin:24px 0;font-size:15px;line-height:1.8">\u4F60\u7684\u4E13\u5C5E\u6536\u85CF\u9875\u9762\u5DF2\u751F\u6210\uFF0C\u70B9\u51FB\u4E0B\u65B9\u6309\u94AE\u968F\u65F6\u56DE\u6765\u770B\u770B\u5B83\u3002</p>
      <a href="${link}" style="display:inline-block;padding:14px 28px;border-radius:999px;background:#465147;color:#fff;text-decoration:none;font-size:15px">\u67E5\u770B\u6211\u7684\u5B88\u62A4\u795E\u517D</a>
      <p style="margin:24px 0 0;font-size:12px;color:#6b6f66;word-break:break-all">\u82E5\u6309\u94AE\u65E0\u6CD5\u70B9\u51FB\uFF0C\u8BF7\u590D\u5236\u6B64\u94FE\u63A5\u5230\u6D4F\u89C8\u5668\u6253\u5F00\uFF1A<br>${link}</p>
    </div>`;
    if (!this.transport) {
      console.log(`[email:log] to=${email} subject=${subject} link=${link}`);
      return { ok: true };
    }
    try {
      await this.transport.sendMail({ from: this.config.emailFrom, to: email, subject, text, html });
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: error instanceof Error ? error.message.slice(0, 300) : String(error) };
    }
  }
  /** 失败重试：每分钟一次，最多 3 次，超过后保留失败状态等待用户手动重试。 */
  startRetryLoop() {
    const timer = setInterval(() => {
      void this.retryFailed();
    }, 6e4);
    return () => clearInterval(timer);
  }
  async retryFailed() {
    const queue = this.failed.splice(0);
    for (const item of queue) {
      const card = this.store.cardRow(item.token);
      if (!card || card.email_status !== "failed" || card.email_attempts >= MAX_ATTEMPTS) continue;
      const outcome = await this.deliver(item.token, item.email);
      if (outcome.ok) this.store.setEmailState(item.token, item.email, "accepted");
      else {
        this.store.setEmailState(item.token, item.email, "failed", void 0, outcome.reason);
        this.failed.push(item);
      }
    }
  }
};

// src/config.ts
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
function required(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`\u7F3A\u5C11\u73AF\u5883\u53D8\u91CF ${name}`);
  return value;
}
function cleanUrl(value) {
  return value.replace(/\/+$/, "");
}
function findSandboxFile(env) {
  const explicit = env.ALIPAY_SANDBOX_FILE?.trim();
  if (explicit) return existsSync(explicit) ? explicit : null;
  const roots = [path.resolve(import.meta.dirname, ".."), path.resolve(import.meta.dirname, "../..")];
  for (const root of roots) {
    const candidate = path.join(root, ".alipay-sandbox.json");
    if (existsSync(candidate)) return candidate;
  }
  return null;
}
function loadSandboxCredentials(file) {
  const raw = JSON.parse(readFileSync(file, "utf8"));
  const app = raw.appIds?.[0];
  if (!app?.appId || !app.appPrivatePkcsKey || !app.alipayPublicKey) {
    throw new Error(`\u6C99\u7BB1\u914D\u7F6E\u7F3A\u5C11\u5FC5\u9700\u5B57\u6BB5\uFF1A${file}`);
  }
  return { appId: app.appId, privateKey: app.appPrivatePkcsKey, alipayPublicKey: app.alipayPublicKey, sellerId: app.pid ?? "" };
}
function defaultFrontendDist() {
  const roots = [process.cwd(), path.resolve(import.meta.dirname, "../..")];
  for (const root of roots) {
    for (const dir of ["frontend/dist/output", "frontend/dist"]) {
      const candidate = path.join(root, dir);
      if (existsSync(path.join(candidate, "index.html"))) return candidate;
    }
  }
  return path.join(roots[0], "frontend/dist");
}
function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV ?? "development";
  const environment = nodeEnv === "production" ? "production" : nodeEnv === "test" ? "test" : "development";
  const dataDir = env.DATA_DIR ?? "./data";
  const payment = env.PAYMENT_PROVIDER ?? "mock";
  if (!["pagepay", "nowpay", "mock"].includes(payment)) throw new Error(`PAYMENT_PROVIDER \u4E0D\u5408\u6CD5\uFF1A${payment}`);
  const sandbox = payment !== "mock" && env.ALIPAY_SANDBOX === "true";
  if (payment === "mock" && environment === "production" && env.ALLOW_MOCK_PAYMENT !== "true") {
    throw new Error("\u751F\u4EA7\u73AF\u5883\u4E0D\u5141\u8BB8\u6A21\u62DF\u652F\u4ED8\uFF1B\u5982\u9700\u90E8\u7F72\u6D4B\u8BD5\u7AD9\uFF0C\u8BF7\u663E\u5F0F\u8BBE\u7F6E ALLOW_MOCK_PAYMENT=true \u5E76\u4FDD\u7559\u6D4B\u8BD5\u73AF\u5883\u6807\u8BC6");
  }
  if (payment === "mock" && environment !== "development" && env.ALLOW_MOCK_PAYMENT !== "true") {
    throw new Error("\u975E\u672C\u5730\u73AF\u5883\u4F7F\u7528\u6A21\u62DF\u652F\u4ED8\u9700\u663E\u5F0F\u8BBE\u7F6E ALLOW_MOCK_PAYMENT=true");
  }
  const sandboxFile = sandbox ? findSandboxFile(env) : null;
  if (sandbox && !sandboxFile) throw new Error("\u5DF2\u5F00\u542F\u6C99\u7BB1\u6A21\u5F0F\uFF0C\u4F46\u627E\u4E0D\u5230 .alipay-sandbox.json\uFF08\u53EF\u7528 ALIPAY_SANDBOX_FILE \u6307\u5B9A\uFF09");
  const alipay = payment === "mock" ? { appId: "", privateKey: "", alipayPublicKey: "", gateway: "", sellerId: "", keyType: "PKCS8" } : sandbox && sandboxFile ? { ...loadSandboxCredentials(sandboxFile), gateway: "https://openapi-sandbox.dl.alipaydev.com/gateway.do", keyType: "PKCS1" } : {
    appId: required("ALIPAY_APP_ID"),
    privateKey: required("ALIPAY_PRIVATE_KEY"),
    alipayPublicKey: required("ALIPAY_PUBLIC_KEY"),
    gateway: env.ALIPAY_GATEWAY?.trim() || "https://openapi.alipay.com/gateway.do",
    sellerId: env.ALIPAY_SELLER_ID?.trim() ?? "",
    // 非 Java 语言使用 PKCS#1 私钥；如密钥工具导出的确实是 PKCS#8，用 ALIPAY_KEY_TYPE=PKCS8 覆盖。
    keyType: env.ALIPAY_KEY_TYPE?.trim() === "PKCS8" ? "PKCS8" : "PKCS1"
  };
  const smtpUrl = env.SMTP_URL?.trim() ?? "";
  const emailMode = smtpUrl ? "smtp" : "log";
  if (environment === "production" && emailMode === "log") {
    throw new Error("\u751F\u4EA7\u73AF\u5883\u5FC5\u987B\u914D\u7F6E SMTP_URL\uFF0C\u5426\u5219\u90AE\u4EF6\u4E0D\u4F1A\u771F\u5B9E\u53D1\u51FA");
  }
  return {
    env: environment,
    port: Number(env.PORT ?? 8787),
    publicUrl: cleanUrl(env.PUBLIC_URL ?? `http://localhost:${env.PORT ?? 8787}`),
    dataDir,
    dbPath: env.DB_PATH ?? `${dataDir}/guardian.sqlite`,
    price: env.PRICE ?? "6.88",
    productName: env.PRODUCT_NAME ?? "\u5B88\u62A4\u795E\u517D 2027 \xB7 \u4E13\u5C5E\u6570\u5B57\u6536\u85CF\u5361",
    orderTtlMinutes: Number(env.ORDER_TTL_MINUTES ?? 30),
    payment,
    paymentMode: payment === "mock" ? "mock" : sandbox ? "sandbox" : "production",
    emailMode,
    alipay,
    nowpay: { productId: payment === "nowpay" ? required("NOWPAY_PRODUCT_ID") : env.NOWPAY_PRODUCT_ID ?? "", skuId: env.NOWPAY_SKU_ID?.trim() ?? "" },
    adminToken: env.ADMIN_TOKEN?.trim() ?? "",
    smtpUrl,
    emailFrom: env.EMAIL_FROM?.trim() || "\u5B88\u62A4\u795E\u517D 2027 <no-reply@localhost>",
    frontendDist: env.FRONTEND_DIST ?? defaultFrontendDist()
  };
}
function publicStatus(config) {
  return {
    product: config.productName,
    price: config.price,
    payment_provider: config.payment,
    payment_mode: config.paymentMode,
    email_mode: config.emailMode,
    is_real_money: config.paymentMode === "production"
  };
}

// src/db.ts
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path2 from "node:path";
var SCHEMA = `
CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY, result_code TEXT NOT NULL, scores TEXT NOT NULL, answers TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  out_trade_no TEXT PRIMARY KEY, attempt_id TEXT NOT NULL, status TEXT NOT NULL,
  amount TEXT NOT NULL, provider TEXT NOT NULL, buyer_id TEXT NOT NULL, token TEXT,
  created_at TEXT NOT NULL, paid_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS orders_pending_attempt ON orders(attempt_id) WHERE status = 'pending';
CREATE TABLE IF NOT EXISTS cards (
  token TEXT PRIMARY KEY, order_no TEXT NOT NULL UNIQUE, code TEXT NOT NULL, serial_no TEXT NOT NULL,
  share_code TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL,
  email TEXT, email_status TEXT NOT NULL DEFAULT 'pending', email_attempts INTEGER NOT NULL DEFAULT 0, email_error TEXT
);
CREATE TABLE IF NOT EXISTS payment_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, order_no TEXT NOT NULL, source TEXT NOT NULL,
  outcome TEXT NOT NULL, detail TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS refunds (
  out_request_no TEXT PRIMARY KEY, order_no TEXT NOT NULL, amount TEXT NOT NULL,
  status TEXT NOT NULL, created_at TEXT NOT NULL
);
`;
function openDb(dbPath) {
  fs.mkdirSync(path2.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  return db;
}

// src/gzip.ts
import zlib from "node:zlib";
var COMPRESSIBLE = /^(?:text\/|application\/(?:javascript|json|xml|xhtml\+xml|manifest\+json)|image\/svg\+xml)/i;
var MIN_BYTES = 1024;
var cache = /* @__PURE__ */ new Map();
var CACHE_LIMIT = 60;
function cacheKey(req, length) {
  return `${req.originalUrl}|${length}`;
}
function gzipResponses() {
  return (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      next();
      return;
    }
    if (!/\bgzip\b/i.test(String(req.headers["accept-encoding"] ?? ""))) {
      next();
      return;
    }
    const chunks = [];
    let ended = false;
    const origEnd = res.end.bind(res);
    res.write = ((chunk, encoding) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof encoding === "string" ? encoding : "utf8"));
      return true;
    });
    res.end = ((chunk, encoding, callback) => {
      if (ended) return res;
      ended = true;
      if (chunk && typeof chunk !== "function") {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, typeof encoding === "string" ? encoding : "utf8"));
      }
      const finish = typeof chunk === "function" ? chunk : typeof encoding === "function" ? encoding : typeof callback === "function" ? callback : void 0;
      const payload = Buffer.concat(chunks);
      const type = String(res.getHeader("Content-Type") ?? "");
      const compressible = res.statusCode === 200 && payload.length >= MIN_BYTES && COMPRESSIBLE.test(type);
      if (!compressible) {
        res.setHeader("Content-Length", String(payload.length));
        origEnd(payload, finish);
        return res;
      }
      const key = cacheKey(req, payload.length);
      let entry2 = cache.get(key);
      if (!entry2) {
        entry2 = { gzip: zlib.gzipSync(payload, { level: 6 }), sourceLength: payload.length };
        if (cache.size >= CACHE_LIMIT) cache.clear();
        cache.set(key, entry2);
      }
      res.setHeader("Content-Encoding", "gzip");
      res.setHeader("Vary", "Accept-Encoding");
      res.setHeader("Content-Length", String(entry2.gzip.length));
      origEnd(entry2.gzip, finish);
      return res;
    });
    next();
  };
}

// src/payment/mock.ts
function createMockProvider(publicUrl) {
  const paid = /* @__PURE__ */ new Set();
  return {
    name: "mock",
    async createPayment({ outTradeNo }) {
      return { payUrl: `${publicUrl}/mock-pay/${outTradeNo}` };
    },
    async query({ outTradeNo }) {
      return paid.has(outTradeNo) ? { status: "paid" } : { status: "pending" };
    },
    confirm(outTradeNo) {
      paid.add(outTradeNo);
    },
    cancel(outTradeNo) {
      paid.delete(outTradeNo);
    },
    // 测试模式下的退款/关闭只做本地状态演示，绝不代表真实资金动作。
    async refund({ outTradeNo, outRequestNo, amount }) {
      if (!paid.has(outTradeNo)) return { status: "failed", refundNo: outRequestNo, amount };
      paid.delete(outTradeNo);
      return { status: "refunded", refundNo: outRequestNo, amount };
    },
    async refundQuery({ outRequestNo }) {
      return { status: "refunded", refundNo: outRequestNo };
    },
    async close({ outTradeNo }) {
      paid.delete(outTradeNo);
      return { closed: true };
    }
  };
}

// src/payment/types.ts
import { AlipaySdk } from "alipay-sdk";
function createAlipayClient(config) {
  return new AlipaySdk({
    appId: config.alipay.appId,
    privateKey: config.alipay.privateKey,
    alipayPublicKey: config.alipay.alipayPublicKey,
    gateway: config.alipay.gateway,
    signType: "RSA2",
    keyType: config.alipay.keyType
  });
}
function responseBody(result) {
  const key = Object.keys(result).find((name) => name.endsWith("_response"));
  const body = key ? result[key] : result;
  if (!body || typeof body !== "object") throw new Error("\u652F\u4ED8\u5B9D\u54CD\u5E94\u683C\u5F0F\u5F02\u5E38");
  const data = body;
  if (String(data.code) !== "10000") throw new Error(`\u652F\u4ED8\u5B9D\u63A5\u53E3\u8FD4\u56DE\u5931\u8D25\uFF1A${String(data.sub_code ?? data.subCode ?? data.code ?? "")}`);
  return data;
}

// src/payment/pagepay.ts
function pick(data, name) {
  const camel = name.replace(/_([a-z])/g, (_m, c) => c.toUpperCase());
  return data[name] !== void 0 ? data[name] : data[camel];
}
function createPagePayProvider(config) {
  const sdk = createAlipayClient(config);
  return {
    name: "pagepay",
    async createPayment({ outTradeNo }) {
      return { payUrl: `${config.publicUrl}/pay/redirect/${outTradeNo}` };
    },
    async query({ outTradeNo }) {
      const result = await sdk.exec("alipay.trade.query", { bizContent: { out_trade_no: outTradeNo } });
      const data = responseBody(result);
      const tradeStatus = String(pick(data, "trade_status") ?? "");
      const rawTradeNo = pick(data, "trade_no");
      const tradeNo = rawTradeNo === void 0 ? void 0 : String(rawTradeNo);
      if (tradeStatus === "TRADE_SUCCESS" || tradeStatus === "TRADE_FINISHED") return { status: "paid", tradeNo };
      if (tradeStatus === "TRADE_CLOSED") return { status: "closed" };
      return { status: "pending", tradeNo };
    },
    async refund({ outTradeNo, outRequestNo, amount, reason }) {
      const result = await sdk.exec("alipay.trade.refund", {
        bizContent: {
          out_trade_no: outTradeNo,
          refund_amount: amount,
          out_request_no: outRequestNo,
          ...reason ? { refund_reason: reason } : {}
        }
      });
      const data = responseBody(result);
      if (String(pick(data, "fund_change") ?? "") === "Y") return { status: "refunded", refundNo: String(pick(data, "trade_no") ?? "") || void 0, amount };
      return { status: "pending", refundNo: outRequestNo, amount };
    },
    async refundQuery({ outTradeNo, outRequestNo }) {
      const result = await sdk.exec("alipay.trade.fastpay.refund.query", {
        bizContent: { out_trade_no: outTradeNo, out_request_no: outRequestNo }
      });
      const data = responseBody(result);
      const refundStatus = String(pick(data, "refund_status") ?? "");
      const rawAmount = pick(data, "refund_amount");
      const amount = rawAmount === void 0 ? void 0 : String(rawAmount);
      if (refundStatus === "REFUND_SUCCESS") return { status: "refunded", refundNo: outRequestNo, amount };
      if (refundStatus) return { status: "pending", refundNo: outRequestNo, amount };
      return { status: "failed", refundNo: outRequestNo, amount };
    },
    async close({ outTradeNo }) {
      const result = await sdk.exec("alipay.trade.close", { bizContent: { out_trade_no: outTradeNo } });
      responseBody(result);
      return { closed: true };
    }
  };
}
function buildPayForm(config, input) {
  return createAlipayClient(config).pageExec("alipay.trade.page.pay", "POST", {
    bizContent: {
      out_trade_no: input.outTradeNo,
      total_amount: input.amount,
      subject: input.subject,
      product_code: "FAST_INSTANT_TRADE_PAY",
      time_expire: input.timeoutExpress
    },
    returnUrl: input.returnUrl,
    notifyUrl: input.notifyUrl
  });
}
function verifyPagePayNotify(config, sdk, body) {
  let signed;
  try {
    signed = sdk.checkNotifySign(body);
  } catch {
    signed = false;
  }
  if (!signed) return { ok: false, reason: "\u9A8C\u7B7E\u5931\u8D25" };
  if (body.app_id !== config.alipay.appId) return { ok: false, reason: "app_id \u4E0D\u5339\u914D" };
  if (config.alipay.sellerId && body.seller_id !== config.alipay.sellerId) return { ok: false, reason: "\u6536\u6B3E\u65B9\u4E0D\u5339\u914D" };
  if (Number(body.total_amount) !== Number(config.price)) return { ok: false, reason: "\u91D1\u989D\u4E0D\u5339\u914D" };
  if (body.trade_status !== "TRADE_SUCCESS" && body.trade_status !== "TRADE_FINISHED") return { ok: false, reason: `\u4EA4\u6613\u72B6\u6001\u4E3A ${body.trade_status}` };
  return { ok: true, outTradeNo: body.out_trade_no };
}

// src/payment/nowpay.ts
function createNowPayProvider(config) {
  const sdk = createAlipayClient(config);
  const outProductId = config.nowpay.productId;
  return {
    name: "nowpay",
    async createPayment({ outTradeNo, buyerId }) {
      const result = await sdk.exec("alipay.aipay.nowpaydirect.purchase.create", {
        bizContent: {
          out_request_no: `p_${outTradeNo}`,
          out_product_id: outProductId,
          external_buyer_id: buyerId,
          ...config.nowpay.skuId ? { sku_id: config.nowpay.skuId } : {},
          callback_url: `${config.publicUrl}/api/pay/return?out_trade_no=${encodeURIComponent(outTradeNo)}`
        }
      });
      const data = responseBody(result);
      const purchaseUrl = data.purchase_url;
      if (typeof purchaseUrl !== "string" || !/^https:\/\//.test(purchaseUrl)) throw new Error("\u652F\u4ED8\u5B9D\u672A\u8FD4\u56DE\u8D2D\u4E70\u94FE\u63A5");
      return { payUrl: purchaseUrl };
    },
    async query({ outTradeNo, buyerId }) {
      const result = await sdk.exec("alipay.aipay.nowpaydirect.purchase.consult", {
        bizContent: { out_product_id: outProductId, external_buyer_id: buyerId }
      });
      const data = responseBody(result);
      const decision = String(data.decision ?? "");
      if (decision === "ALLOW") return { status: "paid", tradeNo: outTradeNo };
      return { status: "pending" };
    },
    // 即刻收直连模式的商品为一口价买断，退款与关单走支付宝商家后台人工处理，代码中不伪造成功。
    async refund() {
      throw new ApiError(501, "\u5373\u523B\u6536\u76F4\u8FDE\u6A21\u5F0F\u7684\u8BA2\u5355\u8BF7\u5728\u652F\u4ED8\u5B9D\u5546\u5BB6\u540E\u53F0\u53D1\u8D77\u9000\u6B3E");
    },
    async refundQuery() {
      throw new ApiError(501, "\u5373\u523B\u6536\u76F4\u8FDE\u6A21\u5F0F\u7684\u9000\u6B3E\u8BF7\u5230\u652F\u4ED8\u5B9D\u5546\u5BB6\u540E\u53F0\u67E5\u8BE2");
    },
    async close() {
      throw new ApiError(501, "\u5373\u523B\u6536\u76F4\u8FDE\u6A21\u5F0F\u7684\u8BA2\u5355\u7531\u652F\u4ED8\u5B9D\u6258\u7BA1\u9875\u7BA1\u7406\uFF0C\u4E0D\u652F\u6301\u670D\u52A1\u7AEF\u5173\u5355");
    }
  };
}

// src/app.ts
var SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Permissions-Policy": "geolocation=(), camera=(), microphone=()"
};
function rateLimit(windowMs, max) {
  const hits = /* @__PURE__ */ new Map();
  return (req, res, next) => {
    const key = req.ip ?? "unknown";
    const now = Date.now();
    const entry2 = hits.get(key);
    if (!entry2 || entry2.reset < now) {
      hits.set(key, { count: 1, reset: now + windowMs });
      next();
      return;
    }
    entry2.count += 1;
    if (entry2.count > max) {
      res.status(429).json({ code: 429, message: "\u64CD\u4F5C\u592A\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" });
      return;
    }
    next();
  };
}
var asyncRoute = (handler) => (req, res, next) => {
  handler(req, res).catch(next);
};
function timingSafeEqualStr(a, b) {
  if (a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
function createProvider(config) {
  if (config.payment === "pagepay") return createPagePayProvider(config);
  if (config.payment === "nowpay") return createNowPayProvider(config);
  return createMockProvider(config.publicUrl);
}
function createApp(config, db = openDb(config.dbPath), provider = createProvider(config)) {
  const app = express();
  const store = new GuardianStore(db, config, provider);
  const mailer = new Mailer(config, store);
  app.disable("x-powered-by");
  app.set("trust proxy", config.env === "production" ? 1 : false);
  app.use((req, res, next) => {
    res.set(SECURITY_HEADERS);
    next();
  });
  app.use(gzipResponses());
  const json = express.json({ limit: "32kb" });
  const writeLimit = rateLimit(6e4, 30);
  const page = (title, body) => `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f0e9;color:#272923;font-family:-apple-system,'PingFang SC','Noto Sans SC',sans-serif;padding:24px;text-align:center}main{max-width:420px}h1{font-size:22px;margin:0 0 12px}p{line-height:1.7;color:#5d6158}a,button{display:inline-block;margin-top:20px;padding:14px 28px;border:0;border-radius:999px;background:#465147;color:#fff;font-size:16px;text-decoration:none;cursor:pointer}</style></head><body><main>${body}</main></body></html>`;
  app.get("/api/health", (_req, res) => res.json({ status: "ok", ...publicStatus(config) }));
  app.get("/api/config", (_req, res) => res.json(publicStatus(config)));
  app.get("/api/quiz", (_req, res) => res.json({ version: QUIZ_VERSION, questions: QUESTIONS.map(({ id, title, options: options2 }) => ({ id, title, options: options2.map(({ id: oid, text }) => ({ id: oid, text })) })) }));
  app.get("/api/roles", (_req, res) => res.json({ roles: store.roleSummary() }));
  app.post("/api/attempt", json, writeLimit, (req, res) => res.json(store.submitAttempt(req.body?.answers)));
  app.post("/api/order", json, writeLimit, asyncRoute(async (req, res) => {
    res.json(await store.createOrder(req.body?.attempt_id));
  }));
  app.get("/api/order/:out_trade_no", asyncRoute(async (req, res) => {
    const orderNo = req.params.out_trade_no;
    if (!isOrderNo(orderNo)) throw new ApiError(400, "\u8BA2\u5355\u53F7\u4E0D\u5408\u6CD5");
    res.json(await store.getOrder(orderNo));
  }));
  app.post("/api/notify", express.urlencoded({ extended: false, limit: "64kb" }), asyncRoute(async (req, res) => {
    if (provider.name !== "pagepay") {
      res.send("failure");
      return;
    }
    const sdk = createAlipayClient(config);
    const result = await store.handleNotify(req.body, (body) => verifyPagePayNotify(config, sdk, body));
    res.type("text/plain").send(result);
  }));
  app.get("/api/pay/return", (req, res) => {
    const orderNo = String(req.query.out_trade_no ?? "");
    res.redirect(302, isOrderNo(orderNo) ? `/pay?out_trade_no=${encodeURIComponent(orderNo)}` : "/pay");
  });
  app.get("/api/pay/return/:out_trade_no", (req, res) => {
    const orderNo = req.params.out_trade_no;
    res.redirect(302, isOrderNo(orderNo) ? `/pay?out_trade_no=${encodeURIComponent(orderNo)}` : "/pay");
  });
  app.get("/pay/redirect/:out_trade_no", (req, res) => {
    const orderNo = req.params.out_trade_no;
    const order = isOrderNo(orderNo) ? store.orderRow(orderNo) : void 0;
    if (!order || order.status !== "pending" || provider.name !== "pagepay") {
      res.status(404).send(page("\u8BA2\u5355\u4E0D\u53EF\u652F\u4ED8", '<h1>\u8FD9\u7B14\u8BA2\u5355\u5DF2\u65E0\u6CD5\u652F\u4ED8</h1><p>\u8BF7\u56DE\u5230\u6D4B\u8BC4\u9875\u9762\u91CD\u65B0\u53D1\u8D77\u3002</p><a href="/pay">\u8FD4\u56DE</a>'));
      return;
    }
    const expire = new Date(Date.parse(order.created_at) + config.orderTtlMinutes * 6e4);
    const pad = (n) => String(n).padStart(2, "0");
    const timeoutExpress = `${expire.getFullYear()}-${pad(expire.getMonth() + 1)}-${pad(expire.getDate())} ${pad(expire.getHours())}:${pad(expire.getMinutes())}:${pad(expire.getSeconds())}`;
    res.type("html").send(buildPayForm(config, {
      outTradeNo: orderNo,
      amount: order.amount,
      subject: config.productName,
      timeoutExpress,
      returnUrl: `${config.publicUrl}/api/pay/return?out_trade_no=${encodeURIComponent(orderNo)}`,
      notifyUrl: `${config.publicUrl}/api/notify`
    }));
  });
  const requireAdmin = (req) => {
    const expected = config.adminToken;
    if (!expected) throw new ApiError(503, "\u672A\u914D\u7F6E\u540E\u53F0\u53E3\u4EE4\uFF0C\u9000\u6B3E\u4E0E\u5173\u5355\u5DF2\u505C\u7528");
    const given = String(req.get("x-admin-token") ?? "");
    if (!timingSafeEqualStr(given, expected)) throw new ApiError(401, "\u65E0\u6743\u6267\u884C\u8BE5\u64CD\u4F5C");
  };
  app.post("/api/order/:out_trade_no/refund", json, asyncRoute(async (req, res) => {
    requireAdmin(req);
    const orderNo = req.params.out_trade_no;
    if (!isOrderNo(orderNo)) throw new ApiError(400, "\u8BA2\u5355\u53F7\u4E0D\u5408\u6CD5");
    res.json(await store.refund(orderNo, req.body?.amount ?? null, req.body?.out_request_no ?? null));
  }));
  app.post("/api/order/:out_trade_no/close", asyncRoute(async (req, res) => {
    requireAdmin(req);
    const orderNo = req.params.out_trade_no;
    if (!isOrderNo(orderNo)) throw new ApiError(400, "\u8BA2\u5355\u53F7\u4E0D\u5408\u6CD5");
    res.json(await store.closeOrder(orderNo));
  }));
  if (provider.name === "mock") {
    const mock = provider;
    app.get("/mock-pay/:out_trade_no", (req, res) => {
      const order = isOrderNo(req.params.out_trade_no) ? store.orderRow(req.params.out_trade_no) : void 0;
      if (!order || order.status !== "pending") {
        res.status(404).send(page("\u8BA2\u5355\u4E0D\u53EF\u652F\u4ED8", '<h1>\u8FD9\u7B14\u8BA2\u5355\u5DF2\u65E0\u6CD5\u652F\u4ED8</h1><a href="/pay">\u8FD4\u56DE</a>'));
        return;
      }
      res.send(page("\u6A21\u62DF\u652F\u4ED8 \xB7 \u4E0D\u4F1A\u6263\u6B3E", `<h1>\u6A21\u62DF\u652F\u4ED8 \xB7 \u4E0D\u4F1A\u6263\u6B3E</h1><p>\u8FD9\u662F\u6D4B\u8BD5\u73AF\u5883\u7684\u4ED8\u6B3E\u9875\uFF0C\u4E0D\u4F1A\u8DF3\u8F6C\u652F\u4ED8\u5B9D\uFF0C\u4E5F\u4E0D\u4F1A\u4EA7\u751F\u771F\u5B9E\u6536\u6B3E\u3002\u8BA2\u5355\u53F7 ${order.out_trade_no}</p><form method="post" action="/mock-pay/${order.out_trade_no}"><button type="submit">\u786E\u8BA4\u6A21\u62DF\u4ED8\u6B3E \xA5${order.amount}</button></form><form method="post" action="/mock-pay/${order.out_trade_no}/cancel"><button type="submit" style="background:#e6e2d8;color:#272923">\u53D6\u6D88</button></form>`));
    });
    app.post("/mock-pay/:out_trade_no", (req, res) => {
      const orderNo = req.params.out_trade_no;
      if (!isOrderNo(orderNo) || store.orderRow(orderNo)?.status !== "pending") {
        res.status(404).send(page("\u8BA2\u5355\u4E0D\u53EF\u652F\u4ED8", '<h1>\u8FD9\u7B14\u8BA2\u5355\u5DF2\u65E0\u6CD5\u652F\u4ED8</h1><a href="/pay">\u8FD4\u56DE</a>'));
        return;
      }
      provider.confirm(orderNo);
      res.redirect(302, `/pay?out_trade_no=${encodeURIComponent(orderNo)}`);
    });
    app.post("/mock-pay/:out_trade_no/cancel", (req, res) => {
      res.redirect(302, "/pay");
    });
  }
  app.get("/api/card/:token", (req, res) => {
    const token = req.params.token;
    const card = isToken(token) ? store.cardRow(token) : void 0;
    if (!card) throw new ApiError(404, "\u6536\u85CF\u5361\u4E0D\u5B58\u5728\u6216\u94FE\u63A5\u6709\u8BEF");
    res.json({
      status: "ready",
      card: {
        token: card.token,
        code: card.code,
        created_at: card.created_at,
        serial_no: card.serial_no,
        share_code: card.share_code,
        email: card.email ?? void 0,
        email_status: card.email_status === "pending" ? void 0 : card.email_status
      }
    });
  });
  app.post("/api/card/:token/retry", writeLimit, (req, res) => {
    const token = req.params.token;
    const card = isToken(token) ? store.cardRow(token) : void 0;
    if (!card) throw new ApiError(404, "\u6536\u85CF\u5361\u4E0D\u5B58\u5728\u6216\u94FE\u63A5\u6709\u8BEF");
    res.json({ status: "ready", card: { token: card.token, code: card.code, created_at: card.created_at, serial_no: card.serial_no, share_code: card.share_code, email: card.email ?? void 0, email_status: card.email_status === "pending" ? void 0 : card.email_status } });
  });
  app.post("/api/email", json, writeLimit, asyncRoute(async (req, res) => {
    const token = String(req.body?.token ?? "");
    if (!isToken(token)) throw new ApiError(404, "\u6536\u85CF\u5361\u4E0D\u5B58\u5728\u6216\u94FE\u63A5\u6709\u8BEF");
    if (!isValidEmail(req.body?.email)) throw new ApiError(400, "\u90AE\u7BB1\u683C\u5F0F\u4E0D\u6B63\u786E");
    res.json(await mailer.sendCardEmail(token, req.body.email));
  }));
  app.get("/api/role/:shareCode", (req, res) => {
    const card = isShareCode(req.params.shareCode) ? db.prepare("SELECT code FROM cards WHERE share_code = ?").get(req.params.shareCode) : void 0;
    if (!card || !isRoleCode(card.code)) throw new ApiError(404, "\u5206\u4EAB\u5185\u5BB9\u4E0D\u5B58\u5728");
    res.json(ROLES[card.code]);
  });
  const dist = path3.resolve(config.frontendDist);
  if (fs2.existsSync(dist)) {
    app.use(express.static(dist, { index: "index.html", maxAge: "1h", immutable: false, setHeaders: (res, file) => {
      if (/[\\/]assets[\\/]/.test(file)) res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    } }));
    app.get(/^(?!\/api\/|\/pay\/|\/mock-pay\/).*/, (_req, res) => res.sendFile(path3.join(dist, "index.html")));
  }
  app.use((req, res) => {
    res.status(404).json({ code: 404, message: "\u63A5\u53E3\u4E0D\u5B58\u5728" });
  });
  app.use((error, _req, res, _next) => {
    if (error instanceof ApiError) {
      res.status(error.status).json({ code: error.status, message: error.message });
      return;
    }
    if (error instanceof SyntaxError && "body" in error) {
      res.status(400).json({ code: 400, message: "\u8BF7\u6C42\u5185\u5BB9\u4E0D\u662F\u5408\u6CD5\u7684 JSON" });
      return;
    }
    console.error("[server]", error);
    res.status(500).json({ code: 500, message: "\u670D\u52A1\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" });
  });
  return { config, db, store, mailer, provider, app };
}

// src/index.ts
function startServer() {
  const config = loadConfig();
  const context = createApp(config);
  const server = context.app.listen(config.port, () => {
    console.log(`\u5B88\u62A4\u795E\u517D 2027 \u5DF2\u542F\u52A8\uFF1A${config.publicUrl}\uFF08\u652F\u4ED8\uFF1A${config.payment}/${config.paymentMode}\uFF0C\u90AE\u4EF6\uFF1A${config.emailMode}\uFF09`);
  });
  const stopRetry = context.mailer.startRetryLoop();
  const shutdown = () => {
    stopRetry();
    server.close(() => process.exit(0));
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
  return { ...context, server, stopRetry };
}
var entry = process.argv[1] ? pathToFileURL(path4.resolve(process.argv[1])).href : "";
if (entry === import.meta.url) startServer();
export {
  startServer
};
