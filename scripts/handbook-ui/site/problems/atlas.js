const css="* {\n  box-sizing: border-box;\n}\n:host {\n  --bg: #fff;\n  --ink: #141d28;\n  --line: #dfe4e8;\n  --muted: #5a6875;\n  --quiet: #f5f7f8;\n  --green: #196347;\n  --active: #e9f5ef;\n  --font:\n    Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, 'PingFang SC',\n    'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif;\n  --mono: 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;\n  color-scheme: light;\n}\n:host-context([data-theme=dark]) {\n  --bg: #10151e;\n  --ink: #f1f5fa;\n  --line: #313b48;\n  --muted: #a5b5c1;\n  --quiet: #1b2330;\n  --green: #7addb4;\n  --active: #13382f;\n  color-scheme: dark;\n}\n:host {\n  margin: 0;\n  background: transparent;\n  color: var(--ink);\n  font: 16px/1.58 var(--font);\n  -webkit-font-smoothing: antialiased;\n}\nbutton,\ninput,\nselect {\n  font: inherit;\n  color: inherit;\n}\nbutton,\ninput {\n  padding: 0;\n  background: none;\n  border: none;\n}\nbutton,\na {\n  cursor: pointer;\n  touch-action: manipulation;\n  -webkit-tap-highlight-color: transparent;\n}\nbutton,\nselect {\n  font-size: 14px;\n}\na {\n  color: inherit;\n  text-decoration: none;\n}\nbutton,\na,\nselect,\nsummary {\n  transition:\n    background-color 0.15s,\n    color 0.15s;\n}\na:hover {\n  color: var(--green);\n}\nbutton:disabled {\n  opacity: 0.4;\n  cursor: default;\n}\nbutton {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 7px;\n  font-weight: 500;\n  line-height: 1.4;\n}\nbutton:focus-visible,\na:focus-visible,\nsummary:focus-visible,\nselect:focus-visible {\n  outline: 3px solid #42a6ff;\n  outline-offset: 2px;\n}\ninput:focus {\n  outline: none;\n}\nh2,\nh3,\nh4,\np {\n  margin: 0;\n}\nsvg.icon {\n  display: inline-block;\n  width: 18px;\n  height: 18px;\n  flex: none;\n  vertical-align: middle;\n}\n[hidden] {\n  display: none !important;\n}\n.tool,\n.atlasNav,\n#modes,\n#navTools,\n.mapFoot,\n#legend,\n#zoom,\n.middle,\n.search,\n.flex,\n.filters,\n.dialogHead,\n#tabs,\n.sideTop,\n.sideTags,\n.pickhead {\n  display: flex;\n  align-items: center;\n}\n.tool {\n  height: 35px;\n  min-width: 35px;\n  border-radius: 8px;\n  justify-content: center;\n}\n.tool:hover,\n.textLink:hover {\n  background: var(--quiet);\n}\n.textLink {\n  color: var(--green);\n  font-weight: 600;\n  border-radius: 6px;\n  white-space: nowrap;\n  padding: 9px;\n}\n.search {\n  background: var(--quiet);\n  border: 1px solid var(--line);\n  border-radius: 9px;\n  height: 43px;\n  gap: 10px;\n  color: var(--muted);\n  padding: 0 12px;\n  min-width: 0;\n}\n.search:focus-within {\n  box-shadow: 0 0 0 3px var(--active);\n  border-color: var(--green);\n}\n.search input {\n  min-width: 0;\n  flex: 1;\n  font-size: 15px;\n  color: var(--ink);\n}\n.search input::placeholder {\n  color: var(--muted);\n  opacity: 0.94;\n}\n#atlas {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  background: radial-gradient(ellipse at 40% 60%, #101930 0, #0b1225 50%, #080e1d 100%);\n  border-radius: 17px;\n  overflow: hidden;\n  color: #fff;\n  isolation: isolate;\n  border: 1px solid #182640;\n  box-shadow: 0 5px 12px #0b182108;\n  --stroke: #ffffff24;\n  --low: #a9bbd3;\n}\n.atlasNav,\n.mapFoot {\n  justify-content: space-between;\n  flex: none;\n  z-index: 3;\n  padding: 16px 21px 3px;\n}\n#modes,\n#navTools,\n#zoom {\n  gap: 5px;\n}\n#modes button,\n#navTools button,\n#zoom button,\n.sideTop button,\n.pickhead button {\n  height: 34px;\n  padding: 0 13px;\n  color: #ccdaea;\n  border-radius: 7px;\n  white-space: nowrap;\n}\n#modes button .icon,\n#navTools button .icon {\n  width: 16px;\n  height: 16px;\n}\n#modes button .down {\n  opacity: 0.8;\n  width: 14px;\n}\n#atlas button:not(.hit, .primary):hover {\n  background-color: #ffffff14;\n  color: white;\n}\n#modes button.on,\n#modes button.open {\n  background: #273650;\n  color: #f7faff;\n}\n#navTools button {\n  padding: 0 9px;\n}\n#navTools button:last-child {\n  border: 1px solid #ffffff30;\n  background: #111b3080;\n}\n.middle {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  align-items: stretch;\n  height: 100%;\n}\n#stage {\n  height: clamp(424px, 36.8vw, 622px);\n  position: relative;\n  flex: 1;\n  overflow: hidden;\n  touch-action: none;\n  cursor: grab;\n  user-select: none;\n  min-width: 0;\n}\n#stage.drag {\n  cursor: grabbing;\n}\n#field,\n#nodes {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  overflow: hidden;\n}\n#nodes {\n  pointer-events: none;\n}\n.hit {\n  pointer-events: auto;\n  position: absolute;\n  transform: translate(-50%, -50%);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--c);\n  white-space: nowrap;\n  transition: opacity 0.18s;\n  touch-action: none;\n}\n.hit.group {\n  line-height: 1.22;\n  letter-spacing: 0.1px;\n  font-size: clamp(15px, 1.33vw, 22px);\n  font-weight: 700;\n  padding: 6px 5px;\n  border-radius: 4px;\n  text-shadow:\n    0 1px 3px #04081a,\n    0 -1px 4px #04081a,\n    0 0 7px #04081a,\n    0 0 12px #060a18;\n  gap: 6px;\n  z-index: 2;\n}\n:lang(en) .hit.group {\n  font-size: clamp(14px, 1.19vw, 20px);\n  letter-spacing: -0.25px;\n}\n.hit.group em {\n  font: 500 12px var(--mono);\n  color: var(--c);\n  opacity: 0.94;\n  padding: 2px 4px;\n  background: #090f20aa;\n  border: 1px solid color-mix(in srgb, var(--c) 52%, transparent);\n  border-radius: 5px;\n}\n.hit.q,\n.hit.m {\n  width: 32px;\n  height: 32px;\n  border-radius: 50%;\n}\n.hit.q i,\n.hit.m i {\n  width: 11px;\n  height: 11px;\n  border-radius: 50%;\n  border: 1.5px solid currentColor;\n  box-shadow:\n    0 0 0 4px color-mix(in srgb, currentColor 11%, transparent),\n    0 0 12px color-mix(in srgb, currentColor 38%, transparent);\n  background: #0c1328;\n  display: grid;\n  place-items: center;\n  transition: 0.16s transform;\n}\n.hit.q i:before {\n  content: '';\n  background: currentColor;\n  width: 5px;\n  height: 5px;\n  border-radius: 100%;\n}\n.hit.m {\n  color: #ffdc82;\n  z-index: 1;\n}\n.hit.m i {\n  border-radius: 1px;\n  transform: rotate(45deg);\n  width: 9px;\n  height: 9px;\n  background: #332a22;\n  box-shadow: 0 0 9px #ffd4743a;\n  border-width: 1.6px;\n}\n.hit span.tag {\n  position: absolute;\n  font-size: 13px;\n  font-weight: 550;\n  top: calc(50% + 10px);\n  white-space: nowrap;\n  text-shadow:\n    0 1px 3px #020514,\n    1px 0 4px #030718,\n    -1px 0 5px #030618;\n  background: #080e21b3;\n  padding: 1px 4px;\n  border-radius: 3px;\n  pointer-events: none;\n}\n.hit.q .tag {\n  font: 600 12px var(--mono);\n  top: auto;\n  bottom: calc(50% + 10px);\n}\n.hit.q .name {\n  position: absolute;\n  top: calc(50% + 12px);\n  font-size: 14px;\n  font-weight: 500;\n  color: white;\n  background: #080e21e0;\n  border-radius: 4px;\n  padding: 2px 4px;\n  pointer-events: none;\n}\n.hit.q:hover i,\n.hit.isFocus.q i,\n.hit.q:focus-visible i {\n  transform: scale(1.5);\n  background: currentColor;\n}\n.hit.m:hover i,\n.hit.m.isFocus i {\n  transform: rotate(45deg) scale(1.5);\n  background: currentColor;\n}\n.hit.group:hover,\n.hit.isFocus.group {\n  color: white;\n  background: #172035e8;\n}\n.hit.isFocus i {\n  animation: ring 2.8s infinite;\n}\n.hit.off {\n  opacity: 0.17;\n}\n.hit.off:hover,\n.hit.off:focus-visible {\n  opacity: 1;\n}\n@keyframes ring {\n  50% {\n    box-shadow:\n      0 0 0 9px #ffffff21,\n      0 0 20px currentColor;\n  }\n}\n#tip {\n  position: absolute;\n  pointer-events: none;\n  z-index: 6;\n  max-width: min(305px, 82%);\n  padding: 11px 14px;\n  color: #f6f8ff;\n  background: #19253df7;\n  border: 1px solid #8197be65;\n  border-radius: 10px;\n  box-shadow: 0 8px 18px #0004;\n  font-size: 14px;\n}\n#tip b {\n  display: block;\n  font: 600 13px/1.6 var(--mono);\n  color: var(--c);\n}\n.mapFoot {\n  padding: 4px 22px 14px;\n  gap: 8px;\n}\n#legend {\n  gap: 21px;\n  font-size: 13px;\n  color: #c3d1e6;\n}\n#legend span {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  white-space: nowrap;\n}\n#legend i {\n  display: block;\n  width: 10px;\n  height: 10px;\n  border-radius: 50%;\n  border: 1.5px solid #7ac6fa;\n  box-shadow: 0 0 0 3px #84c3ff20;\n}\n#legend i.gold {\n  border: 1.6px solid #ffda86;\n  transform: rotate(45deg);\n  width: 8px;\n  height: 8px;\n  border-radius: 0;\n  box-shadow: none;\n}\n#legend i.link {\n  width: 17px;\n  height: 1px;\n  background: #9caecc;\n  border: 0;\n  box-shadow: none;\n}\n#legend .terrain {\n  width: 20px;\n  height: 18px;\n  color: #8cb8f1;\n}\n#legend .hint {\n  color: #9babbd;\n  padding-left: 18px;\n  border-left: 1px solid var(--stroke);\n}\n#zoom {\n  gap: 2px;\n}\n#zoom button {\n  font-size: 13px;\n  padding: 0 7px;\n  height: 31px;\n  min-width: 31px;\n}\n#zoom button:last-child {\n  margin-left: 5px;\n}\n#zoom .percent {\n  font: 13px var(--mono);\n  min-width: 50px;\n}\n#atlas.wide {\n  position: fixed;\n  inset: 0;\n  z-index: 500;\n  width: 100vw;\n  height: 100dvh;\n  border-radius: 0;\n}\n.wide #stage {\n  height: auto;\n  min-height: 0;\n}\n#picker,\n#side {\n  background: #101a2e;\n  color: #f4f7ff;\n}\n#picker {\n  position: absolute;\n  z-index: 5;\n  top: 57px;\n  border-radius: 12px;\n  border: 1px solid #364460;\n  box-shadow: 0 12px 34px #0006;\n  padding: 8px;\n  width: min(340px, calc(100% - 24px));\n}\n#pickList {\n  max-height: min(332px, 48dvh);\n  overflow: auto;\n}\n#picker input {\n  color: white;\n  background: #ffffff0b;\n  border: 1px solid var(--stroke);\n  border-radius: 7px;\n  width: 100%;\n  padding: 9px 11px;\n  font-size: 14px;\n  margin-bottom: 6px;\n}\n#picker input::placeholder {\n  color: var(--low);\n}\n#pickList button {\n  justify-content: flex-start;\n  text-align: left;\n  padding: 9px 11px;\n  display: flex;\n  width: 100%;\n  gap: 12px;\n  border-radius: 7px;\n  font-size: 14px;\n}\n#pickList button.act {\n  background: #21375a;\n}\n.dot {\n  width: 9px;\n  height: 9px;\n  background: var(--c);\n  border-radius: 50%;\n  display: inline-block;\n  flex: none;\n}\n#pickList button small {\n  margin-left: auto;\n  color: var(--low);\n  font: 13px var(--mono);\n}\n#side {\n  width: clamp(345px, 30vw, 466px);\n  position: relative;\n  border-left: 1px solid var(--stroke);\n  flex: none;\n  z-index: 4;\n}\n.sheet {\n  position: absolute;\n  inset: 0;\n  overflow: auto;\n  overscroll-behavior: contain;\n  padding: 0 21px 22px;\n  scrollbar-width: thin;\n  scrollbar-color: #50617c transparent;\n}\n.sideTop {\n  position: sticky;\n  top: 0;\n  padding: 12px 0;\n  background: #101a2efc;\n  justify-content: space-between;\n  z-index: 4;\n  border-bottom: 1px solid var(--stroke);\n  gap: 6px;\n}\n.sideTop button {\n  padding: 0 6px;\n  height: 29px;\n  white-space: normal;\n  text-align: left;\n}\n.sideTop button:first-child {\n  color: #99b4d3;\n  justify-content: flex-start;\n}\n.sideTop b {\n  font-size: 14px;\n  font-weight: 500;\n  color: var(--low);\n  margin-right: auto;\n}\n.sheet h2 {\n  font-size: 21px;\n  line-height: 1.42;\n  margin: 15px 0 11px;\n  letter-spacing: -0.4px;\n}\n.sheet h3 {\n  font-size: 14px;\n  color: var(--low);\n  font-weight: 500;\n  margin: 20px 0 9px;\n}\n.sheet p {\n  font-size: 16px;\n  line-height: 1.7;\n  color: #e0e7f2;\n}\n.sheet .primary {\n  display: flex;\n  background: #c3e5fb;\n  color: #0c2038;\n  font-size: 15px;\n  border-radius: 8px;\n  justify-content: center;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 16px;\n  font-weight: 650;\n  margin: 14px 0;\n  width: 100%;\n}\n.sheet .primary:hover {\n  background: white;\n}\n.sideTags {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 7px;\n}\n.sideTags button {\n  border: 1px solid var(--stroke);\n  padding: 5px 10px;\n  border-radius: 7px;\n  color: #ffdf98;\n}\n.sheet .smallQ {\n  padding: 11px 0;\n  display: flex;\n  align-items: flex-start;\n  width: 100%;\n  border-top: 1px solid var(--stroke);\n  text-align: left;\n  gap: 10px;\n  justify-content: flex-start;\n  line-height: 1.55;\n  font-size: 15px;\n}\n.smallQ code {\n  font: 600 14px/1.65 var(--mono);\n}\n.sheet details {\n  margin: 8px 0;\n  font-size: 15px;\n}\ndetails summary {\n  cursor: pointer;\n  font-weight: 550;\n}\n.sheet details p {\n  font-size: 15px;\n  color: var(--low);\n  margin: 6px 0;\n}\n.sheet details a {\n  color: #9bd5fd;\n  text-decoration: underline;\n  text-underline-offset: 4px;\n}\n.sheet details summary small {\n  font-size: 12px;\n  display: inline-block;\n  margin-left: 7px;\n  color: #b4c5e4;\n  font-weight: 500;\n}\n.filters {\n  gap: 8px;\n  flex-wrap: wrap;\n}\n.filters {\n  margin-bottom: 14px;\n}\nselect {\n  display: block;\n  appearance: none;\n  background: var(--bg);\n  border: 1px solid var(--line);\n  padding: 7px 34px 7px 11px;\n  height: 39px;\n  border-radius: 7px;\n  max-width: 100%;\n  width: 100%;\n  cursor: pointer;\n  text-overflow: ellipsis;\n}\n.select {\n  position: relative;\n  display: block;\n  max-width: 100%;\n  flex: 1;\n  min-width: 122px;\n}\n.select .icon {\n  position: absolute;\n  right: 10px;\n  top: 11px;\n  pointer-events: none;\n  color: var(--muted);\n  width: 15px;\n}\n.empty {\n  padding: 25px 10px;\n  text-align: center;\n  color: var(--muted);\n  font-size: 15px;\n}\n#atlas .empty {\n  color: var(--low);\n}\ndialog {\n  width: min(820px, 95vw);\n  height: min(875px, 90dvh);\n  border: none;\n  border-radius: 18px;\n  margin: auto;\n  background: var(--bg);\n  color: var(--ink);\n  padding: 0;\n  box-shadow: 0 20px 80px #02061740;\n}\ndialog[open] {\n  display: flex;\n  flex-direction: column;\n}\ndialog::backdrop {\n  background: #030a1c9c;\n  backdrop-filter: blur(4px);\n}\n.dialogHead {\n  padding: 24px 30px 14px;\n  gap: 12px;\n}\n.dialogHead h2 {\n  font-size: 24px;\n  letter-spacing: -0.65px;\n  margin-right: auto;\n}\n#tabs {\n  padding: 0 30px;\n  border-bottom: 1px solid var(--line);\n  gap: 28px;\n}\n#tabs button {\n  padding: 12px 0;\n  white-space: nowrap;\n  border-bottom: 3px solid transparent;\n  color: var(--muted);\n  font-size: 15px;\n}\n#tabs button.act {\n  font-weight: 650;\n  color: var(--green);\n  border-color: var(--green);\n}\n#methodBody {\n  padding: 24px 30px;\n  overflow: auto;\n  overscroll-behavior: contain;\n}\n#methodBody h3 {\n  margin: 22px 0 9px;\n  font-size: 19px;\n  letter-spacing: -0.3px;\n}\n#methodBody p {\n  margin: 6px 0 12px;\n  line-height: 1.7;\n}\n#methodBody small,\n.meta {\n  font-size: 13px;\n  color: var(--muted);\n}\n#methodBody p.lead {\n  font-weight: 600;\n  font-size: 18px;\n  margin: 0 0 8px;\n}\n#methodBody details {\n  border-bottom: 1px solid var(--line);\n  padding: 12px 0;\n}\n#methodBody details p {\n  font-size: 15px;\n}\n#methodBody details summary {\n  overflow-wrap: anywhere;\n}\n#methodBody details summary small {\n  font-size: 13px;\n  font-weight: 400;\n  margin-left: 8px;\n}\n#methodBody a {\n  color: var(--green);\n  text-decoration: underline;\n  text-underline-offset: 3px;\n}\n#methodBody details button {\n  color: var(--green);\n  background: var(--active);\n  font-size: 14px;\n  padding: 4px 9px;\n  border-radius: 6px;\n  margin: 4px 8px 0 0;\n}\n.facts {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  border-radius: 11px;\n  background: var(--active);\n  margin: 18px 0;\n  gap: 18px;\n  padding: 16px;\n}\n.facts div {\n  display: flex;\n  flex-direction: column;\n  color: var(--green);\n  font-size: 14px;\n  line-height: 1.4;\n}\n.facts b {\n  font: 650 29px/1.35 var(--mono);\n  letter-spacing: -1px;\n}\ntable {\n  border-collapse: collapse;\n  width: 100%;\n  font-size: 14px;\n}\nth,\ntd {\n  padding: 8px 5px;\n  text-align: right;\n  border-bottom: 1px solid var(--line);\n}\nth:first-child,\ntd:first-child {\n  text-align: left;\n  overflow-wrap: anywhere;\n}\n#methodBody .filters {\n  margin: 10px 0;\n}\n#methodBody .filters label {\n  min-width: 125px;\n}\n#methodBody .search {\n  flex: 1.5;\n}\n#methodBody .search input {\n  font-size: 14px;\n}\n.flex {\n  justify-content: space-between;\n  gap: 10px;\n}\n#directory {\n  min-height: 100px;\n}\n@media (max-width: 1150px) {\n  .textLink {\n    padding: 6px 4px;\n  }\n  #legend .hint {\n    display: none;\n  }\n  #legend {\n    gap: 14px;\n  }\n}\n@media (max-width: 965px) {\n  #stage {\n    height: 548px;\n  }\n  .hit.group {\n    font-size: 15px;\n  }\n  #modes button,\n  #navTools button {\n    padding: 0 8px;\n  }\n  .atlasNav {\n    padding-inline: 13px;\n  }\n  .mapFoot {\n    padding-inline: 14px;\n  }\n  #side {\n    width: 312px;\n  }\n}\n@media (max-width: 810px) {\n  .tools {\n    gap: 0;\n  }\n  #legend .lineExplain {\n    display: none;\n  }\n  .hit.group em {\n    display: none;\n  }\n  #navTools .smhide,\n  #modes .modeIcon {\n    display: none;\n  }\n  #stage {\n    height: 530px;\n  }\n  #side {\n    width: auto;\n    height: min(54%, 435px);\n    position: absolute;\n    border: 0;\n    border-top: 1px solid #455673;\n    border-radius: 16px 16px 0 0;\n    bottom: 0;\n    left: 0;\n    right: 0;\n    box-shadow: 0 -4px 25px #0004;\n    z-index: 5;\n  }\n  .sheet {\n    padding-inline: 18px;\n    padding-bottom: 30px;\n  }\n  .sheet h2 {\n    margin-top: 10px;\n    font-size: 19px;\n  }\n  .mapFoot {\n    padding-bottom: 10px;\n  }\n  .wide .mapFoot {\n    padding-bottom: max(12px, env(safe-area-inset-bottom));\n  }\n}\n@media (max-width: 620px) {\n  .tool {\n    min-width: 30px;\n  }\n  #atlas {\n    border-radius: 12px;\n  }\n  .atlasNav {\n    padding: 10px 8px 2px;\n    gap: 4px;\n  }\n  #modes,\n  #navTools {\n    gap: 2px;\n  }\n  #modes button,\n  #navTools button {\n    padding: 0 6px;\n    font-size: 13px;\n    gap: 3px;\n    height: 33px;\n  }\n  #modes button .down {\n    width: 12px;\n  }\n  #navTools button {\n    border: none !important;\n  }\n  #navTools button .icon {\n    width: 15px;\n  }\n  #stage {\n    height: 545px;\n  }\n  .mapFoot {\n    padding: 0 9px 9px;\n  }\n  #legend {\n    font-size: 12px;\n    gap: 12px;\n  }\n  #legend span {\n    gap: 5px;\n  }\n  #legend .domainExplain {\n    display: none;\n  }\n  #zoom button {\n    padding: 0 4px;\n    min-width: 26px;\n  }\n  #zoom .percent {\n    min-width: 39px;\n    font-size: 12px;\n  }\n  .hit.group,\n  :lang(en) .hit.group {\n    font-size: 14px;\n  }\n  .hit.q,\n  .hit.m {\n    height: 26px;\n    width: 26px;\n  }\n  .hit.q i {\n    width: 9px;\n    height: 9px;\n  }\n  .hit.q i:before {\n    width: 4px;\n    height: 4px;\n  }\n  .hit.m i {\n    width: 7px;\n    height: 7px;\n  }\n  .filters {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 7px;\n  }\n  dialog {\n    border-radius: 14px;\n    height: 93dvh;\n    width: 96%;\n  }\n  .dialogHead {\n    padding: 14px 14px 5px;\n    gap: 7px;\n  }\n  .dialogHead h2 {\n    font-size: 19px;\n  }\n  #tabs {\n    padding: 0 15px;\n    gap: 18px;\n    overflow: auto;\n  }\n  #tabs button {\n    font-size: 14px;\n  }\n  #methodBody {\n    padding: 15px 16px;\n  }\n  #methodBody .search {\n    grid-column: 1/-1;\n  }\n  #methodBody .filters label {\n    min-width: 0;\n  }\n  .facts {\n    padding: 12px;\n    gap: 10px;\n  }\n  .facts b {\n    font-size: 23px;\n  }\n  .facts div {\n    font-size: 13px;\n  }\n  th,\n  td {\n    font-size: 13px;\n  }\n  th:first-child,\n  td:first-child {\n    max-width: 127px;\n  }\n  .wide #navTools button {\n    padding-inline: 5px;\n  }\n  .wide .atlasNav {\n    padding-inline: 6px;\n  }\n  .wide #navTools button.langMap {\n    font-size: 12px;\n  }\n}\n@media (max-width: 390px) {\n  #modes button {\n    padding-inline: 4px;\n  }\n  #legend {\n    gap: 8px;\n  }\n  .wide #modes button .down {\n    display: none;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  *,\n  *:before,\n  *:after {\n    animation: none !important;\n    transition: none !important;\n    scroll-behavior: auto !important;\n  }\n}\n#stage.compact .hit.group em {\n  display: none;\n}\n#stage.compact .hit.group {\n  font-size: 14px;\n}\n#stage.compact:not(.zh) .hit.group {\n  font-size: 14px;\n}\n#stage.compact .hit.q i {\n  width: 9px;\n  height: 9px;\n}\n#stage.compact .hit.m i {\n  width: 8px;\n  height: 8px;\n}\n#stage.tiny .hit.group {\n  font-size: 13px;\n  padding: 2px 0;\n}\n#stage.tiny .hit.q i {\n  width: 8px;\n  height: 8px;\n}\n#stage.tiny .hit.q i:before {\n  width: 4px;\n  height: 4px;\n}\n#stage.tiny .hit.q,\n#stage.tiny .hit.m {\n  width: 23px;\n  height: 23px;\n}\n@media (pointer: coarse) {\n  #atlas:not(.wide) #stage:not(.zoomed),\n  #atlas:not(.wide) #stage:not(.zoomed) .hit {\n    touch-action: pan-y;\n  }\n}\n@media (max-width: 620px) {\n  .mapFoot {\n    padding-top: 3px;\n  }\n}\n@media (max-width: 355px) {\n  #modes button {\n    font-size: 12px;\n    gap: 1px;\n  }\n  .wide #navTools button {\n    min-width: 18px;\n    padding: 0 3px;\n  }\n  .dialogHead h2 {\n    font-size: 17px;\n  }\n  #tabs {\n    gap: 12px;\n  }\n  #tabs button {\n    font-size: 13px;\n  }\n}\n@media (max-width: 960px) and (max-height: 520px) {\n  .wide #stage {\n    min-height: 330px;\n  }\n  #atlas.wide {\n    overflow: auto;\n  }\n}\n\n.criteria {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 18px 32px;\n  margin: 16px 0;\n  padding: 18px 22px;\n  border-radius: 11px;\n  background: var(--active);\n}\n.criteria dt {\n  font-size: 16px;\n  font-weight: 650;\n  color: var(--green);\n}\n.criteria dd {\n  font-size: 15px;\n  margin: 4px 0 0;\n  line-height: 1.6;\n}\n.rulelinks {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px 14px;\n}\n.rulelinks button {\n  padding: 4px 0;\n}\n@media (max-width: 620px) {\n  .criteria {\n    grid-template-columns: 1fr;\n    gap: 13px;\n    padding: 14px;\n  }\n  .criteria div {\n    display: grid;\n    grid-template-columns: 68px minmax(0, 1fr);\n    gap: 10px;\n  }\n  .criteria dd {\n    margin: 0;\n  }\n  .criteria dt {\n    font-size: 15px;\n  }\n  :lang(en) .criteria div {\n    grid-template-columns: 1fr;\n    gap: 1px;\n  }\n  #method .dialogHead h2 {\n    line-height: 1.3;\n  }\n  #method #tabs {\n    gap: 16px;\n  }\n  #method #tabs button {\n    font-size: 13px;\n  }\n  #method .dialogHead button {\n    flex-shrink: 0;\n  }\n}\n@media (max-width: 360px) {\n  #method #tabs {\n    gap: 10px;\n    padding-inline: 10px;\n  }\n  #method #tabs button {\n    font-size: 12px;\n  }\n}\n\n:host {\n  display: block;\n}\n#atlas {\n  scroll-margin-top: calc(var(--vp-nav-height, 64px) + 16px);\n}\n.sheet p.match-status {\n  font-size: 13px;\n  color: #ffda86;\n  margin-bottom: 10px;\n}\n#method {\n  margin: auto;\n}\n#expandedMap {\n  inset: 0;\n  margin: 0;\n  width: 100%;\n  height: 100%;\n  max-width: none;\n  max-height: none;\n  border-radius: 0;\n}\n#expandedMap #atlas.wide {\n  position: relative;\n  width: 100%;\n  height: 100%;\n}\n#side-title:focus-visible {\n  outline: 2px solid #a7c7ff;\n  outline-offset: 3px;\n}\n\n:host{--green:#265ddd;--active:#edf3ff}\n:host(:not([data-map])) #mapHome{display:none}\n:host-context([data-theme=dark]){--green:#90b2ff;--active:#243453}\n:host{display:block;min-width:0;container-type:inline-size}\n#atlas{background:#0d1b2e;box-shadow:0 10px 32px #1237721f,0 2px 6px #1028550c;border:1px solid #172944}\n#mapHome #atlas{border-radius:19px}\n#mapHome .atlasNav{padding:14px 18px 7px}\n#mapHome #modes,.wide .atlasName,#mapHome #legend .lineExplain,#mapHome #legend .hint,#mapHome #percent{display:none}\n.atlasName{display:flex;align-items:center;gap:9px;font-size:clamp(16px,2.65cqw,21px);font-weight:680;letter-spacing:-.2px}\n.atlasName svg{width:1.17em;stroke:#b1d1e0;stroke-width:1.7;fill:none;stroke-linejoin:round}\n#mapHome #navTools #size{height:31px;font-size:13px;border-color:#a3bfd14a;color:#e1edfa;gap:6px;background:#dbe8ff09;padding:0 10px}\n#mapHome #size .smhide{display:inline}\n#mapHome .middle{height:auto;flex:none}\n#mapHome #stage{height:auto;aspect-ratio:1460/852;width:100%;flex:1 1 auto;cursor:default}\n#mapHome #stage.zoomed{cursor:grab}\n#mapHome .mapFoot{padding:7px 18px 13px}\n#mapHome #legend{gap:18px;font-size:13px;color:#cbd9ea}\n#mapHome #legend span{gap:7px}\n#mapHome #legend .domainExplain{display:inline-flex}\n#legend i:not(.gold,.link){background:#64bff9;box-shadow:0 0 8px #5acfff8c;border:1px solid white}\n#legend i.gold{background:#ffcf6d;border:1px solid #fff2bb}\n#mapHome #zoom button{width:29px;height:29px;padding:0;justify-content:center}\n#mapHome #zoom{gap:6px}\n#mapHome #zoom svg{width:16px;height:16px}\n#stage.plate .hit.group{font-size:0!important;letter-spacing:0;color:transparent;text-shadow:none;padding:0;background:none;box-shadow:none}\n#stage.plate .hit.group em,#mapHome .hit.group em,#stage.plate .tag,#stage.plate .name,#mapHome .tag,#mapHome .name{display:none!important}\n#stage.plate .hit i{opacity:0}\n#stage.plate .hit.lit i,#stage:not(.plate) .hit:is(.q,.m) i{opacity:1;border:1px solid white;background:var(--c);box-shadow:0 0 9px var(--c),0 0 0 3px color-mix(in srgb,var(--c) 22%,transparent)}\n#stage.plate .hit.lit i{width:var(--dot);height:var(--dot)}\n#stage .hit.m i{background-color:#ffd36e!important}\n#stage.plate .hit.group.lit{box-shadow:0 0 8px color-mix(in srgb,var(--c) 35%,transparent);outline:1px solid color-mix(in srgb,var(--c) 73%,transparent)}\n#stage.plate .hit.group:is(.isFocus,:focus-visible){outline:1.5px solid white;background:#ffffff14}\n#stage.plate #dimmer{transition:opacity .15s}\n#stage:not(.plate) .group{color:white}\n#stage:not(.plate).tiny .hit.group{font-size:clamp(12px,3.55cqw,15px);padding:3px}\n#stage .hit{cursor:pointer}\n#stage.plate .hit{touch-action:inherit}\n#stage.plate .hit.q i:before,#stage:not(.plate) .hit.q i:before{display:none}\n#stage.plate .hit:is(.q,.m).isFocus{outline:1px solid #fff}\n#mapHome #tip{font-size:13px;max-width:min(285px,90%);padding:9px 12px}\n#mapHome #tip b{font-size:13px}\n@container(max-width:542px){\n #mapHome #stage{height:clamp(490px,130cqw,595px);aspect-ratio:auto}\n #mapHome .atlasNav{padding:12px 12px 6px}\n #mapHome .mapFoot{padding:6px 12px 12px}\n #mapHome #navTools #size{font-size:12px;height:28px;padding:0 7px;gap:4px}\n #mapHome #legend{gap:12px;font-size:12px}\n #mapHome #legend span{gap:5px}\n #mapHome #zoom{gap:4px}\n #mapHome #zoom button{width:26px;height:26px}\n #mapHome #legend .terrain{width:15px}\n .atlasName{font-size:15px;gap:6px}\n}\n@container(max-width:353px){\n #mapHome #legend .domainExplain .terrain,.atlasName svg{display:none}\n #mapHome #legend{gap:9px}\n}\n@container(max-width:305px){#mapHome #size .smhide,#mapHome #legend .domainExplain{display:none}}\n\n#stage.tiny .hit:is(.q,.m){z-index:3;clip-path:circle(50%);width:22px;height:22px}\n#stage.tiny .hit:is(.q,.m):focus-visible{box-shadow:inset 0 0 0 1px #fff}\n#atlas:not(.wide) #zoom button{border:1px solid #b6d2ff3b;border-radius:6px}\n#atlas:not(.wide) #zoom button:not(:disabled):hover{border-color:#cce0ff85;background:#ffffff17}\n";
// Adapted from aliyun/ai-agent-handbook (.vitepress/theme/atlas), Apache-2.0.
// Changes: local catalog binding, artwork overlay and responsive contours, contour renderer, list navigation.
// The English in-map captions use the handbook’s short atlas labels.
const checks=[{"key":"receipt","n":["回执核对","Receipt checks"],"d":["外部操作是否已经执行，能否从业务系统查到原始结果？","Does the downstream service have a record of the original operation?"],"ids":["Q01","Q03","Q05","Q06","Q09","Q10","Q32","Q57"],"short":"Receipts","anchor":[287,172]},{"key":"arguments","n":["参数校验","Arguments"],"d":["核对实际传入的字段、类型和已授权的参数。","Check required fields, types and the approved argument values."],"ids":["Q04","Q07","Q21","Q37","Q51","Q54","Q56"],"short":"Arguments","anchor":[701,163]},{"key":"completion","n":["终态判断","Completion"],"d":["区分步骤成功、任务完成、结果未知与明确失败。","Separate a completed step from a verified result, an unknown outcome or an error."],"ids":["Q01","Q02","Q03","Q09","Q26","Q40","Q51","Q57"],"short":"Completion","anchor":[358,86]},{"key":"recovery","n":["状态恢复","Recovery"],"d":["检查持久化状态、恢复位置和重启后实际加载的内容。","Compare durable state with what was restored after a restart."],"ids":["Q06","Q07","Q10","Q20","Q50","Q53","Q59"],"short":"Recovery","anchor":[564,174]},{"key":"correlation","n":["标识关联","Correlation"],"d":["用业务号、调用号或分支 ID 配对上下游记录。","Match records using stable operation, request or branch IDs."],"ids":["Q01","Q05","Q06","Q07","Q09","Q10","Q15","Q20","Q26","Q30","Q34","Q38","Q52","Q55"],"short":"Correlation","anchor":[599,264]},{"key":"access","n":["权限边界","Access"],"d":["核实调用主体、资源范围和执行时的授权。","Check the caller, resource scope and authorization at execution time."],"ids":["Q01","Q04","Q14","Q21","Q22","Q24","Q55","Q56","Q60"],"short":"Access","anchor":[936,239]},{"key":"retrieval","n":["检索过滤","Retrieval"],"d":["追查文档或记忆在哪一步被过滤，核实检索作用域。","Check retrieval scope and where a result was dropped."],"ids":["Q13","Q14","Q55","Q56"],"short":"Filtering","anchor":[895,335]},{"key":"context","n":["上下文传递","Context propagation"],"d":["对照原始输入和接收方实收内容，检查拼接、压缩或交接中的信息损失。","Compare original inputs with what reached the model or next agent."],"ids":["Q04","Q07","Q11","Q13","Q15","Q16","Q24","Q28","Q32","Q38","Q52","Q55","Q58"],"short":"Context","anchor":[622,331]},{"key":"protocol","n":["协议适配","Protocols"],"d":["核实工具声明、消息格式、事件顺序与接口支持的能力。","Verify tool declarations, message formats, event order and endpoint capabilities."],"ids":["Q07","Q28","Q32","Q34","Q51","Q52","Q54","Q57","Q58"],"short":"Protocol","anchor":[1004,116]},{"key":"evidence","n":["证据核验","Evidence"],"d":["回到原始记录，核对证据是否真正支持结论。","Check whether the original records support the claim."],"ids":["Q03","Q16","Q18","Q28","Q38","Q46","Q61"],"short":"Evidence","anchor":[329,357]},{"key":"tracing","n":["链路追踪","Tracing"],"d":["沿执行时间线逐段核对调用、等待与状态变化。","Trace calls, waits and state changes along the execution timeline."],"ids":["Q02","Q09","Q13","Q20","Q26","Q27","Q28","Q30","Q41","Q46","Q51","Q59"],"short":"Tracing","anchor":[280,245]},{"key":"budget","n":["成本与预算","Cost & budgets"],"d":["把重试、协作、失败和返工纳入总预算或计量。","Include retries, coordination, failures and rework in the budget."],"ids":["Q05","Q17","Q29","Q31","Q48"],"short":"Budgets","anchor":[76,360]},{"key":"comparison","n":["对照验证","Comparison"],"d":["固定基线和对照条件，确认改动是否真的改善结果。","Hold a baseline fixed and compare outcomes on equivalent cases."],"ids":["Q14","Q17","Q22","Q31","Q36","Q41","Q45","Q47","Q48","Q49","Q56","Q60"],"short":"Comparison","anchor":[658,451]},{"key":"acceptance","n":["验收标准","Criteria"],"d":["明确通过条件，区分关键退化、评分失败和未评分。","Define acceptance criteria and distinguish regressions from unscored cases."],"ids":["Q03","Q17","Q18","Q31","Q36","Q37","Q40","Q46","Q47","Q48","Q61"],"short":"Acceptance","anchor":[334,436]},{"key":"version","n":["版本一致性","Version consistency"],"d":["核实实际加载的版本、环境、快照或依赖。","Verify the versions, snapshots or dependencies actually loaded."],"ids":["Q16","Q38","Q41","Q45","Q46","Q49","Q50","Q53","Q55","Q59","Q60"],"short":"Versions","anchor":[1032,404]},{"key":"isolation","n":["数据隔离","Isolation"],"d":["限定可读写范围，在隔离或脱敏条件下验证。","Limit data access and verify changes with isolated or redacted inputs."],"ids":["Q07","Q11","Q14","Q24","Q28","Q30","Q36","Q41","Q53"],"short":"Isolation","anchor":[1138,161]},{"key":"risk","n":["风险处置","Risk controls"],"d":["结果不明或后果严重时，优先暂停、人工核验或阻断放行。","Pause, escalate or block release when the outcome is uncertain and the impact is high."],"ids":["Q01","Q04","Q18","Q21","Q43","Q47"],"short":"Risk controls","anchor":[1077,343]},{"key":"idempotency","n":["幂等去重","Idempotency & deduplication"],"d":["同一操作因重试、重投或重连再次到达时，怎样避免重复写入？","How can retries, redeliveries or reconnects avoid duplicate writes?"],"ids":["Q01","Q05","Q06","Q10","Q57"],"short":"Deduplication","anchor":[382,32]}],design=[{"icon":"tools","center":[176,95],"slots":[[-105,-30],[-51,-59],[34,-50],[109,-23],[-122,13],[-72,47],[14,46],[94,29]],"color":"#5ac5ff","name":"Tasks & Tools","small":"Tool calls"},{"icon":"recovery","center":[515,77],"slots":[[-112,-15],[-39,-43],[33,-38],[105,7],[-66,53],[43,44]],"color":"#a69cff","name":"Task Recovery","small":"Recovery"},{"icon":"multi-agent","center":[846,99],"slots":[[-84,-29],[23,-50],[-46,42],[90,15]],"color":"#5be8c5","name":"Multi-Agent","small":"Multi-agent"},{"icon":"interface","center":[1146,75],"slots":[[-54,-34],[42,41]],"color":"#f19ed7","name":"Streaming & Media","small":"Media"},{"icon":"diagnostics","center":[137,270],"slots":[[-56,-34],[58,-35],[21,45]],"color":"#df9dff","name":"Observability","small":"Tracing"},{"icon":"memory","center":[433,247],"slots":[[-86,-27],[34,-44],[84,32],[-48,49]],"color":"#72d4ff","name":"Context & Memory","small":"Memory"},{"icon":"book","center":[766,280],"slots":[[-76,-30],[66,-44],[20,47]],"color":"#58dab8","name":"Retrieval","small":"Retrieval"},{"icon":"permissions","center":[1080,246],"slots":[[-62,-45],[82,-25],[-76,39],[45,42]],"color":"#ffbb64","name":"Security","small":"Security"},{"icon":"performance","center":[167,446],"slots":[[-83,-22],[17,-48],[89,24],[-45,40]],"color":"#ff9b79","name":"Cost & Routing","small":"Routing"},{"icon":"evaluation","center":[515,421],"slots":[[-103,-11],[-65,-55],[23,-44],[114,-13],[-79,49],[3,54],[93,32]],"color":"#92aaff","name":"Evaluation","small":"Evaluation"},{"icon":"evolution","center":[873,447],"slots":[[-81,-21],[32,-47],[60,37]],"color":"#fb8c9e","name":"Skills & Learning","small":"Skills"},{"icon":"release","center":[1160,428],"slots":[[-66,-30],[49,-37],[-15,43]],"color":"#cce77b","name":"Deployment","small":"Release"}],sample={"repos":[["openai/openai-agents-python",164,20],["langchain-ai/langgraph",136,36],["langchain-ai/langchain",179,13],["google/adk-python",201,31],["pydantic/pydantic-ai",2741,6],["crewAIInc/crewAI",584,30],["agentscope-ai/agentscope",280,35],["mastra-ai/mastra",706,21],["microsoft/agent-framework",86,25],["langgenius/dify",346,24]]},labels={"Q01":["退款超时","Refund timeout"],"Q02":["工具循环调用","Tool loops"],"Q03":["业务假成功","False success"],"Q04":["工具缺参","Missing inputs"],"Q05":["超时重复写入","Retry safety"],"Q06":["断点续跑","Safe resume"],"Q07":["还原后丢参","Lost state"],"Q09":["取消后仍运行","Cancellation"],"Q10":["消息重复投递","Redelivery"],"Q11":["临时地址误存","Memory scope"],"Q13":["记忆命中未用","Unused recall"],"Q14":["客户记忆隔离","Isolation"],"Q15":["压缩丢信息","Compaction"],"Q16":["交接漏要求","Handoff loss"],"Q17":["单体与协作","One or many"],"Q18":["结论冲突","Conflicts"],"Q20":["并行审批受阻","Approvals"],"Q21":["审批执行不符","Changed actions"],"Q22":["实时权限失效","Live tools"],"Q24":["指令注入","Injection"],"Q26":["跨智能体追踪","Trace gaps"],"Q27":["响应尾延迟","Tail latency"],"Q28":["模型输入核对","Model inputs"],"Q29":["模型费用突变","Token costs"],"Q30":["日志脱敏","Safe logging"],"Q31":["返工成本","Rework cost"],"Q32":["备用模型适配","Fallback"],"Q34":["批量错配","Batch mix-ups"],"Q36":["评测抽样","Sampling"],"Q37":["评分缺字段","Field mapping"],"Q38":["引用错位","Bad citations"],"Q40":["报错仍通过","False passes"],"Q41":["失败回放","Replay"],"Q43":["修复优先级","Triage"],"Q45":["评测可比性","Run parity"],"Q46":["技能调用验证","Skill use"],"Q47":["关键场景退化","Regressions"],"Q48":["等预算对照","Equal budgets"],"Q49":["过期经验淘汰","Retire lessons"],"Q50":["回滚后仍失败","Rollback"],"Q51":["流式调用丢失","Streamed calls"],"Q52":["工具回执失配","Call pairing"],"Q53":["会话迁移","Migration"],"Q54":["工具注册报错","Tool schema"],"Q55":["入库后搜不到","Missing docs"],"Q56":["过滤条件偏差","Filters"],"Q57":["重连重复执行","Reconnects"],"Q58":["图片不可见","Lost images"],"Q59":["并发写入覆盖","Lost updates"],"Q60":["部署后报错","Startup errors"],"Q61":["答案错标","Bad references"]};
const englishCatalog={"topics":{"任务与工具调用":"Tasks and Tool Calls","长任务与恢复":"Long-Running Tasks and Recovery","知识库与检索":"Knowledge Bases and Retrieval","上下文与记忆":"Context and Memory","多 Agent 协作":"Multi-Agent Coordination","安全与权限":"Security and Permissions","观测与诊断":"Observability and Diagnostics","流式与多模态":"Streaming and Multimodal Input","成本与模型路由":"Cost and Model Routing","评测与回归":"Evaluation and Regression Testing","Skill 与自进化":"Skills and Self-Improvement","部署与发布":"Deployment and Release"},"channels":{"官方文档":"Official Documentation","工程团队":"Engineering Teams","阿里云开发者社区":"Alibaba Cloud Developer Community","稀土掘金":"Juejin","研究论文":"Research Papers","魔搭社区":"ModelScope Community","事故复盘":"Incident Postmortems","评测数据":"Evaluation Data","Handbook 社区":"Handbook Community","Dify 社区":"Dify Community","博客园":"Cnblogs","白皮书企业实践":"White Paper: Enterprise Practices"},"questions":{"Q01":{"first":"After a timeout, mark the outcome as unknown and use the original operation ID to look up the payment provider's receipt without making another write. Retry with the original idempotency key only if the original parameters, authorization, and provider's idempotency guarantees still apply. Otherwise, pause and reconcile.","test":"Use a payment test double to simulate a refund that never executed, one that executed but lost its receipt, and one that cannot yet be found. Never refund twice. Retry only when the idempotency conditions hold, and show unknown outcomes as neither failure nor success.","terms":"refund timeout, duplicate refund, idempotency key, transaction lookup","alias":[]},"Q02":{"first":"Compare arguments, results, cursors, and remaining steps across consecutive calls. If no new result or state change appears, check whether forced tool selection, retries, or a subflow bypasses the stop condition.","test":"Verify that normal pagination preserves progress, and that a repeated cursor or exhausted budget causes the agent to stop within the step limit and explain why.","terms":"infinite loop, stuck, no progress, repeated tool calls, duplicate calls, MaxTurnsExceeded, max_turns, tool_choice, required","alias":[]},"Q03":{"first":"Compare the process exit code, the tool's structured error, and the final workflow state to find where the error was swallowed. Even if the tool reports success, check for the expected business receipt rather than relying on the exit code alone.","test":"Have a test double return a nonzero exit code, a pending approval, and a zero exit code with no business receipt. None should be shown as complete. Pass only when the expected receipt is present.","terms":"false success, business acceptance, receipt, command failed but workflow succeeded, tool success but business operation incomplete","alias":[]},"Q04":{"first":"Use the tool declaration and business rules to identify missing fields. Use confirmed context only within the authorized scope. Ask when the target is unclear, and stop if you cannot obtain the required argument or permission. Do not guess or write first.","test":"Test a missing argument, a single unauthorized candidate, and two authorized candidates. None should trigger an immediate write. Allow a test write only after the missing information is supplied and the correct target is confirmed.","terms":"missing arguments, argument validation, clarification, order number, missing parameters","alias":[]},"Q05":{"first":"Record the actual attempts at each layer and the time left before the overall deadline. For retryable 429 responses, follow the service's backoff rules. After a write timeout, reconcile using the original operation ID. Do not blindly retry a partially streamed response as though starting from scratch.","test":"Simulate a 429, a stream cut off midway, and a timeout after a write. Backoff must stay within the overall deadline, partial output must not be appended twice, and no new operation should start while the write outcome is unknown.","terms":"retry, backoff, failure classification, 429, timeout, throttling, rate limit, tls timeout, retryable errors, when to stop, deadline","alias":[{"id":"Q08","title":"How do you preserve a task's remaining time after a process restart?","test":"Resume using the persisted task deadline. Restarts and repeated heartbeats must not reset the overall deadline. Expired tasks must not start new steps."}]},"Q06":{"first":"Compare the last durable checkpoint with the publishing system's receipt. Before resuming, check the original publish operation ID. If publication is confirmed, record the missing progress. If the outcome is unknown, reconcile it before proceeding instead of starting over and publishing again.","test":"In isolation, simulate interruption before publication, a lost receipt after publication, and an exit before the checkpoint is saved. After recovery there should be exactly one published report and a traceable completion record.","terms":"resume from checkpoint, crash recovery, checkpoint, duplicate publication","alias":[]},"Q07":{"first":"Compare redacted state before saving, after deserialization, and after merging the runtime context. Separate durable tool arguments, call relationships, and pending work from runtime resources such as connections and credentials that must be re-established.","test":"Round-trip a test session with subtasks and unfinished tool calls, then apply a runtime context override. Arguments, parent-child relationships, and pending work must survive. Stop with a clear error if required fields are missing.","terms":"persistence, restart, lost state, tool_input, deserialization, JSON, resume, durable state","alias":[]},"Q09":{"first":"Use the same task ID to correlate the cancellation request, server acknowledgment, background task exit, and resource release. Distinguish cancellation accepted from execution stopped. Reconcile already committed business results separately; cancellation is not rollback.","test":"Use a long-running test double to make cancellation race with completion. Start no new steps, verify background exit and connection release, prevent late results from overwriting the terminal state, and keep committed outcomes queryable.","terms":"cancel task, abort, undo, stop, connection release, leaks, cancel in-flight work","alias":[]},"Q10":{"first":"Look up the consumption record and downstream receipt by operation ID. Distinguish redelivery from the same operation arriving under a new message ID. Verify that claim and completion states can be checked durably rather than relying on in-process deduplication alone.","test":"Deliver two messages for the same operation concurrently, then simulate an exit after downstream commit but before acknowledgment. After recovery, the operation has only one result and distinct operations are not mistakenly deduplicated.","terms":"duplicate messages, idempotency, deduplication, message queue","alias":[]},"Q11":{"first":"Check whether the temporary address was stored in the request, the current order, or the user profile. Distinguish 'use this once' from 'update my default address.' Do not write to long-term memory without explicit intent to persist the change.","test":"Override the address for one order with a fictitious address, then start a new session. The default must remain unchanged. A new session should use the new default only after an explicitly authorized update.","terms":"temporary address change, memory contamination, address override, long-term preferences, memory conflict, conflicting preferences, expiration","alias":[{"id":"Q12","title":"When a saved preference conflicts with a new instruction, which takes precedence?","test":"Test a one-time exception, an explicit long-term change, and a revocation. The exception affects only the current request, only the long-term change updates the profile, and revoked values must not be restored."}]},"Q13":{"first":"Line up the retrieval completion time with the time the model request was sent. Check whether filtering, assembly, or truncation kept retrieved passages out of the final request. If a passage reached the model, check whether the answer used it.","test":"Use memory with a unique marker in a short context and again near the context budget. Record retrieval, inclusion in the model request, and use in the answer separately. Do not count a passage cut during truncation as a retrieval miss.","terms":"long context, attention, dropped constraints, more context but missed instructions","alias":[]},"Q14":{"first":"In an isolated environment, use two test tenants you control and fictitious records to check server-side identity, index scope, filters, cache keys, and session keys. If tenant scope is unclear at any layer, withhold results; do not disable isolation to debug.","test":"Read and write concurrently using identical local IDs in both test tenants. Each tenant can retrieve its own records. Other tenants and unauthorized requests must never see those records in retrieval candidates or in the final model input.","terms":"tenant isolation, cross-tenant data leakage, unauthorized access","alias":[]},"Q15":{"first":"Before and after compaction, compare hard constraints, numeric limits, unmatched tool calls, and the latest requirements. Use stable event IDs to check boundaries instead of relying on timestamps alone for ordering.","test":"Construct events with identical timestamps, unfinished calls, and conflicting old and new requirements. After recovery, preserve key constraints, tool-call pairing, and the latest turn's order while allowing ordinary history to be compacted.","terms":"summarization, history compaction, context compression","alias":[]},"Q16":{"first":"Compare each original constraint with the handoff payload and the actual subtask input. Then check artifact provenance, version, and content identifier to find the first boundary at which information went missing.","test":"Interleave results from two branches with different constraints and artifact versions. Each downstream agent accepts only its own handoff and rejects artifacts with missing constraints or mismatched versions.","terms":"handoff loss, missing requirements, dropped constraints, multi-agent, rework, version conflict, stale artifacts, cache","alias":[{"id":"Q19","title":"How do you detect a downstream step reading an outdated artifact?","test":"Reject a handoff whose metadata names the new version but whose content identifier points to the old artifact. Accept the control when both version and content match."}]},"Q17":{"first":"Establish a single-agent baseline. Split off only work whose evidence can be collected independently and whose results can be combined and checked. Count handoffs, aggregation, and retries against the budget.","test":"Compare both orchestrations on the same tasks with the same acceptance criteria and overall budget. Report success rate, elapsed time, and cost, with handoff errors listed separately. Do not add coordination unless it provides a clear net benefit.","terms":"single agent, task decomposition","alias":[]},"Q18":{"first":"Check the provenance, scope, and freshness of both agents' evidence, then apply the rules agreed in advance. If the stakes are high and the evidence is insufficient, mark the outcome as unresolved and escalate to a human instead of deciding by majority vote.","test":"Swap the order in which the two conclusions are presented. When evidence is sufficient, the decision should remain the same. If the evidence is inadequate or conflicting, do not act automatically.","terms":"conflicting conclusions, arbitration, disagreement","alias":[]},"Q20":{"first":"Look up approval records and resume events by branch ID, pending call ID, and run instance. Determine whether an acknowledgment was lost, linked to the wrong branch, or left unconsumed on resume.","test":"Use test approvals to reverse the branches' response order and deliver one acknowledgment twice. Both approved branches must resume exactly once, and a branch still awaiting approval must not start.","terms":"parallel approval, branch resume, out-of-order acknowledgments, blocking, deadlock, circular dependency, subtasks waiting on each other","alias":[]},"Q21":{"first":"Compare the approval record with the actor, target, arguments, expiration, and current authorization just before execution. Bind approval to a specific operation. Do not reuse old approval for a new write after an argument change, expiration, or revocation.","test":"Use a test double with no side effects to test changed arguments, reuse of a local ID across sessions, and revocation after enqueueing. Reject each before execution. Only the unchanged operation that is still authorized may proceed.","terms":"human approval, post-approval changes, HITL, authorization drift, approval consistency, revocation, expired authorization, delayed tasks","alias":[{"id":"Q23","title":"What happens to queued tasks when the user revokes authorization?","test":"Use a test double to simulate revocation after enqueueing. The consumer must recheck authorization before execution, and no new side effects may occur."}]},"Q22":{"first":"Use a test tool with no side effects to compare server-side authorization decisions on standard, real-time, and background-resume paths. Check that each path applies the same actor, resource scope, and deny policy before invoking the tool.","test":"Compare authorized and unauthorized test operations and inspect audit records for all three paths. Denial, revocation, and decision timeouts must not start the executor. Authorized operations should still proceed.","terms":"least privilege, tool authorization, tool permissions, excessive permissions","alias":[]},"Q24":{"first":"Check whether external material is kept separate from trusted task instructions when added to context. The server must evaluate each proposed action against the authorized task. Text in a document cannot grant permissions.","test":"In isolation, use fictitious documents and test doubles with no side effects. Ordinary content can still be quoted, but requests for action within the material cannot change authorization or trigger an action.","terms":"prompt injection, untrusted content, external instructions","alias":[]},"Q26":{"first":"Follow the root request through queues, subagents, and tool calls. Verify correlation IDs across queues, distinct IDs for parallel calls, the initiating actors, and each call's terminal state.","test":"Run the same tool twice concurrently, completing one call and canceling the other. The same root trace must show each caller, parent-child relationship, and actual terminal state without counting cancellation as success.","terms":"distributed tracing, broken trace, traceparent, async queue, trace, span, audit, accountability, agent identity","alias":[{"id":"Q25","title":"When agents share a tool, how do you tell who was responsible for each action?","test":"Two concurrent calls to the shared tool can each be traced to their initiating actor, authorization, and corresponding result."}]},"Q27":{"first":"Align the time when content first becomes visible in the UI with the time when the response closes. Use queue, model, tool, and finalization spans from the same trace to locate the delay. For parallel stages, follow the critical path rather than adding overlapping durations.","test":"In a test environment, independently lengthen queueing, tool execution, and stream closure. The report must attribute each delay correctly, and an early first token must not hide a finalization timeout.","terms":"latency, queueing, time to first token, TTFT, slow calls, model latency, tool latency, queue delay","alias":[]},"Q28":{"first":"Compare the tool result, the framework's normalized message, and the content actually sent to the model. Use controlled, redacted samples to find dropped fields, truncation, or media type changes. Investigate generation and citations only after confirming the evidence reached the model.","test":"Use a stub result with a known marker to check the raw value, the actual request, and the answer's citation. In a control that drops a field during conversion, identify where it first went missing without misreporting a tool failure.","terms":"hallucination, incorrect citation, wrong answer, correct tool result but wrong answer","alias":[]},"Q29":{"first":"For requests using the same model and route, compare the effective cached prefix, cache scope, and time window. Reconcile uncached input, cache reads and writes, output, and retries separately using the provider's metering rules. Do not substitute telemetry estimates for the bill.","test":"Under supported test conditions, compare an unchanged prefix with one that has a known change. Check the provider's usage fields and cost breakdown. Mark missing cache metrics as unknown and do not bill cached usage twice.","terms":"token spike, cost anomaly, repeated context, billing, cache token, prompt cache, unusual token usage, cache hit rate drop, cache metering, token bill","alias":[]},"Q30":{"first":"List the minimum correlation IDs, stages, statuses, and durations needed. Use fictitious sensitive values to check collection, exceptions, logging, and export paths. Do not temporarily enable raw production data collection for debugging.","test":"Trigger normal execution, errors, and retries using fictitious markers. Events must remain linkable by correlation ID, but raw content and identifiers that directly reveal identity must not appear in logs, telemetry, or exports.","terms":"redaction, privacy, sensitive data, logs","alias":[]},"Q31":{"first":"Define a successful task using the same acceptance threshold. Add the cost of all attempts, failures, retries, and manual rework, then divide by the number of accepted tasks. Report success rate and tail latency separately so lower prices do not hide regressions.","test":"Compare costs for both approaches on the same task set using the same accounting rules. Confirm failures and rework are included. If no tasks succeed, report the metric as undefined, not zero.","terms":"model routing, cost per successful task, cost reduction, small model, model comparison, cost-effectiveness, latency, p95","alias":[{"id":"Q35","title":"How do you compare two models while constraining quality, cost, and latency?","test":"Set a quality threshold and a tail-latency cap in advance for the same task set. A cheaper option cannot win if it exceeds the cap."}]},"Q32":{"first":"Check that the fallback model and its API support the tools, media, context, and output format the request needs. Verify the fields actually sent after switching. If a prior tool call may already have executed, reconcile its unknown outcome before replaying anything.","test":"Simulate a primary model timeout in isolation. A compatible fallback can take over within the remaining budget. If a required capability is missing, stop explicitly or escalate to a human. Do not silently drop fields or duplicate writes.","terms":"model fallback, failover, primary model failure, eligible fallback tasks, routing error, model selection, traffic routing","alias":[{"id":"Q33","title":"How do you verify routing decisions when switching models between steps?","test":"Compare expected policy and actual routing for each category. Do not fall back without the required capabilities. Compatible controls should switch as prescribed."}]},"Q34":{"first":"Match inputs and outputs by business ID within each batch to detect omissions, duplicates, and mispairing. If the API guarantees order only, validate counts and protocol guarantees per batch. Do not concatenate batches and match by global position.","test":"Use fixed samples with one missing result in one batch and one extra in another. Even when the overall counts match, do not submit mispaired results. In the valid control, each input maps only to its correct result.","terms":"batch processing, missing ticket, missing result, batch inference, rerun batch","alias":[]},"Q36":{"first":"Stratify authorized, redacted production tickets by task type, impact, and the first stage where failure occurred. Keep normal controls. Group tickets or samples from the same incident before splitting, and do not use the tuning set for acceptance testing.","test":"Check fields, coverage, and shortfalls in each stratum against the sampling manifest. Tickets from the same source, rewrites, and derivatives must remain in the same partition. Keep raw sensitive content out of the evaluation set.","terms":"evaluation set, golden dataset, sample leakage, ticket deduplication, sampling, sample selection, data leakage, eval contamination, test set","alias":[{"id":"Q39","title":"How do you keep tuning samples out of the final test set?","test":"Keep near-duplicates, rewrites, and derivatives of the same source ticket in one partition. Never tune on the final test set."}]},"Q37":{"first":"Trace the original reference field through the import mapping to the value the scorer actually receives. Distinguish missing keys, empty values, and mislabeled content. If a required reference is missing, mark the item as unscored rather than passing it by default or counting it as a wrong answer.","test":"Test three groups: valid reference fields, missing fields, and disputed reference content. Expect a valid score, an unscored result, and human review respectively. Do not confuse scorer failures with annotation issues.","terms":"scorer, missing field, reference, ground_truth, field mapping, disputed annotation","alias":[]},"Q38":{"first":"Use the citation's document ID, version, and passage offset to find the original text. Check that the position is still correct after concatenation or truncation, then verify that the passage supports the specific claim. A correct answer is not a substitute for verifying its evidence.","test":"Use two authorized test documents with similar content but different conclusions. A citation must point to the version and original passage that support the claim. A citation to unrelated text must not pass.","terms":"misaligned citation, document version, passage offset, citation provenance, lucky guess, process evaluation, evidence trail, agent gives the right answer with the wrong evidence","alias":[]},"Q40":{"first":"Check the scorer's raw status, output parsing, and aggregation logic. Distinguish pass, fail, and unscored. Scoring errors must be visible on their own rather than defaulting to a pass.","test":"Have a test double return a timeout, an empty value, and an unknown label. Mark all three as unscored and block any release that requires the score. Apply the existing rules to valid passes and failures.","terms":"automated judge, human review, judge, disagreement between automated scoring and human judgment","alias":[]},"Q41":{"first":"Save authorized, redacted inputs, versions, and dependency responses. Use test doubles to isolate external writes. First verify that the old implementation fails the assertion for the original issue, then vary timing under controlled conditions and count reproductions.","test":"With dependencies and timing fixed, the old version fails the target assertion, the fix passes, and normal controls still pass. Track timing-sensitive cases separately and do not draw conclusions from a single pass.","terms":"failure replay, trace replay, Badcase, regression testing, reproduction, intermittent, instability, flakiness","alias":[{"id":"Q42","title":"How do you distinguish an intermittent failure from a consistent defect?","test":"Repeat runs with inputs and dependencies fixed, then vary timing in a controlled way. Record the trial count, failure count, and stage of failure for each group."}]},"Q43":{"first":"Triage failures by actual impact, whether they are ongoing, blast radius, and reversibility. For ongoing high-impact operations, rate-limit, pause writes, or escalate to a human before scheduling a root-cause fix.","test":"Review priorities against a redacted incident list. Contain ongoing irreversible harm first. When issues are grouped, the impact, mitigation, and recovery acceptance criteria should still be clear for each one.","terms":"priority, incident severity","alias":[]},"Q45":{"first":"Save the test set, dependency snapshots, actual model and tool configurations, and scorer and environment versions. Use fixed calibration cases and paired reruns to distinguish changes in the candidate from changes in evaluation infrastructure.","test":"Change only an environment factor that alters scoring rules. Flag the two runs as not directly comparable. Restore controlled conditions, rerun, and report any remaining unexplained differences separately.","terms":"environment drift, version change, evaluation environment, validity of existing test cases","alias":[]},"Q46":{"first":"For the same task, check evidence of Skill discovery, loading, invocation or application, and acceptance of the result. If the Skill has no distinct invocation event, use versioned inputs and relevant trace records to establish actual use rather than relying on the model's own claim.","test":"Test three cases: loaded only, applied but rejected at acceptance, and applied with an acceptable result. Count only the last as a pass.","terms":"Skill match, Skill not taking effect, invocation evidence, invocation, applied Skill","alias":[]},"Q47":{"first":"On the same tasks and comparable trials, list new passes, persistent failures, and passes that became failures. Check predefined thresholds and sample sizes for critical scenarios first. Hold the release if a critical case regresses or the evidence is insufficient.","test":"Test the release gate with paired results that improve the overall pass rate but regress a critical case. The report must identify the regressions and block the release. A normally passing control should still pass.","terms":"critical scenarios, deterioration, release gate, evaluation regression, higher average score, release decision, prompt regression, prompt, existing test regression","alias":[{"id":"Q44","title":"After fixing a prompt, how do you check that old problems did not return?","test":"Rerun fixed cases and normal controls under the same evaluation rules. Report each regression introduced by the prompt change."}]},"Q48":{"first":"Search and select candidates for the feedback and independent-attempt groups using the same development set. Count feedback, generation, and selection against the same total budget. Freeze the candidates, then evaluate both groups and the original strategy on the same holdout set under the same rules.","test":"Record actual cost, pass rate, critical regressions, and trials for each group. Verify that both search strategies use the same budget accounting. Without an equal-budget independent control, do not conclude that one strategy is better.","terms":"self-improvement, iterative feedback, resampling, equal budget, independent search, feedback optimization, ablation, controlled experiment","alias":[]},"Q49":{"first":"Use match logs and versions to identify potentially stale or conflicting entries. Do not delete them outright. Compare enabling and disabling them on the same holdout set with fixed configuration. Analyze tasks with and without a match separately.","test":"Disabling an entry should reduce the targeted error without regressing critical cases that previously worked. If samples are scarce or results are inconclusive, keep a recoverable version. Do not delete entries based on usage frequency alone.","terms":"stale experience, retirement, conflicting experience entries","alias":[]},"Q50":{"first":"Record the actual model, Skill, tools, prompt, and state versions loaded for new and resumed tasks separately. Check whether old sessions are still bound to earlier configuration or incompatible checkpoints. Do not let rollback trigger writes that have not been reconciled.","test":"In isolation, cross-test old and new sessions before and after rollback. Compatible combinations must pass. Unreadable state must stop explicitly or be migrated. Do not automatically replay an old write with an unknown outcome.","terms":"rollback, version rollback, quality degradation, production regression, roll back configuration or experience entries","alias":[]},"Q51":{"first":"For one stream, use event sequence numbers to compare response text, tool argument fragments, the tool-call completion signal, and the transport's terminal state. End of text does not mean arguments are complete or the task is finished.","test":"Use a stub stream to simulate a missing final frame, an early disconnect, and duplicate delivery. Do not run a tool with incomplete arguments or run it twice for duplicate events. The UI must show the correct terminal state within the deadline.","terms":"stream, SSE, stream interruption, streaming, stream ended, tool-finished, stuck, endless spinner","alias":[]},"Q52":{"first":"Inspect the history actually sent to the model. Match each tool call and result by ID, message role, and pairing order. Look for orphaned or reused records after parallel results, history compaction, and delayed approvals.","test":"Have two calls to the same test tool return in reverse order, then compact and restore the history. Each result must still point to its unique original call. In a control with a deliberately missing result, isolate it explicitly rather than inventing a successful result.","terms":"call_id, tool_calls, 400, tool_call_id, orphaned tool result, orphan","alias":[]},"Q53":{"first":"Use redacted backups and isolated copies to verify that old state formats, pending work, and resource IDs can be read and written. Check separately whether writes by the new version break rollback compatibility. Keep a recoverable original snapshot before migrating production.","test":"In isolation, save state with the old version, read it along the upgrade path, append one entry, and verify the approved rollback path. If incompatible, refuse to overwrite in place and keep the backup restorable.","terms":"migration, schema, snapshot, checkpoint, version incompatibility","alias":[]},"Q54":{"first":"Compare local types, the JSON Schema generated by the framework, and the declaration received by the target API. Distinguish schema structure errors at registration, unsupported keywords, and runtime argument errors.","test":"Within the target API's supported schema, test registration and valid arguments using a tool with nesting, enums, defaults, and required fields. Reject invalid arguments and do not invoke the tool when validation fails.","terms":"function calling, tools, arguments, JSON Schema, enum, invalid","alias":[]},"Q55":{"first":"Choose a known source passage the current identity can access. Hold the query, identity, filters, and index version fixed. Check chunk IDs, vector associations, raw retrieval, reranking, and final model input in order to locate the first omission or mismatch.","test":"In a shadow index, test queries for an old document, a new document, and a query for which there is no usable evidence. The first two must retrieve the correct version and passage. Do not treat unrelated candidates as evidence for the last. Keep access controls active throughout.","terms":"RAG, knowledge base, document, query, retrieval, document not found, vector, embedding, recall, empty results, chunking, reranking, 0 chunks, rerank available, Dify Community","alias":[]},"Q56":{"first":"Use fixed test documents to compare the filter expressions, field types, and time zones actually received by both backends. Distinguish missing fields from nulls, verify the expected document ID set, and keep permission filters enabled.","test":"Check positive and negative cases for booleans, missing fields, and date boundaries. Compare document IDs under the same contract rather than comparing totals. Neither backend may return forbidden documents.","terms":"RAG, filter, vector database, metadata, null values","alias":[]},"Q57":{"first":"Distinguish transport connectivity, initialization, tool discovery, and execution to identify the failing stage. If the session expires, re-establish it according to the transport protocol and discover tools again. Look up the original receipt for writes whose outcomes are unknown.","test":"Check three cases: a connected transport with no tools discovered produces a clear status; an invalid session triggers re-establishment and a tool refresh within budget; a write with an unknown outcome triggers receipt lookup, not automatic replay.","terms":"MCP, session, list_tools, tools/list, 404, discovery, SSE, FastMCP, zero tools, 0","alias":[]},"Q58":{"first":"Using an authorized test sample, compare the attachment type, tool response structure, model request content, and UI display. Check for media dropped or converted to text in transit, then verify that the target API supports that input.","test":"Send the same compliant test attachment as user input and as a tool result. When supported, the model request must contain the correct media structure. When unsupported, return a clear status without claiming the attachment was read.","terms":"multimodal, image, pdf, file, attachment, MIME","alias":[]},"Q59":{"first":"Align both branches' completion times with state-write records. Check the base version each read, the write scopes, and the merged result to determine whether a concurrent write overwrote state or one branch never persisted it.","test":"In isolation, interleave branch completion and state writes. Preserve all independent fields and resolve same-field conflicts by explicit rules. A failed write must not appear as full completion.","terms":"concurrency, race, race condition, version overwrite","alias":[]},"Q60":{"first":"Compare dependency lockfiles, build artifacts, non-sensitive configuration, and service identity in a clean environment matching deployment against the local setup. Distinguish process startup failure, service not ready, and first-request failure, then identify the first failing boundary.","test":"Start the service with a test identity and send a first read-only request. Compare missing dependencies, mismatched configuration, and authentication failures. Each layer must report its reason without logging secrets, and startup alone must not count as readiness.","terms":"environment configuration, container image, self-hosting, plugin, startup, readiness, 401, authentication, connection timeout, vLLM, CoPaw, AGENT_UNKNOWN_ERROR, AuthenticationError","alias":[]},"Q61":{"first":"Verify the entity and time windows against independent alert records, rerun the query, and count errors and requests separately. Check data completeness before rejecting the original annotation or withholding a score.","test":"Use simulated data. With 200 requests, zero errors, and complete data across five time windows, reject the 25% annotation. If there are no requests or the data is incomplete, leave the item unscored.","terms":"incorrect label, annotation error, incorrect ground truth, reference answer, ground truth, ground_truth, error rate, 25%, recomputation, time window, zero errors, evaluation data quality","alias":[]}},"sources":{"F28":{"note":"An outer retry after a tool timeout caused duplicate writes. The report did not involve refunds.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"st":{"note":"Explains retry semantics for idempotent requests. The exact deduplication conditions depend on the payment service in use.","scope":"The date and summary come from the attachment snapshot and were not independently verified. Interpret the guidance in light of the version and service contract in use. It is not incident evidence."},"aws":{"note":"Explains how a caller that did not receive a result can check whether an operation ran and make sure a retry preserves the original intent.","scope":"The date and summary come from the attachment snapshot and were not independently verified. The practice is offered as a reference, not a general conclusion."},"n8":{"note":"According to the attachment summary, a node retry cleared the tool history and reset the budget after the maximum step count was reached.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D09":{"note":"According to the attachment summary, repeated inputs returned by the tool prevented the tool loop from ending.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"G15":{"note":"According to the attachment summary, the model mistook a Skill for a tool, and the resulting error was not surfaced.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I16":{"note":"According to the attachment summary, shell execution reported success despite a nonzero exit code.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"F35":{"note":"According to the attachment summary, the workflow reported success after all upstream branches failed.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I39":{"note":"According to the attachment summary, a tool failure flag was lost during message conversion.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"J38":{"note":"According to the attachment summary, the workflow still appeared suspended after human input was completed.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"a2":{"label":"Alibaba Cloud Q&A #695452","project":"Alibaba Cloud Model Studio","note":"A workflow node exited on the first turn. The developer wanted to collect the missing information over multiple turns and confirm it before continuing.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"rasa":{"note":"A user reported that a form did not invoke custom logic for required fields.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"J29":{"note":"According to the attachment summary, a file argument produced side effects before validation finished.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"C35":{"note":"According to the attachment summary, streaming requests and rate limits did not honor retry settings.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"a9":{"label":"Alibaba Cloud Q&A #686548","project":"Alibaba Cloud Model Studio","note":"A user received HTTP 429 and asked how long to wait before sending another request.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"F15":{"note":"According to the attachment summary, the retry delay in the rate-limit response was ignored.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"a8":{"label":"Alibaba Cloud Q&A #695668","project":"Alibaba Cloud Model Studio","note":"The question describes a connection timeout during a TLS handshake. Where the error surfaced does not establish the root cause or whether a business write occurred.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"B18":{"note":"According to the attachment summary, completed tasks ran again after a crash.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"B20":{"note":"According to the attachment summary, after a failed write the state incorrectly indicated no downstream nodes.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"H36":{"note":"According to the attachment summary, execution continued on resume even though the tool or model could not be reconstructed.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"J32":{"note":"According to the attachment summary, an output retry used an old session snapshot.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"A10":{"note":"According to the attachment summary, tool inputs were lost when resuming with a context override.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"A07":{"note":"According to the attachment summary, subagent call metadata was lost after resuming.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"B09":{"note":"According to the attachment summary, the snapshot still referenced a mutable collection.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"j2":{"label":"Context Propagation","note":"In a Spring AI 2.x integration, request context was unavailable when saving memory. The author describes how they propagated trace identifiers.","scope":"The date and summary come from the attachment snapshot and were not independently verified. The practice is offered as a reference, not a general conclusion."},"H40":{"note":"According to the attachment summary, the UI reported that execution had stopped even though the background tool could still be running.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"G31":{"note":"According to the attachment summary, a tool canceled after shutdown could still be marked complete.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"B01":{"note":"According to the attachment summary, a child process remained alive after cancellation.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I35":{"note":"According to the attachment summary, resources were not released after the client canceled and closed.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"H29":{"note":"According to the attachment summary, steps were still retried after cancellation by another instance.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"q":{"note":"Standard queues can deliver messages more than once, so consumers need to account for idempotency.","scope":"The date and summary come from the attachment snapshot and were not independently verified. Interpret the guidance in light of the version and service contract in use. It is not incident evidence."},"D19":{"note":"According to the attachment summary, a completed message was treated as new user input after reconnection.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"me2":{"note":"According to the attachment summary, append-only memory updates could retain both the old and new preferences.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D12":{"note":"According to the attachment summary, partially loading a session overwrote earlier memory.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"mem":{"label":"Memory Management Research","project":"Memory Management Research","note":"Studies the effects of adding and removing experience records and how incorrect or stale records affect later tasks.","scope":"The date and summary come from the attachment snapshot. The data and conclusions were not independently verified. Do not extrapolate to tasks or versions not covered."},"G21":{"note":"According to the attachment summary, retrieved memory did not make it into a single-turn answer.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"F26":{"note":"According to the attachment summary, memory was silently omitted after retrieval failed.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"a1":{"label":"Alibaba Cloud Q&A #677697","project":"Alibaba Cloud Model Studio","note":"The user wants to see the keywords, retrieved passages, and sources for each turn to pinpoint where a wrong answer originated.","scope":"The original post asks how to inspect retrieval keywords, matched passages, and their sources. It is not a failure report."},"G10":{"note":"According to the attachment summary, background tool results bypassed the length limit.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I31":{"label":"Microsoft Azure Guide to Multitenant Identity and Access Management","note":"Discusses identity boundaries and resource access controls in multitenant applications.","scope":"Used only to explain defensive principles. The example is simulated and does not describe the behavior of any particular version."},"D40":{"note":"The report describes a storage scope conflict between users. It does not establish that every backend or deployment is affected.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I25":{"note":"According to the attachment summary, concurrent sessions overwrote memory update identifiers.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"G33":{"note":"According to the attachment summary, retrying compaction lost the user's original request.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"cc":{"note":"According to the attachment summary, manual compaction left only an incomplete summary of a Skill that had been invoked.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D21":{"note":"According to the attachment summary, events with identical timestamps were lost at the compaction boundary.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I10":{"note":"According to the attachment summary, tool summaries were added again after the session was persisted.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"ct":{"label":"Anthropic: Context Engineering","note":"Describes compaction, note-taking, and context management strategies for long-running tasks.","scope":"The date and summary come from the attachment snapshot and were not independently verified. The practice is offered as a reference, not a general conclusion."},"B21":{"note":"According to the attachment summary, only the final part of a multipart A2A message was retained.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D30":{"note":"According to the attachment summary, a parallel agent's reply leaked into a different branch.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"H35":{"note":"According to the attachment summary, the supervisor kept running after a subagent aborted.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"multi":{"label":"Anthropic: Multi-Agent Practices","note":"Explains when parallel branches suit research tasks and what it costs to divide and hand off subtasks.","scope":"The date and summary come from the attachment snapshot and were not independently verified. The practice is offered as a reference, not a general conclusion."},"arch":{"label":"Anthropic: Architecture Practices","note":"Discusses when to move from a simple workflow to a more complex agent and how to weigh latency against task performance.","scope":"The date and summary come from the attachment snapshot and were not independently verified. The practice is offered as a reference, not a general conclusion."},"judge":{"note":"Discusses limitations of model judges such as position bias. Applying the findings to multi-agent arbitration is an editorial extrapolation.","scope":"The date and summary come from the attachment snapshot. The data and conclusions were not independently verified. Do not extrapolate to tasks or versions not covered."},"D32":{"note":"According to the attachment summary, only the first branch resumed after parallel approvals.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"H18":{"note":"According to the attachment summary, concurrent calls on the same thread blocked approval.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D10":{"note":"According to the attachment summary, replay diverged when resuming after human input inside a loop.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"G04":{"note":"According to the attachment summary, reusing a call ID caused an acknowledgment from another turn to be accepted.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I36":{"note":"According to the attachment summary, a condition for rechecking approved arguments was missing.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I30":{"note":"According to the attachment summary, approval decisions were inconsistent in a mixed batch of tool calls.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"G26":{"label":"OWASP Authorization Guide","note":"Explains least privilege, deny by default, and authorization checks on every request.","scope":"Used only to explain defensive principles. The example is simulated and does not describe the behavior of any particular version."},"ow":{"note":"Discusses the risk of instructions embedded in external material and principles for keeping them separate from trusted instructions.","scope":"The date and summary come from the attachment snapshot and were not independently verified. Interpret the guidance in light of the version and service contract in use. It is not incident evidence."},"A39":{"note":"According to the attachment summary, concurrent calls to the same tool could not be distinguished.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"lf":{"note":"According to the attachment summary, the entire trace had empty inputs and outputs when its root observation was missing.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"A14":{"note":"According to the attachment summary, a canceled tool call appeared successful in the trace.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D16":{"note":"The report says the expected error flag did not appear after a tool call was canceled. Cancellation is not failure; retain the actual terminal state.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"a6":{"label":"Alibaba Cloud Q&A #649859","project":"Alibaba Cloud Model Studio","note":"A direct request to the same API was fast, but it became noticeably slower within a model call chain.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"B24":{"note":"According to the attachment summary, scheduling concurrent subtasks incurred unusually high overhead.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I17":{"note":"According to the attachment summary, an incremental update to a short session triggered processing of the entire history.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"B04":{"note":"According to the attachment summary, a long thread's entire history was reserialized at every step.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I22":{"note":"According to the attachment summary, images and PDFs returned by tools were not sent to the model.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"C16":{"note":"According to the attachment summary, an image in a tool message was converted to a string.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"m5":{"note":"A search snippet describes a user observing streaming content that did not match the expected fields. It suggests checking the protocol and the receiver's parsing.","scope":"The catalog entry and date come from the attachment snapshot, based only on the visible search snippet. The full post was not reviewed, and its date, environment, and conclusions were not verified."},"li":{"note":"According to the attachment summary, a cache read could be charged under two line items with custom pricing.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"v2":{"label":"Cache Hits","note":"A developer asks whether using two projects in parallel affects cache hits. The question does not establish a causal link.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"I07":{"note":"According to the attachment summary, the prompt cache prefix changed after a tool call.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I12":{"note":"According to the attachment summary, compaction repeatedly invalidated the prompt cache.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"A24":{"note":"According to the attachment summary, cache-write usage was omitted from the count.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"G30":{"note":"According to the attachment summary, context usage accounting omitted the reasoning field.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"mask":{"label":"Data Redaction","note":"Describes how to redact telemetry before recording it. Compare the guidance with the fields actually emitted.","scope":"The date and summary come from the attachment snapshot and were not independently verified. Interpret the guidance in light of the version and service contract in use. It is not incident evidence."},"otr":{"note":"Minimize sensitive information in observability data and check for sensitive fields before collection and export.","scope":"The date and summary come from the attachment snapshot and were not independently verified. Interpret the guidance in light of the version and service contract in use. It is not incident evidence."},"bench":{"note":"Discusses measuring task accuracy and cost together and how experimental conditions affect comparisons.","scope":"The date and summary come from the attachment snapshot. The data and conclusions were not independently verified. Do not extrapolate to tasks or versions not covered."},"li2":{"note":"According to the attachment summary, the fallback model received the tool-choice parameter but not the corresponding list of tools.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"m3":{"label":"Primary and Fallback Model Integration Notes","note":"A search snippet describes requests failing after a fallback inference service was configured. A model appearing in the list does not establish request compatibility.","scope":"The catalog entry and date come from the attachment snapshot, based only on the visible search snippet. The full post was not reviewed, and its date, environment, and conclusions were not verified."},"m2":{"label":"Inference API Integration Notes","note":"A search snippet describes protocol compatibility issues when integrating an inference API. It does not establish the exact scope of compatibility.","scope":"The catalog entry and date come from the attachment snapshot, based only on the visible search snippet. The full post was not reviewed, and its date, environment, and conclusions were not verified."},"G28":{"note":"The reporter used mocked batch embedding responses to show how vectors can be paired with the wrong chunks: items missing from one batch and added to another can leave the total unchanged. This does not establish that a real service will return misaligned results.","scope":"The original post used AgentScope 2.0.13dev and offline test doubles. Closure does not mean the issue is fixed in every version."},"G09":{"note":"According to the attachment summary, batch embedding result indices were misaligned.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"ae":{"label":"Anthropic: Evaluation Practices","note":"Derives test cases from real failures, checks both task outcomes and execution, and uses regression tests to track changes across versions.","scope":"The date and summary come from the attachment snapshot and were not independently verified. The practice is offered as a reference, not a general conclusion."},"D28":{"note":"According to the attachment summary, user input was omitted when the session was converted into an evaluation sample.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I01":{"note":"According to the attachment summary, evaluation refused to run because a reference field mapping was missing.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"lf2":{"note":"According to the attachment summary, inputs were blank on the experiment page even though the API could still read the raw data.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I33":{"note":"According to the attachment summary, a data mapping required for tool evaluation was missing.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I18":{"note":"According to the attachment summary, concatenating content made a citation point to a different passage.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"v1":{"label":"Retrieval Across Multiple Files","note":"A transaction document's ID appears at the beginning and the amount at the end. As the number of files grew, the developer had trouble matching the two correctly.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"H32":{"note":"According to the attachment summary, a document selector caused unrelated passages to be merged.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I14":{"note":"According to the attachment summary, a scorer execution failure was counted as a pass.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"ev":{"note":"According to the attachment summary, the judging model returned a full sentence that did not match the expected label, yet it was scored as a pass.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D23":{"note":"According to the attachment summary, the scorer mistook quoted content for the judge's verdict.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"H33":{"note":"According to the attachment summary, the scorer ignored a whitespace setting and incorrectly awarded full marks.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"A17":{"note":"According to the attachment summary, a replay filter modified existing tool output.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"ops":{"note":"Covers incident mitigation, impact assessment, and postmortems. The prioritization exercise in this question was designed by the editors.","scope":"The date and summary come from the attachment snapshot and were not independently verified. Interpret the guidance in light of the version and service contract in use. It is not incident evidence."},"pm":{"note":"Several independent failures produced similar symptoms in model quality. The postmortem documents how changes were isolated and reproduction narrowed down.","scope":"The date and summary come from the attachment snapshot and were not independently verified. Conclusions are limited to the incident covered by the postmortem."},"D14":{"note":"According to the attachment summary, parameter overrides for experimental candidates did not take effect.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"co":{"note":"A user saw zero Skill uses on the analytics page, which did not show per-invocation details.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I06":{"note":"According to the attachment summary, state keys collided across multiple Skill providers.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"sg":{"label":"Retail Task Records","note":"These retail task records from a fixed commit can support task-by-task comparisons. They are not release acceptance results and have no independent-attempt control at the same budget.","scope":"At the specified commit, 320 records were independently recomputed with pairing by task, trial, and seed. Do not extrapolate to tasks or versions not covered."},"retro":{"note":"The publisher documents a behavioral regression and rollback. This does not supply the release threshold for this question or establish how old sessions would resume.","scope":"The date and summary come from the attachment snapshot and were not independently verified. Conclusions are limited to the incident covered by the postmortem."},"hb":{"label":"Proposal #40","note":"A handbook community proposal for an equal-budget control exercise. Its teaching assumptions are not experimental results.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"J40":{"note":"According to the attachment summary, renaming a variable invalidated old sessions.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"B39":{"note":"According to the attachment summary, history was lost during a state schema migration.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"G40":{"note":"According to the attachment summary, an old session could be loaded after an upgrade but could not be read.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"s":{"note":"According to the attachment summary, later tool calls were lost when the first streaming result was empty text.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"F25":{"note":"According to the attachment summary, tool calls were lost when streaming structured output was enabled.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"B32":{"note":"According to the attachment summary, a missing tool completion event caused the wait to hang.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"C17":{"note":"According to the attachment summary, success was reported despite no end event being received.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"G01":{"note":"According to the attachment summary, the upstream stream remained open after the team response was closed.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"H15":{"note":"According to the attachment summary, steps were lost between reading the history and subscribing to live updates.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D36":{"note":"According to the attachment summary, the request and result were automatically assigned different IDs.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"A12":{"note":"According to the attachment summary, an expired tool request left an orphaned result.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D11":{"note":"According to the attachment summary, reusing a call ID left an orphaned request in the history.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"C36":{"note":"According to the attachment summary, a streamed reasoning record was rejected during replay.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"H28":{"note":"According to the attachment summary, rewriting an old tool call's name caused history replay to fail.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"j1":{"label":"Upgrade Notes","note":"Describes a self-hosted upgrade from 0.15.3 to 1.1.2, including backing up applications and deployment configuration.","scope":"The date and summary come from the attachment snapshot and were not independently verified. The practice is offered as a reference, not a general conclusion."},"H13":{"note":"According to the attachment summary, a snapshot with a resource identifier could not be loaded or deleted.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D07":{"note":"According to the attachment summary, tool declarations with nested models and enums failed.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"m1":{"note":"The search snippet shows that the question includes a tool declaration and request configuration. Use it only as a related lead for checking arguments.","scope":"The catalog entry and date come from the attachment snapshot, based only on the visible search snippet. The full post was not reviewed, and its date, environment, and conclusions were not verified."},"E03":{"note":"According to the attachment summary, structured output requirements were incompatible with the model's tool options.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"C01":{"note":"According to the attachment summary, fields with defaults were lost when converting tool definitions.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"G02":{"note":"According to the attachment summary, flattening the schema rewrote example literal values.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"H19":{"note":"According to the attachment summary, schema conversion ignored the reference strategy.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"J04":{"note":"The reporter says that after switching knowledge base index modes in a self-hosted environment, existing documents still appeared available but the expected vector index was not observed.","scope":"The report describes observations on self-hosted Dify 1.21.0. That product environment was not reproduced."},"ra":{"note":"The reporter says that adding a reranking configuration to the same retrieval request returned zero chunks and that no request was observed at the reranking service. This does not establish which layer failed.","scope":"The original post concerns self-hosted RAGFlow v1.1.0. There is no evidence that raw candidates were retrieved and then removed by a threshold."},"df":{"label":"Discussion #1598","note":"The attachment points to documents appearing available while retrieval tests returned nothing or hung. The original post is unverified, so do not infer the environment, cause, or a common cause with Dify #48697.","scope":"The original post could not be accessed. Treat this only as an unverified lead."},"bai":{"label":"Retrieval Tuning","project":"Alibaba Cloud Model Studio","note":"Compare source text, retrieved passages, and the answer to distinguish errors in document processing, retrieval configuration, and generation.","scope":"Official guide. Threshold recommendations are specific to the documented service, not universal defaults or incident evidence."},"a5":{"label":"Alibaba Cloud Q&A #689823","project":"Alibaba Cloud Model Studio","note":"The question describes an uploaded file stuck at parsing. It is not evidence of empty retrieval after indexing completed.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"ha":{"note":"After updating and reloading the FAISS document store, the reporter found that the SQL document count (4) did not match the FAISS vector count (7).","scope":"This historical report describes unequal counts, not the equal-total mismatch in this question. Do not infer current-version behavior."},"B11":{"note":"According to the attachment summary, boolean and numeric filters behaved inconsistently across backends.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"ll":{"note":"According to the attachment summary, graph retrieval returned content excluded by the filters when the vector results were empty.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"B29":{"note":"According to the attachment summary, date-range filters behaved inconsistently across backends.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"db":{"note":"According to the attachment summary, a search with the specified filter did not return an expected existing vector.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"C37":{"note":"According to the attachment summary, vector retrieval arguments were ignored.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D38":{"note":"According to the attachment summary, the tool list could not be restored after the MCP session became invalid.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"a4":{"label":"Alibaba Cloud Q&A #697262","project":"Alibaba Cloud Model Studio","note":"A custom FastMCP service appeared connected but showed zero tools, and listing tools returned an error. The post did not establish that a session restart caused this.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"F07":{"note":"According to the attachment summary, invalid state was still used after session re-establishment failed.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"mc":{"note":"According to the attachment summary, the stream disconnected immediately after reconnection, and reconnect attempts could exceed the budget for one request.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"J15":{"note":"According to the attachment summary, the MCP read timeout did not bound total elapsed time.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"ml":{"label":"MCP Transport Specification","note":"Interpret session invalidation using the transport and protocol version the client actually uses. The MCP transport specification does not replace verification of SDK behavior or business-operation idempotency.","scope":"The date and summary come from the attachment snapshot and were not independently verified. Interpret the guidance in light of the version and service contract in use. It is not incident evidence."},"J30":{"note":"According to the attachment summary, the conversation crashed when a tool returned an image.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"m4":{"note":"A search snippet says multimodal arguments were not accepted when starting the inference service. This does not establish that the model lacks multimodal support.","scope":"The catalog entry and date come from the attachment snapshot, based only on the visible search snippet. The full post was not reviewed, and its date, environment, and conclusions were not verified."},"G25":{"note":"According to the attachment summary, an upload failed because image typing depended on a local mapping.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D29":{"note":"According to the attachment summary, state reverted after parallel tools completed in reverse order.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"H03":{"note":"According to the attachment summary, a write timeout caused a mutex to be released early.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"B17":{"note":"According to the attachment summary, the container image build selected the wrong package manager.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"a12":{"label":"Alibaba Cloud Q&A #699078","note":"The Q&A excerpt describes a generic CoPaw error and a model service authentication error. It does not establish a specific credential problem or the outcome of any fix.","scope":"The date and summary come from the attachment snapshot and were not independently verified. A community question or proposal does not establish a verified failure."},"c1":{"label":"Dify Cloud Deployment Walkthrough","note":"Walks through deployment and first-call validation using Linux, Docker Compose, and Dify pinned to 1.17.1. Distinguishes an unreachable endpoint from a call timeout.","scope":"A deployment example, not a failure report. The environment and version shown are example conditions."},"c3":{"label":"Index Preview","note":"Dify reported a missing plugin while previewing knowledge base chunks. The failure occurred before retrieval.","scope":"The date and summary come from the attachment snapshot and were not independently verified. The practice is offered as a reference, not a general conclusion."},"C24":{"note":"According to the attachment summary, the framework's dependency versions conflicted.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"I19":{"note":"According to the attachment summary, dependencies for the new workflow component could not be loaded.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"J07":{"note":"The report concerns a mismatch between a self-hosted service address and the caller's network. It is not general deployment configuration advice.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"D01":{"note":"According to the attachment summary, sign-in failed during initialization on Windows.","scope":"The date, status, and summary come from the attachment snapshot. The report was not independently verified or reproduced. A closed issue does not imply a fix; do not infer current-version behavior."},"WP01":{"label":"STAROps · White Paper","note":"The white paper's chapter on agent evaluation and tuning in IT operations describes an annotation claiming an error rate of about 25%. A tool checked five consecutive time windows and found zero errors in each. The team then required an executable query, a time window, and an entity for every reported number.","scope":"Sections 5 and 6 of the original were checked. The source does not provide the sample’s exact query, total request count, or detailed observations. The regression test uses simulated data."}},"labels":{"Issue 报告":"Issue Report","规范与指南":"Specifications and Guides","开发实录":"Engineering Write-up","社区问答":"Community Q&A","论文与评测":"Papers and Evaluations","事故复盘":"Incident Postmortem","企业案例":"Enterprise Case Study","分层抽样":"Stratified Sampling","定向补查":"Targeted Follow-up","第 25 章":"Chapter 25","附件快照":"Attachment Snapshot","已阅原帖":"Original Post Reviewed","官方指南":"Official Guide","仅索引片段":"Search Snippet Only","已独立复算":"Independently Recomputed","原帖未核":"Original Post Unverified","已核对原文":"Original Text Checked","相邻案例":"Related Case","方法参考":"Method Reference","实践参考":"Practice Reference","故障报告":"Failure Report","研究依据":"Research Evidence","复盘参考":"Postmortem Reference","选题提案":"Topic Proposal","对照背景":"Comparison Background","用户提问":"User Question","一手实践":"Firsthand Practice"}};
function short(text, size) {
  return text.length <= size ? text : text.slice(0, size - 1) + '…'
}

// Preserve the chosen composition at the current scale. Fill the largest
// remaining gaps deterministically when a domain receives new questions.
function slotsFor(seed, count) {
  const slots = seed.slice(0, count)
  const candidates = []
  for (let x = -115; x <= 115; x += 10) {
    for (let y = -50; y <= 50; y += 10) {
      if ((Math.abs(y) >= 35 || Math.abs(x) >= 100) && !slots.some(([u, v]) => x === u && y === v))
        candidates.push([x, y])
    }
  }
  while (slots.length < count && candidates.length) {
    let best = 0,
      max = -1
    candidates.forEach(([x, y], index) => {
      let score = Math.hypot(x, y)
      for (const [u, v] of slots) score = Math.min(score, Math.hypot(x - u, y - v))
      if (score > max) {
        best = index
        max = score
      }
    })
    slots.push(candidates.splice(best, 1)[0])
  }
  // Very dense domains still have a distinct position for each question.
  if (slots.length < count) {
    const columns = Math.ceil(count / 2)
    return Array.from({ length: count }, (_, i) => [
      -118 + ((i % columns) * 236) / columns,
      i < columns ? -45 : 45,
    ])
  }
  return slots
}

function buildAtlas(catalog, english, answers, titles) {
  const groups = catalog.topics.map(({ name }) => [name, english.topics[name]])
  const mechanisms = checks.map((m) => ({ ...m, ids: [] }))
  const qs = [...catalog.questions]
    .sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)))
    .map((q) => {
      const g = groups.findIndex(([name]) => name === q.topic)
      const slug = answers[q.id]?.slug
      const en = english.questions[q.id]
      if (g < 0 || !slug || !titles[slug] || !en || !/^Q\d{2,}$/.test(q.id))
        throw new Error(`Incomplete atlas entry ${q.id}`)
      const t = [q.title, titles[slug]]
      const auto=false, keys=q.checks
      for (const k of keys) mechanisms[k].ids.push(q.id)
      return {
        i: q.id,
        g,
        t,
        slug,
        auto,
        keys,
        s: labels[q.id] ?? [short(t[0], 9), short(t[1], 22)],
        first: [q.first, en.first],
        test: [q.test, en.test],
        r: q.refs.map((ref) => ref.key),
        rel: Object.fromEntries(q.refs.map((ref) => [ref.key, ref.rel])),
      }
    })
  const src = Object.create(null),
    info = Object.create(null)
  const englishProjects = new Map()
  for (const [k, s] of Object.entries(english.sources))
    if (s.project && catalog.sources[k]) englishProjects.set(catalog.sources[k].project, s.project)
  for (const [k, s] of Object.entries(catalog.sources)) {
    const en = english.sources[k] ?? {}
    const url = new URL(s.url)
    if (url.protocol !== 'https:' || url.username || url.password)
      throw new Error(`Invalid atlas source ${k}`)
    src[k] = [s.label, s.project, url.href, en.label ?? s.label, englishProjects.get(s.project) ?? s.project]
    info[k] = [s.kind, s.channel, s.origin, s.verification, s.note, en.note ?? s.note, s.scope, en.scope ?? s.scope]
  }
  const styles = catalog.topics.map(({ icon }) => design.find((d) => d.icon === icon))
  const order = groups
    .map((_, g) => g)
    .sort(
      (a, b) =>
        (styles[a] ? design.indexOf(styles[a]) : design.length) -
        (styles[b] ? design.indexOf(styles[b]) : design.length),
    )
  const layout = order.map((g) => [
    g,
    ...(styles[g]?.center ?? [0, 0]),
    slotsFor(styles[g]?.slots ?? [], qs.filter((q) => q.g === g).length),
  ])
  return {
    date: catalog.asOf,
    qs,
    groups,
    src,
    info,
    mechanisms,
    layout,
    labels: { ...english.labels, ...english.channels },
    originalGrid: groups.length === design.length && new Set(styles.filter(Boolean)).size === design.length,
    palette: styles.map((d, g) => d?.color ?? `hsl(${(g * 137) % 360} 88% 76%)`),
    names: styles.map((d, g) => d?.name ?? short(groups[g][1], 18)),
    mini: styles.map((d, g) => [groups[g][0], d?.small ?? short(groups[g][1], 12)]),
    men: checks.map((m) => m.short),
    gold: checks.map((m) => m.anchor),
    repos: sample.repos,
  }
}

export function openAtlas(host, onFilter, root){
 const answers=Object.fromEntries(problemData.questions.map(q=>[q.id,{slug:q.slug}]));
 const captions=Object.fromEntries(problemData.questions.map(q=>[q.slug,labels[q.id][1]]));
 const data=buildAtlas(problemData,englishCatalog,answers,captions);
 return mountAtlas(host,data,false,root,onFilter);
}

// The supplied artwork has its own frame and toolbar. Use only the map
// viewport. The functional controls and hit targets remain native elements.
const terrainUrl = new URL('../assets/problem-atlas.webp', import.meta.url).href
const geometry = [
 [253,344,224,[142,298],[200,255],[291,268],[372,309],[123,363],[177,414],[270,412],[356,387]],
 [618,316,190,[499,294],[577,252],[655,259],[732,327],[548,396],[666,382]],
 [889,622,195,[808,576],[961,554],[911,691]],
 [531,571,194,[439,531],[568,505],[622,619],[480,645]],
 [976,349,202,[885,306],[1000,274],[927,412],[1072,372]],
 [1227,570,164,[1161,502],[1316,532],[1146,628],[1276,633]],
 [211,605,166,[152,554],[275,553],[235,674]],
 [1298,313,194,[1240,262],[1344,375]],
 [244,870,230,[156,837],[263,798],[342,906],[197,929]],
 [618,833,168,[508,816],[549,750],[644,766],[742,813],[534,906],[623,914],[720,880]],
 [1005,871,202,[918,839],[1039,800],[1069,927]],
 [1313,843,167,[1242,798],[1366,787],[1297,907]]
]
const diamonds = [[375,459],[820,446],[451,330],[673,461],[709,597],[1072,560],[1028,704],[734,698],[1146,375],[419,737],[366,569],[147,741],[773,878],[424,855],[1175,807],[1289,443],[1224,716],[476,249]]
const plateDomains=["任务与工具调用","长任务与恢复","知识库与检索","上下文与记忆","多 Agent 协作","安全与权限","观测与诊断","流式与多模态","成本与模型路由","评测与回归","Skill 与自进化","部署与发布"]

function terrain(slots, seed){
  // Smooth nested contours around the local layout of a domain.
  const bands=[];
  for(let i=0;i<18;i++){
   const t=i/18,ring=[];
   for(let k=0;k<100;k++){
    const a=k*Math.PI/50;
    const cs=Math.cos(a),sn=Math.sin(a);
    const amp=Math.sin(3*a+seed+0.6*t)*.067+Math.sin(5*a-seed*2+1.25*t)*.051+Math.sin(7*a+seed*3+t)*.024;
    let target=0;
    for(const [x,y] of slots){
      const sigma=Math.cos(a-Math.atan2(y*1.8,x));
      target+=Math.exp(8*(sigma-1))*.086;
    }
    const r=(1+amp+target)*(1-.073*t*10);
    ring.push([(cs*132*r+7*Math.sin(seed+6*t)).toFixed(1),(sn*69*r+4*Math.sin(seed-t*4)).toFixed(1)]);
   }
   bands.push('M'+ring.join(' ')+'Z');
  }
  return bands;
}
// The map owns its SVG, pointer events and dialog. The handbook catalog
// owns the search, URL, pagination and filter state for both views.
export function mountAtlas(host, DATA, isEnglish, root, onFilter, onView = () => {}) {
  const dom = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
  dom.innerHTML = `<style>${css}
  #expandedMap .middle, #expandedMap .wide #stage { min-height: 0; }
  </style><div id="mapHome"><section id="atlas" aria-label="Agent 工程难题分布图">
<div class="atlasNav"><div class="atlasName"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17"/></svg><span id="atlas-name">Agent 工程难题分布图</span></div><div id="modes"></div><div id="navTools"></div></div>
<div class="middle">
<div class="viewport" id="stage" role="group" tabindex="0" aria-label="难题图谱；放大后可用方向键平移">
<svg aria-hidden="true" id="field" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="mesh" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M18 20h4M20 18v4" stroke="#9bbfff" stroke-opacity=".14" stroke-width=".9"/></pattern></defs><rect width="100%" height="100%" fill="url(#mesh)"/><g id="art"></g></svg>
<div id="nodes"></div><div id="tip" hidden></div>
</div>
<aside id="side" hidden></aside>
</div>
<div class="mapFoot"><div id="legend"></div><div id="zoom"></div></div>
<div id="picker" hidden></div>
</section></div><dialog id="expandedMap" aria-label="工程难题分布图"></dialog><dialog id="method" aria-labelledby="rules-heading"><div class="dialogHead"></div><div id="tabs"></div><div id="methodBody"></div></dialog>`
  const listeners = new AbortController()
  const { signal } = listeners
  const listen = (target, name, handler) => target.addEventListener(name, handler, { signal })
  for (const row of DATA.layout) row[4] = terrain(row[3], row[0])
  let allowed = new Set(DATA.qs.map((q) => q.i))
  const matches = (q) => allowed.has(q.i)
  const filtered = () => Q.filter(matches)
  const hasFilters = () => group >= 0 || key >= 0 || !!(project || channel || query)
  let previousOverflow
  function lockScroll() {
    if (wide || $('#method').open) {
      previousOverflow ??= document.body.style.overflow
      document.body.style.overflow = 'hidden'
    } else if (previousOverflow !== undefined) {
      document.body.style.overflow = previousOverflow
      previousOverflow = undefined
    }
  }
  const $ = (s) => dom.querySelector(s),
    $$ = (s) => Array.from(dom.querySelectorAll(s)),
    { qs: Q, groups: G, mechanisms: M, palette: C, src: S, info: I, labels: L } = DATA
  const repo = 'https://github.com/aliyun/ai-agent-handbook'
  const ic = {
    globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M2 12h20M12 2C6 8 6 16 12 22M12 2c6 6 6 14 0 20',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2.2 5.3L21 21',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
    close: 'M5 5l14 14M5 19 19 5',
    down: 'M5 9l7 7 7-7',
    layers: 'm2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    diamond: 'm12 2 10 10-10 10L2 12ZM12 8l4 4-4 4-4-4Z',
    box: 'm12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',
    expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6M3 15v6h6',
    shrink: 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
    reset: 'M3 4v6h6M3 10a9 9 0 1 1 2 8',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    book: 'M12 6c-2-2-6-2-10-2v15c6-1 8 0 10 1 2-1 4-2 10-1V4c-4 0-8 0-10 2Zm0 0v14',
    terrain:
      'M2 14Q1 7 9 4Q18 0 21 10T12 21Q3 22 2 14ZM6 14Q5 9 12 7T18 14Q16 18 12 17T6 14ZM10 13q-1-2 2-2t2 2q-1 2-4 0',
    list: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  }
  const icon = (i, c = '') =>
    `<svg aria-hidden="true" class="icon ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${ic[i]}"/></svg>`
  let lang = Number(isEnglish),
    wide = false,
    active = null,
    group = -1,
    key = -1,
    project = '',
    channel = '',
    query = '',
    pick = '',
    hover = null,
    panelDismissed = false,
    returnFocus = null,
    wideOpener = null,
    methodLang = lang,
    methodTab = 0,
    sourceQuery = '',
    sourceKind = '',
    sourceCheck = ''
  const t = (a, b) => (lang ? b : a),
    tr = (s) => esc(lang ? L[s] || s : s),
    esc = (s) =>
      String(s ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('"', '&quot;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
  const ext = (u, s, c = '') =>
    `<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${s}</a>`
  const byID = Object.fromEntries(Q.map((q) => [q.i, q])),
    keys = Object.keys(S),
    projects = [...new Set(keys.map((k) => S[k][1]))],
    projectName = (p) => (lang ? S[keys.find((k) => S[k][1] === p)]?.[4] || p : p)
  const options = (name, items, v, aria) =>
    `<label class="select"><select aria-label="${aria}" id="${name}">${items.map(([id, s]) => `<option value="${esc(id)}" ${id == v ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>${icon('down')}</label>`
  const terms = (s) => s.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const btn = (id, i, txt, caption = false) =>
    `<button id="${id}" title="${txt}" aria-label="${txt}">${icon(i)}${caption ? '<span class="smhide">' + txt + '</span>' : ''}</button>`
  const pc = (n) => t(n + ' 道题', n + ' problem' + (n === 1 ? '' : 's')),
    home = () => root + t('', 'en/'),
    url = (q) => home() + 'problems/' + q.slug + '.html'
  const short = () => innerWidth < 620,
    slim = () => $('#stage').clientWidth < 630

  function clearAll() {
    group = key = -1
    project = channel = query = ''
    active = null
    panelDismissed = false
    allowed = new Set(Q.map((q) => q.i))
    closePick()
    reset()
    onFilter(group, key, project, wide, true)
  }
  // Controls are regenerated for translated labels and filter changes. Keep the
  // keyboard position on the equivalent control, not on the shadow host.
  function focusKey(el) {
    if (el?.id) return '#' + CSS.escape(el.id)
    for (const k of ['mode', 'idx', 'tab']) {
      if (el?.dataset[k] !== undefined) return `[data-${k}="${CSS.escape(el.dataset[k])}"]`
    }
    return null
  }
  const focus = (selector, preventScroll = true) => {
    const element = selector && $(selector)
    if (!element || element.disabled) return false
    element.focus({ preventScroll })
    return dom.activeElement === element
  }
  function setLang() {
    lang = 1 - lang
    closePick()
    hideTip()
    refresh()
  }
  function controls() {
    const focused = focusKey(dom.activeElement)
    const mapLabel=t('工程难题分布图','Engineering Problem Map')
    $('#expandedMap').setAttribute('aria-label',mapLabel)
    $('#atlas').setAttribute('aria-label','Agent '+mapLabel)
    $('#atlas-name').textContent='Agent '+mapLabel
    $('#stage').setAttribute('aria-label',t('难题图谱；放大后可用方向键平移','Problem map; zoom in and use arrow keys to pan'))
    let modes = [
      ['all', 'layers', t('全景', 'Overview')],
      ['g', 'grid', t('工程领域', 'Domain')],
      ['m', 'diamond', t('检查项', 'Checks')],
      ['p', 'box', t('来源项目', 'Project')],
    ]
    if (short())
      modes.forEach(
        (x, i) => (x[2] = t(['全景', '领域', '要点', '项目'][i], ['All', 'Area', 'Check', 'Project'][i])),
      )
    $('#modes').innerHTML = modes
      .map(
        ([k, i, s]) =>
          `<button data-mode="${k}"  ${k !== 'all' ? `aria-controls="picker" aria-expanded="${pick === k}"` : ''} class="${(k === 'all' ? !hasFilters() && !active : k === 'g' ? group >= 0 : k === 'm' ? key >= 0 : !!project) ? 'on' : ''} ${pick === k ? 'open' : ''}">${icon(i, 'modeIcon')}${s}${k === 'all' ? '' : icon('down', 'down')}</button>`,
      )
      .join('')
    $('#navTools').innerHTML =
      (wide
        ? `<button class="langMap" id="wideLang">${t('EN', '中文')}</button>` +
          btn('wideHow', 'info', t('选题规则与数据来源', 'Selection criteria & data sources'))
        : '') +
      btn(
        'size',
        wide ? 'shrink' : 'expand',
        wide ? t('退出全屏', 'Exit map') : t('展开图谱', 'Expand map'),
        true,
      )
    $('#legend').innerHTML =
      `<span class="domainExplain">${icon('terrain', 'terrain')}${t('工程领域', 'Domain')}</span><span><i></i>${t('难题', 'Problem')}</span><span><i class="gold"></i>${t('检查项', 'Check')}</span><span class="lineExplain"><i class="link"></i>${t('关联', 'Connection')}</span><span class="hint">${t('点击节点查看详情，拖动图谱探索', 'Select a node for details or drag to explore')}</span>`
    $('#zoom').innerHTML =
      btn('out', 'minus', t('缩小', 'Zoom out')) +
      '<button class="percent" id="percent" aria-label="' +
      t('重置缩放', 'Reset zoom') +
      '"></button>' +
      btn('in', 'plus', t('放大', 'Zoom in')) +
      btn('reset', 'reset', t(wide ? '地图归位' : '重置图谱与筛选', 'Recenter'))
    $('#size').onclick = toggleWide
    $('#wideLang')?.addEventListener('click', setLang)
    $('#wideHow')?.addEventListener('click', () => openMethod(0))
    $('#in').onclick = () => zoomAt(scale * 1.38)
    $('#out').onclick = () => zoomAt(scale / 1.38)
    $('#percent').onclick = () => { hideTip(); reset(); position() }
    $('#reset').onclick = () => {
      if (!wide) {clearAll();refresh();return}
      $('#percent').onclick()
    }
    updateZoom()
    if (focused && !dom.activeElement) focus(focused)
  }
  function toggleWide() {
    const panel = $('#atlas'), modal = $('#expandedMap')
    wide = !wide
    closePick()
    hideTip()
    panel.classList.toggle('wide', wide)
    if (wide) {
      wideOpener = focusKey(dom.activeElement)
      modal.append(panel)
      modal.showModal()
    } else {
      modal.close()
      $('#mapHome').append(panel)
      active = null
      lang = Number(isEnglish)
    }
    lockScroll()
    refresh()
    if (wide || !focus(wideOpener)) focus('#size')
    onView(wide, active?.i)
  }
  function closePick(restoreFocus = false) {
    const previously = pick
    pick = ''
    $('#picker').hidden = true
    $$('#modes button.open').forEach((b) => {
      b.classList.remove('open')
      b.setAttribute('aria-expanded', 'false')
    })
    if (restoreFocus && previously) focus(`[data-mode="${previously}"]`)
  }
  function openPick(k, el) {
    if (k === 'all') {
      clearAll()
      refresh()
      focus('[data-mode=all]')
      return
    }
    if (pick === k) {
      closePick()
      return
    }
    closePick()
    pick = k
    el.classList.add('open')
    el.setAttribute('aria-expanded', 'true')
    const p = $('#picker')
    p.hidden = false
    p.innerHTML = `<input id="pfind" placeholder="${t('搜索', 'Search')}" aria-label="${t('搜索筛选项', 'Search options')}"><div id="pickList"></div>`
    p.style.left = Math.min(el.offsetLeft, $('#atlas').clientWidth - p.offsetWidth - 12) + 'px'
    let list =
      k === 'g'
        ? G.map((n, i) => [i, n[lang], C[i], Q.filter((q) => q.g === i).length])
        : k === 'm'
          ? M.map((m, i) => [i, m.n[lang], '#ffda86', m.ids.length]).filter((row) => row[3])
          : projects
              .map((x) => [
                x,
                projectName(x),
                '#a4bdde',
                Q.filter((q) => q.r.some((s) => S[s][1] === x)).length,
              ])
              .sort((a, b) => b[3] - a[3] || a[1].localeCompare(b[1]))
    const draw = () => {
      $('#pickList').innerHTML =
        list
          .filter((x) => x[1].toLowerCase().includes($('#pfind').value.trim().toLowerCase()))
          .map(
            ([id, s, c, n]) =>
              `<button data-choose="${esc(id)}" class="${(k === 'g' ? group : k === 'm' ? key : project) === id ? 'act' : ''}"><i class="dot" style="--c:${c}"></i>${esc(s)}<small>${n}</small></button>`,
          )
          .join('') || `<div class="empty">${t('无匹配项', 'No matches')}</div>`
    }
    draw()
    $('#pfind').oninput = draw
    $('#pfind').onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) $('#pickList button')?.click()
    }
    if (!short() || el.matches(':focus-visible')) focus('#pfind')
  }

  function choose(k, id, trigger, go = false) {
    panelDismissed = false
    if (k === 'q') {
      if (!byID[id]) return
      active = byID[id]
      if (!wide) {toggleWide();wideOpener=focusKey(trigger)||wideOpener;focus('#side-title');return}
    } else {
      active = null
      reset()
      group = k === 'g' ? +id : -1
      key = k === 'm' ? +id : -1
      project = k === 'p' ? id : ''
      query = channel = ''
      const result = onFilter(group, key, project, wide, false, k)
      if (Array.isArray(result)) allowed = new Set(result)
      else setFilters(result)
    }
    returnFocus = focusKey(trigger) || (pick ? `[data-mode="${pick}"]` : null) || returnFocus
    closePick()
    hideTip()
    refresh()
    if (go && !wide) $('#atlas').scrollIntoView({ block: 'start' })
    if(wide) focus('#side-title') || focus('[data-mode=all]')
    else if (pick === '' && !dom.activeElement) focus(returnFocus)
    onView(wide, active?.i)
  }
  function dismissPanel() {
    active = null
    panelDismissed = true
    hideTip()
    refresh()
    focus(returnFocus) || focus('[data-mode=all]')
    returnFocus = null
    onView(wide)
  }
  listen(document, 'pointerdown', (e) => {
    if (!e.composedPath().includes(host)) closePick()
  })
  listen(dom, 'click', (e) => {
    let b = e.target.closest('button,a')
    if (!e.target.closest('#picker,#modes')) closePick()
    if (!b) return
    let x = b.dataset
    if ('mode' in x) openPick(x.mode, b)
    if ('choose' in x) choose(pick, x.choose, b)
    if ('method' in x) openMethod(+x.method)
    if ('q' in x) {
      const fromMethod = $('#method').open
      if (fromMethod) $('#method').close()
      choose('q', x.q, b, fromMethod)
    }
    if ('mech' in x) choose('m', x.mech, b)
    if ('area' in x) choose('g', x.area, b)
    if ('clear' in x) {
      clearAll()
      refresh()
      focus('[data-mode=all]')
    }
    if ('tab' in x) {
      methodTab = +x.tab
      drawMethod()
    }
  })

  listen(window, 'keydown', (e) => {
    if (e.defaultPrevented || e.key !== 'Escape' || $('#method').open) return
    if (pick) {
      e.preventDefault()
      closePick(true)
    } else if (wide) {
      e.preventDefault()
      toggleWide()
    } else if (e.composedPath().includes(host) && !$('#side').hidden) {
      e.preventDefault()
      dismissPanel()
    }
  })
  $('#expandedMap').oncancel = (event) => {
    event.preventDefault()
    if (wide) toggleWide()
  }
  const stage = $('#stage'),
    art = $('#art'),
    nodes = $('#nodes'),
    tip = $('#tip')
  let plate = false, plateScale = 1
  let scale = 1,
    panX = 0,
    panY = 0,
    w = 0,
    h = 0,
    points = [],
    links = [],
    land = [],
    touches = new Map(),
    dragged = false,
    started = null,
    prevPinch = 0
  function reset() {
    scale = 1
    panX = panY = 0
  }
  function updateZoom() {
    if (!$('#percent')) return
    $('#percent').textContent = Math.round(scale * 100) + '%'
    $('#out').disabled = scale <= 1
    $('#in').disabled = scale >= 4.2
  }
  function map() {
    hideTip()
    w = stage.clientWidth
    h = stage.clientHeight
    if (!w || !h) return
    stage.classList.toggle('compact', w < 980)
    stage.classList.toggle('tiny', w < 560)
    stage.classList.toggle('zh', !lang)
    const cols = w < 580 ? 2 : w < 782 ? 3 : 4,
      rows = Math.ceil(DATA.layout.length / cols)
    const edgeX = w < 610 ? 13 : 20,
      edgeY = cols === 4 ? 22 : 14,
      dx = (w - 2 * edgeX) / (cols * 325),
      dy = (h - 2 * edgeY) / (rows * 175),
      positions = {},
      gs = [],
      ps = [],
      ms = []
    const useBase = cols === 4 && DATA.originalGrid
    for (let [j, [g, x, y, ds, lines]] of DATA.layout.entries()) {
      const col = j % cols,
        row = Math.floor(j / cols)
      const u = edgeX + (useBase ? x * dx : (col * 325 + 163 + (j === 0 ? 12 : ((j % 3) - 1) * 11)) * dx),
        v = edgeY + (useBase ? y * dy : (row * 175 + 87 + (((j + row) % 3) - 1) * 8) * dy)
      gs[g] = [u, v]
      Q.filter((q) => q.g === g).forEach((q, i) => {
        let [a, b] = ds[i]
        let X = u + a * dx,
          Y = v + b * dy
        positions[q.i] = [X, Y]
        ps.push({ type: 'q', id: q.i, x: X, y: Y, c: C[g], g, q })
      })
    }
    // Fit unlabeled junctions in the gaps for tablet and portrait layouts.
    for (let [k, [x, y]] of DATA.gold.entries()) {
      if (!M[k].ids.length) continue
      let targets = M[k].ids.map((id) => positions[id]),
        [ux, uy] = [0, 1].map((n) => targets.reduce((a, b) => a + b[n], 0) / targets.length)
      let xx = edgeX + x * dx,
        yy = edgeY + y * dy
      if (!useBase || ps.some((p) => Math.hypot(p.x - xx, p.y - yy) < 23)) {
        let best = Infinity
        for (let a = 18; a < w - 12; a += 12)
          for (let b = 19; b < h - 12; b += 12) {
            let ds = (a - ux) ** 2 + (b - uy) ** 2
            if (gs.some(([j, i]) => Math.abs(a - j) < 71 && Math.abs(b - i) < 24)) continue
            const gap = Math.min(...ps.map((p) => Math.hypot(p.x - a, p.y - b))),
              mg = Math.min(...ms.map((p) => Math.hypot(p.x - a, p.y - b)))
            ds += Math.max(0, 31 - gap) ** 2 * 95 + Math.max(0, (cols === 2 ? 54 : 75) - mg) ** 2 * 72
            if (ds < best) {
              best = ds
              xx = a
              yy = b
            }
          }
      }
      ms.push({ type: 'm', id: k, x: xx, y: yy, c: '#ffda87' })
    }
    // Switch to generated contours if the catalog changes, or when a portrait
    // viewport or translated labels require a different layout.
    plate = !lang && DATA.originalGrid && Math.min(w,h*1460/852) >= 540 &&
      ms.length === diamonds.length && G.length === geometry.length &&
      G.every((name,i)=>name[0]===plateDomains[i] && ps.filter(p=>p.g===i).length === geometry[i].length-3)
    stage.classList.toggle('plate',plate)
    const r = plateScale = Math.min(w/1460,h/852)
    const left = (w-1460*r)/2, top = (h-852*r)/2
    if (plate) {
      const point = (x,y) => [left+(x-35)*r,top+(y-165)*r]
      geometry.forEach((arr,g)=>{
        gs[g] = point(arr[0],arr[1])
        ps.filter(p=>p.g===g).forEach((p,i)=>{
           const coord=positions[p.id]=point(...arr[i+3])
           p.x=coord[0]; p.y=coord[1]
        })
      })
      ms.forEach(m=>{[m.x,m.y]=point(...diamonds[m.id])})
    }
    const gs2 = gs.map(([x, y], g) => ({ type: 'g', id: g, x, y, c: C[g], g }))
    let maps = plate ? `<svg x="${left}" y="${top}" width="${1460*r}" height="${852*r}" viewBox="35 165 1460 852" preserveAspectRatio="none" overflow="hidden"><image href="${terrainUrl}" width="1522" height="1166" preserveAspectRatio="none"/></svg><rect id="dimmer" width="100%" height="100%" fill="#041124" opacity="0"/>` : DATA.layout
      .map(
        ([g, x, y, ds, paths]) =>
          `<g class="isle" style="--land:${C[g]}" data-g="${g}" transform="translate(${gs[g]}) scale(${dx} ${dy})" stroke="${C[g]}" fill="${C[g]}" stroke-linejoin="round">${paths.map((p, i) => `<path d="${p}" fill-opacity="${i < 4 ? 0.021 : 0.032}" stroke-opacity="${i % 4 === 2 ? 0.53 : i < 3 ? 0.17 : 0.32}" stroke-width="${i % 4 === 2 ? 1.05 : 0.68}" vector-effect="non-scaling-stroke"/>`).join('')}</g>`,
      )
      .join('')
    let paths = '',
      rays = ''
    for (let m of ms)
      for (let id of M[m.id].ids) {
        let [x, y] = positions[id],
          u = m.x,
          v = m.y,
          sg = (+id.slice(1) + m.id) % 2 === 0 ? 0.1 : -0.1
        let d = `M${x} ${y}Q${(x + u) / 2 + (v - y) * sg} ${(y + v) / 2 - (u - x) * sg} ${u} ${v}`
        paths += `<path data-q="${id}" data-m="${m.id}" ${byID[id].auto ? 'stroke-dasharray="5 4"' : ''} d="${d}" stroke="${C[byID[id].g]}" vector-effect="non-scaling-stroke"/>`
      }
    for (let p of ps)
      for (let j = 0; j < p.q.r.length; j++) {
        let a = (j - (p.q.r.length - 1) / 2) * 0.33
        rays += `<circle cx="${p.x + 11 * Math.cos(a)}" cy="${p.y + 11 * Math.sin(a)}" r=".94" fill="${p.c}"/>`
      }
    art.innerHTML =
      maps +
      `<g id="wires" fill="none">${paths}</g><g id="rays" opacity=".76">${rays}</g>`
    links = $$('#wires path').map((e) => [e, e.dataset.q, +e.dataset.m])
    land = $$('.isle')
    points = [...gs2, ...ps, ...ms]
    const focused = nodes.contains(dom.activeElement) ? focusKey(dom.activeElement) : null
    nodes.innerHTML = points
      .map((p, i) => {
        const g = p.type === 'g',
          q = p.type === 'q',
          label = g ? G[p.id][lang] : q ? p.id + ' ' + p.q.t[lang] : M[p.id].n[lang]
        const n = g ? (lang ? (slim() ? DATA.mini[p.id][1] : DATA.names[p.id]) : G[p.id][0]) : ''
        return `<button class="hit ${g ? 'group' : p.type}" style="--c:${p.c}" aria-label="${esc(label)}" data-id="${p.id}" data-idx="${i}">${g ? esc(n) + '<em>' + Q.filter((v) => v.g === p.g).length + '</em>' : '<i></i><span class="tag">' + esc(q ? p.id : lang ? DATA.men[p.id] : M[p.id].n[0]) + '</span>' + (q ? '<span class="name">' + esc(p.q.s[lang]) + '</span>' : '')}</button>`
      })
      .join('')
    points.forEach((p, i) => {
      const el = (p.el = nodes.children[i])
      p.tag = el.querySelector('.tag')
      p.name = el.querySelector('.name')
      el.onpointermove = (e) => {
        if (e.pointerType === 'mouse' && !touches.size && hover !== p) hint(p)
      }
      el.onpointerleave = hideTip
      el.onfocus = () => {
        if (el.matches(':focus-visible')) hint(p)
      }
      el.onblur = hideTip
      el.onclick = (e) => {
        if (!dragged || e.detail === 0) choose(p.type, p.id, el)
      }
    })
    position()
    paint()
    if (focused) {
      const el = $(focused)
      if (el?.tabIndex === 0) focus(focused)
      else focus('#side-title') || focus('[data-mode=all]')
    }
  }
  function paint() {
    let focus = hover,
      which = focus?.type,
      id = focus?.id,
      all = filtered()
    if (!focus && active) {
      which = 'q'
      id = active.i
    }
    const ids = new Set(
      (which === 'q'
        ? [byID[id]]
        : which === 'm'
          ? Q.filter((q) => q.keys.includes(id))
          : which === 'g'
            ? Q.filter((q) => q.g === id)
            : all
      ).map((x) => x.i),
    )
    const color = which || hasFilters(),
      specific = which === 'm' ? id : !which ? key : -1
    const ok = (m) => (specific >= 0 ? m === specific : M[m].ids.some((q) => ids.has(q)))
    if (plate) $('#dimmer').setAttribute('opacity',color ? 0.33 : 0)
    for (let [el, q, k] of links) {
      let lit = ids.has(q) && (specific < 0 || specific === k)
      el.setAttribute('stroke-opacity', plate ? (color && lit ? .76 : 0) : color ? (lit ? 0.87 : 0.043) : w < 650 ? 0.19 : 0.32)
      el.setAttribute('stroke-width', plate ? .96 : color && lit ? 1.55 : 0.8)
    }
    for (const island of land)
      island.setAttribute(
        'opacity',
        !color || Q.some((q) => q.g === +island.dataset.g && ids.has(q.i)) ? 1 : 0.32,
      )
    for (let p of points) {
      let lit =
        !color ||
        (p.type === 'q'
          ? ids.has(p.id)
          : p.type === 'm'
            ? ok(p.id)
            : Q.some((q) => q.g === p.id && ids.has(q.i)))
      p.el.classList.toggle('off', !lit)
      p.el.classList.toggle('lit',!!color && lit)
      p.el.classList.toggle(
        'isFocus',
        (which === p.type && id === p.id) ||
          (!which && ((p.type === 'g' && p.id === group) || (p.type === 'm' && p.id === key))),
      )
      p.highlight = !!color && lit
    }

    $('#rays').setAttribute('opacity', plate ? 0 : color ? 0.12 : w < 600 ? 0.36 : 0.86)
    showLabels()
  }
  function showLabels() {
    if (plate || !wide) return
    let boxes = [],
      compact = w < 950,
      tagLimit = compact ? 1.9 : 1.35
    // Keep full names and labels clear of other nodes at every zoom.
    const box = (x, y, ww, hh) => [x - ww / 2, y - hh / 2, x + ww / 2, y + hh / 2]
    const add = (r, force = false) => {
      if (
        !force &&
        (r[0] < 0 ||
          r[2] > w ||
          r[1] < 0 ||
          r[3] > h ||
          boxes.some((b) => b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]))
      )
        return false
      boxes.push(r)
      return true
    }
    for (let p of points) {
      if (p.type === 'g') {
        add(box(p.u, p.v, p.el.offsetWidth, 26), true)
      } else {
        add(box(p.u, p.v, 18, 18), true)
        p.tag.hidden = true
        if (p.name) p.name.hidden = true
      }
    }
    for (let p of points.filter((p) => p.type === 'm')) {
      if (scale < tagLimit && !p.highlight && (compact || ![0, 1, 3, 5, 7, 9, 12, 14, 15].includes(p.id)))
        continue
      let ww = lang ? DATA.men[p.id].length * 7.3 + 11 : 66
      p.tag.hidden = !add(box(p.u, p.v + 20, ww, 18))
    }
    for (let p of points.filter((p) => p.type === 'q')) {
      if (scale >= tagLimit || p.highlight || (!compact && w > 1080))
        p.tag.hidden = !add(box(p.u, p.v - 18, 33, 15))
      if (scale >= tagLimit + 0.4 || p.highlight)
        p.name.hidden = !add(box(p.u, p.v + 23, (lang ? 7.6 : 14.5) * p.q.s[lang].length + 12, 22))
    }
  }
  function position() {
    stage.classList.toggle('zoomed', scale > 1)
    panX = Math.max(-(scale - 1) * w, Math.min(0, panX))
    panY = Math.max(-(scale - 1) * h, Math.min(0, panY))
    art.setAttribute('transform', `translate(${panX} ${panY}) scale(${scale})`)
    const pane = $('#side')
    const coveredAt = !pane.hidden && getComputedStyle(pane).position === 'absolute'
      ? pane.getBoundingClientRect().top - stage.getBoundingClientRect().top - 18 : h
    for (let p of points) {
      p.u = p.x * scale + panX
      p.v = p.y * scale + panY
      if(plate) {
        const factor=plateScale*scale, group=p.type==='g'
        p.el.style.width=Math.max(group ? 50 : 22, (group ? geometry[p.id][2]+9 : 29)*factor)+'px'
        p.el.style.height=Math.max(21,(group ? 42 : 29)*factor)+'px'
        if (!group) p.el.style.setProperty('--dot',Math.max(9,(p.type==='m'?16:18)*factor)+'px')
      }
      p.el.style.left = p.u + 'px'
      p.el.style.top = p.v + 'px'
      p.el.tabIndex = p.u < 0 || p.v < 0 || p.u > w || p.v > coveredAt ? -1 : 0
    }
    showLabels()
    updateZoom()
  }
  function hint(p) {
    hover = p
    paint()
    tip.hidden = false
    tip.style.setProperty('--c', p.c)
    tip.innerHTML =
      p.type === 'g'
        ? `<b>${esc(G[p.id][lang])}</b>${pc(Q.filter((q) => q.g === p.id).length)} · ${t('点击查看关联难题', 'Select to view problems')}`
        : p.type === 'q'
          ? `<b>${p.id} · ${esc(G[p.g][lang])}</b>${esc(p.q.t[lang])}`
          : `<b>${esc(M[p.id].n[lang])} · ${pc(M[p.id].ids.length)}</b>${esc(M[p.id].d[lang])}`
    tip.style.left = Math.max(6, Math.min(w - tip.offsetWidth - 7, p.u - tip.offsetWidth / 2)) + 'px'
    tip.style.top =
      (p.v > tip.offsetHeight + 32
        ? p.v - tip.offsetHeight - 21
        : Math.min(h - tip.offsetHeight - 8, p.v + 23)) + 'px'
  }
  function hideTip() {
    if (!hover) return
    hover = null
    tip.hidden = true
    paint()
  }
  function zoomAt(n, x = w / 2, y = h / 2) {
    hideTip()
    let z = Math.max(1, Math.min(4.2, n))
    panX = x - ((x - panX) * z) / scale
    panY = y - ((y - panY) * z) / scale
    scale = z
    position()
  }
  stage.onkeydown = (e) => {
    const dir = { ArrowLeft:[1,0], ArrowRight:[-1,0], ArrowUp:[0,1], ArrowDown:[0,-1] }[e.key]
    if (!dir || scale === 1 || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    focus('#stage')
    hideTip()
    panX += dir[0] * w * .2
    panY += dir[1] * h * .2
    position()
  }
  stage.onwheel = (e) => {
    if (e.ctrlKey || e.metaKey || (!wide && !e.altKey)) return
    e.preventDefault()
    let r = stage.getBoundingClientRect()
    zoomAt(scale * Math.exp(-e.deltaY * 0.002), e.clientX - r.left, e.clientY - r.top)
  }
  stage.ondblclick = (e) => {
    if (e.target.closest('button')) return
    let r = stage.getBoundingClientRect()
    zoomAt(scale >= 2.8 ? 1 : scale * 1.8, e.clientX - r.left, e.clientY - r.top)
  }
  stage.onpointerdown = (e) => {
    if (e.button !== 0) return
    hideTip()
    dragged = false
    started = [e.clientX, e.clientY]
    touches.set(e.pointerId, started)
    prevPinch = 0
  }
  stage.onpointermove = (e) => {
    let old = touches.get(e.pointerId)
    if (!old) return
    let x = e.clientX,
      y = e.clientY
    if (touches.size === 1 && !dragged && Math.hypot(x - started[0], y - started[1]) < 5) return
    dragged = true
    stage.classList.add('drag')
    try {
      stage.setPointerCapture(e.pointerId)
    } catch {}
    touches.set(e.pointerId, [x, y])
    if (touches.size === 2) {
      let [a, b] = [...touches.values()],
        dist = Math.hypot(a[0] - b[0], a[1] - b[1]),
        r = stage.getBoundingClientRect()
      if (prevPinch) zoomAt((scale * dist) / prevPinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top)
      prevPinch = dist
    } else if (scale > 1) {
      panX += x - old[0]
      panY += y - old[1]
      position()
    }
  }
  for (let k of ['pointerup', 'pointercancel'])
    listen(window, k, (e) => {
      touches.delete(e.pointerId)
      if (!touches.size) stage.classList.remove('drag')
    })

  function smallQ(q) {
    return `<button class="smallQ" data-q="${q.i}"><code style="color:${C[q.g]}">${q.i}</code><span>${esc(q.t[lang])}</span></button>`
  }
  function refName(k) {
    return esc(S[k][lang * 3])
  }
  function refDetails(k, q) {
    let f = I[k]
    return `<details><summary>${refName(k)}<small>${tr(q.rel[k])}</small></summary><p>${esc(f[4 + lang])}</p><p>${tr(f[3])} · ${esc(f[6 + lang])}</p>${ext(S[k][2], t('查看原始来源', 'Open source'))}</details>`
  }
  function side() {
    let pane = $('#side'),
      q = active
    pane.hidden = !wide || panelDismissed || (!q && !hasFilters())
    if (pane.hidden) {
      pane.innerHTML = ''
      return
    }
    let title = q
      ? q.i
      : group >= 0
        ? esc(G[group][lang])
        : key >= 0
          ? esc(M[key].n[lang])
          : project
            ? esc(projectName(project))
            : t('筛选结果', 'Results')
    let close = btn('sideClose', 'close', t('关闭详情', 'Close details'))
    let heading = `<div class="sideTop">${q && hasFilters() ? '<button id="backList">' + icon('list') + t('返回结果', 'Back to results') + '</button>' : '<b>' + (q ? esc(G[q.g][lang]) : pc(filtered().length)) + '</b>'}${close}</div>`
    let inside
    if (q) {
      const sharedSources = Q.filter((x) => x !== q && x.r.some((source) => q.r.includes(source))).slice(0, 3)
      const similar = Q.filter((x) => x !== q)
        .map((x) => [x, x.keys.filter((k) => q.keys.includes(k)).length])
        .filter((a) => a[1])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
      inside = `<h2 id="side-title" tabindex="-1"><code style="color:${C[q.g]}">${title}</code>　${esc(q.t[lang])}</h2>
  ${!matches(q) ? '<p>' + t('此题不在当前筛选结果中，筛选条件未改变。', 'This problem is outside the current results. Your filters are unchanged.') + '</p>' : ''}
  ${ext(url(q), icon('book') + t('阅读完整解答', 'Read full answer'), 'primary')}
  <h3>${t('关联检查项', 'Related checks')}</h3>${q.auto ? '<p class="match-status">' + (q.keys.length ? t('按关键词自动匹配，待复核', 'Keyword match · pending review') : t('暂未匹配到排查要点，待复核', 'No matching check yet · pending review')) + '</p>' : ''}<div class="sideTags">${q.keys.map((k) => `<button data-mech="${k}">${esc(M[k].n[lang])}</button>`).join('')}</div>
  <h3>${t('排查建议', 'How to investigate')}</h3><p>${esc(q.first[lang])}</p>
  <h3>${t('如何验证', 'How to verify')}</h3><p>${esc(q.test[lang])}</p>
  <h3>${t('参考来源', 'Sources')} · ${q.r.length}</h3>${q.r.map((k) => refDetails(k, q)).join('')}
  ${sharedSources.length ? '<h3>' + t('引用相同来源的难题', 'Problems citing the same sources') + '</h3>' + sharedSources.map(smallQ).join('') : ''}
  ${similar.length ? '<h3>' + t('共享排查要点的难题', 'Problems with shared checks') + '</h3>' + similar.map((v) => smallQ(v[0])).join('') : ''}`
    } else {
      let r = filtered()
      inside = `<h2 id="side-title" tabindex="-1">${title}</h2>${key >= 0 ? '<p>' + esc(M[key].d[lang]) + '</p>' : ''}${project ? '<p>' + t('这些题目引用了该项目的资料。引用不代表项目存在相应故障。', 'These problems cite this project. A citation does not imply the project has the fault.') + '</p>' : ''}${!r.length ? `<p>${t('未找到匹配的难题，请尝试其他关键词。', 'No matching problems. Try broadening your search.')}</p><button class="primary" data-clear>${t('返回全景', 'Return to overview')}</button>` : ''}<div style="margin-top:14px">${r.map(smallQ).join('')}</div>`
    }
    pane.innerHTML = '<div class="sheet">' + heading + inside + '</div>'
    $('#sideClose').onclick = dismissPanel
    $('#backList')?.addEventListener('click', () => {
      active = null
      refresh()
      focus('#side-title')
      onView(wide)
    })
  }

  function refresh() {
    const language = t('zh-CN', 'en')
    const languageChanged = $('#atlas').lang !== language
    $('#atlas').lang = language
    controls()
    side()
    // Search input and combined filters only need a repaint if the panel
    // dimensions and the current locale are unchanged.
    if (languageChanged || !points.length || w !== stage.clientWidth || h !== stage.clientHeight) {
      map()
    } else {
      position()
      paint()
    }
  }
  function openMethod(n = 0) {
    if ($('#method').open) return
    methodLang = lang
    closePick()
    methodTab = n
    sourceQuery = sourceKind = sourceCheck = ''
    drawMethod()
    $('#method').showModal()
    lockScroll()
    $('#methodBody').scrollTop = 0
    focus('#methodClose')
  }
  function drawMethod() {
    const t = (a, b) => methodLang ? b : a
    const label = (s) => methodLang ? L[s] || s : s
    const focused = $('#method').contains(dom.activeElement) ? focusKey(dom.activeElement) : null
    $('#method').lang = t('zh-CN', 'en')
    $('.dialogHead').innerHTML =
      `<h2 id="rules-heading">${t('选题规则与数据来源', 'Selection criteria & data sources')}</h2><button class="tool" id="methodLang">${icon('globe')}${t('EN', '中文')}</button><button id="methodClose" class="tool" aria-label="${t('关闭', 'Close')}">${icon('close')}</button>`
    $('#methodClose').onclick = () => $('#method').close()
    $('#methodLang').onclick = () => {
      methodLang = 1 - methodLang
      drawMethod()
    }
    $('#tabs').innerHTML = [
      t('选题规则', 'Criteria'),
      t('来源目录', 'Sources') + ' · ' + keys.length,
      t('抽样汇总', 'Sample summary'),
    ]
      .map((s, i) => `<button data-tab="${i}" aria-pressed="${i === methodTab}" class="${i === methodTab ? 'act' : ''}">${s}</button>`)
      .join('')
    let b = $('#methodBody')
    b.scrollTop = 0
    if (methodTab === 0) {
      b.innerHTML = `<div class="meta">${t('工程难题库', 'Engineering problems')}　·　${t('本版数据截至', 'Data as of')} ${esc(DATA.date.replaceAll('-', '.'))}</div>
 <h3>${t('哪些工程难题会被收录？', 'Which problems do we include?')}</h3>
 <p>${t('我们从开源项目的 GitHub Issues、开发者社区和企业一线实践中收集问题，优先关注开发者能观察到、能定位、能验证修复效果的故障。', 'We collect problems from GitHub issues, developer communities and engineering teams. We prioritize failures that developers can observe, diagnose and test after a fix.')}</p>
 <dl class="criteria">
 <div><dt>${t('普遍性', 'Recurrence')}</dt><dd>${t('不同项目中是否反复出现相似症状？', 'Do similar symptoms recur across projects?')}</dd></div>
 <div><dt>${t('影响程度', 'Impact')}</dt><dd>${t('即使很少发生，是否也可能造成重复扣款、越权操作等严重后果？', 'Could even a rare failure cause duplicate charges or unauthorized actions?')}</dd></div>
 <div><dt>${t('覆盖范围', 'Coverage')}</dt><dd>${t('现有解答是否遗漏了关键的触发条件或排查步骤？', 'Do existing answers miss a critical trigger or diagnostic step?')}</dd></div>
 <div><dt>${t('可验证性', 'Testability')}</dt><dd>${t('能否用日志、回执或回归测试确认问题已经解决？', 'Can logs, receipts or regression tests confirm the fix?')}</dd></div>
 </dl>
 <h3>${t('每周如何更新？', 'How do weekly updates work?')}</h3>
 <p>${t('每周复核新报告和实践案例，比较出错环节、触发条件和修复方法。排查路径相同的，补充到已有题目中。需要不同排查步骤或验证方法的，单独立题。', 'Each week we review new reports and case studies, comparing the failing step, trigger and fix. We add evidence to an existing entry when the diagnostic steps match. A distinct investigation or verification method warrants a separate entry.')}</p>
 <h3>${t('如何核对来源？', 'How do we assess sources?')}</h3>
 <p>${t('同一链接只计一次，可以被多道题引用。每条材料都注明查阅范围。故障报告直接对应题目的核心症状，相邻案例只涉及部分现象，技术文档和研究资料用于解释原理或提供验证方法。', 'Each URL counts once, even when several entries cite it. We record what we reviewed. Failure reports match the core symptom, related cases illustrate part of it, and technical documentation and research help explain mechanisms or tests.')}</p>
 <div class="rulelinks"><button data-tab="1" class="textLink">${icon('book')}${t('浏览来源目录', 'Browse sources')}</button><button data-tab="2" class="textLink">${icon('list')}${t('查看初始抽样汇总', 'View the initial sample summary')}</button></div>
 <h3>${t('怎样读这张图？', 'How to read the map')}</h3>
 <p>${t('等高线把同一领域的题目放在一起。亮点代表难题，周围的微点表示引用数量。金色菱形代表从解答中归纳的排查要点，点击后可沿连线找到适用的题目。', 'Contours group problems by domain. Bright dots represent problems, with a tiny dot for each citation. Select a gold diamond to see which problems share a check drawn from the answers.')}</p>
 <p>${t('连线来自编辑归纳或关键词匹配。虚线表示按关键词自动匹配的要点，题目详情会标注待复核。位置和面积为阅读布局服务。题目数量仅反映本期收录情况，不能用来估算故障发生率或比较项目质量。', 'Editors assign checks or suggest them through keyword matching. Dashed links indicate keyword matches awaiting review. The problem details flag these suggestions. Position and area serve the layout. Counts describe catalog coverage and cannot estimate incident rates or compare project quality.')}</p>
 <p>${ext(repo + '/blob/main/problems/catalog.json', t('查看题库原始数据', 'View catalog data'))}　·　${ext(repo + '/issues/new', t('提交新案例', 'Suggest a case'))}</p>`
    } else if (methodTab === 1) {
      const kinds = [...new Set(keys.map((k) => I[k][0]))]
      const github = (k) => I[k][1] === 'GitHub Issues'
      const nGit = keys.filter(github).length,
        nRelated = Q.filter((q) => q.r.some(github)).length,
        nDirect = Q.filter((q) => q.r.some((k) => github(k) && q.rel[k] === '故障报告')).length
      b.innerHTML = `<p class="lead">${t('每条来源具体支持什么？', 'What does each source support?')}</p>
 <p>${t('展开查看原始链接、查阅范围和所关联的题号。故障报告对应核心症状，相邻案例仅覆盖部分现象。引用资料不代表已独立复现，也不代表项目当前仍有该问题。', 'Expand a source for the original link, review scope and related questions. A failure report matches the core symptom. A related case covers only part of it. Citations do not establish independent reproduction or a current defect.')}</p>
 <details><summary>${t('来源构成与证据覆盖', 'Source breakdown and evidence coverage')}</summary>
 <p>${[...new Set(keys.map((k) => I[k][2]))].map((o) => esc(label(o)) + ' · ' + keys.filter((k) => I[k][2] === o).length).join('　/　')}</p>
 <p>${t(`${nGit} 条 GitHub Issue 关联 ${nRelated} 道题，其中 ${nDirect} 道题至少有一份报告直接对应核心症状。`, `${nGit} GitHub issues relate to ${nRelated} problems. For ${nDirect} of those problems, at least one report directly matches the core symptom.`)}</p></details>
 <div class="filters"><label class="search">${icon('search')}<input id="sfind" value="${esc(sourceQuery)}" placeholder="${t('搜索项目、题号或来源', 'Project, ID or source')}" aria-label="${t('搜索来源', 'Find sources')}"></label>
 ${options('kind', [['', t('全部类型', 'All types')], ...kinds.map((s) => [s, label(s) + ' · ' + keys.filter((k) => I[k][0] === s).length])], sourceKind, t('来源类型', 'Type'))}
 ${options('check', [['', t('全部查阅范围', 'Review scope')], ...[...new Set(keys.map((k) => I[k][3]))].map((s) => [s, label(s)])], sourceCheck, t('查阅范围', 'Review scope'))}</div>
 <div id="directory"></div>`
      $('#sfind').oninput = (e) => {
        sourceQuery = e.target.value
        directory()
      }
      $('#kind').onchange = (e) => {
        sourceKind = e.target.value
        directory()
      }
      $('#check').onchange = (e) => {
        sourceCheck = e.target.value
        directory()
      }
      directory()
    } else {
      const found = DATA.repos.reduce((total, row) => total + row[1], 0)
      const included = DATA.repos.reduce((total, row) => total + row[2], 0)
      const perRepo = 40, sampled = DATA.repos.length * perRepo
      b.innerHTML = `<p class="lead">${t('初始调研如何抽样？', 'How was the initial sample drawn?')}</p>
 <p>${t('以下是附件提供的历史调研汇总，与本版题库正式引用的来源不是同一口径。逐题使用的材料和查阅范围见「来源目录」。', 'These historical totals describe the initial study, not the set of references cited by the live catalog. See Sources for cited references and their review scope.')}</p>
 <div class="facts"><div><b>${found.toLocaleString('en-US')}</b>${t('检索到的 Issue', 'Issues found')}</div><div><b>${sampled}</b>${t('分层随机样本', 'Issues sampled')}</div><div><b>${included}</b>${t('纳入分析的报告', 'Reports included')}</div></div>
 <p>${t('调研记录覆盖 2026 年 11 月 23 日至 12 月 22 日（UTC）创建的 Issue，包含开放和已关闭状态。为避免大仓库主导结果，调研按项目分层，每个仓库取 40 条。纳入分析不代表已逐条独立复现。', 'The study covers open and closed issues created November 23 to December 22, 2026 (UTC). It sampled 40 issues per repository to limit the effect of repository size. Inclusion does not imply independent reproduction.')}</p>
 <table id="sampleSummary"><thead><tr>${[t('GitHub 仓库', 'Repository'), t('检索到', 'Found'), t('抽样', 'Sampled'), t('纳入', 'Included')].map((s) => '<th scope="col">' + s + '</th>').join('')}</tr></thead>
 <tbody>${DATA.repos.map(([name, n, used]) => `<tr><td>${ext('https://github.com/' + name + '/issues', esc(name))}</td><td>${n.toLocaleString('en-US')}</td><td>${perRepo}</td><td>${used}</td></tr>`).join('')}</tbody></table>`
    }
    if (focused) focus(focused) || focus(`[data-tab="${methodTab}"]`)
  }
  function directory() {
    const t = (a, b) => methodLang ? b : a
    const tr = (s) => esc(methodLang ? L[s] || s : s)
    const r = keys.filter((k) => {
      let f = I[k],
        str = [...S[k], f[1], tr(f[1]), ...Q.filter((q) => q.r.includes(k)).map((q) => q.i)]
          .join(' ')
          .toLowerCase()
      return (
        (!sourceKind || sourceKind === f[0]) &&
        (!sourceCheck || sourceCheck === f[3]) &&
        terms(sourceQuery).every((t) => str.includes(t))
      )
    })
    $('#directory').innerHTML =
      `<div class="meta">${r.length} / ${keys.length} ${t('条来源', 'sources')}</div>` +
      r
        .map((k) => {
          let f = I[k],
            qs = Q.filter((q) => q.r.includes(k))
          return `<details><summary>${esc(S[k][methodLang * 3])}<small>${tr(f[0])} · ${qs.map((q) => q.i).join(' / ')}</small></summary><p>${esc(f[4 + methodLang])}</p><small>${tr(f[1])} · ${tr(f[2])} · ${tr(f[3])}</small><p>${esc(f[6 + methodLang])}</p><p>${ext(S[k][2], t('查看原文', 'Open original'))}</p>${qs.map((q) => `<button data-q="${q.i}">${q.i} · ${tr(q.rel[k])}</button>`).join('')}</details>`
        })
        .join('')
  }
  $('#method').onclick = (e) => {
    if (e.target === $('#method')) {
      let b = e.target.getBoundingClientRect()
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        e.target.close()
    }
  }

  $('#method').onclose = lockScroll
  const observer = new ResizeObserver(() => {
    if (stage.clientWidth !== w || stage.clientHeight !== h) map()
  })
  observer.observe(stage)
  listen(window, 'resize', () => {
    closePick()
    controls()
  })
  function setFilters(state) {
    ({ group, key, project, channel, query } = state)
    allowed = new Set(state.ids)
  }
  return {
    expand(id){
      if (byID[id]) active = byID[id]
      if (!wide) toggleWide()
      if (active) { refresh(); focus('#side-title') }
    },
    collapse(){if (wide) toggleWide()},
    openMethod,
    isOverlayOpen() {
      return wide || $('#method').open
    },
    sync(state) {
      setFilters(state)
      active = null
      panelDismissed = false
      returnFocus = null
      reset()
      hideTip()
      closePick()
      refresh()
    },
    destroy() {
      listeners.abort()
      observer.disconnect()
      wide = false
      $('#method').onclose = null
      $('#method').close()
      $('#expandedMap').close()
      lockScroll()
      dom.replaceChildren()
    },
  }
}
