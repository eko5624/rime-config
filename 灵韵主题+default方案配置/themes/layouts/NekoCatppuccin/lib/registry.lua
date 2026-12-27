-- SPDX-License-Identifier: GPL-3.0-or-later
-- 预设键盘注册表：集中声明基础键盘、派生变体与动态键盘

local A = require("actions")
local K = require("lib.factory")

--- 基础布局 id -> 布局模块路径
local BASE_LAYOUTS = {
  default = "keyboards.base.26keys_num",
  calculator = "keyboards.special.calculator",
  editor = "keyboards.special.editor",
  number = "keyboards.special.number",
  settings = "keyboards.special.settings",
  wubi86 = "keyboards.base.7columns",
  wanxiang_zrm = "keyboards.base.26keys_num",
  wanxiang_zrm_18keys = "keyboards.base.18keys_num",
  wanxiang_pinyin = "keyboards.base.26keys_num",
  wanxiang_t9 = "keyboards.base.t9",
  wanxiang_t9_26 = "keyboards.base.t9_26"
}

local function build_layouts()
  ---@type { [string]: TextKeyboard }
  local layouts = {}

  for id, module in pairs(BASE_LAYOUTS) do
    layouts[id] = require(module)
  end

  layouts.t9_number = K.extend(require("keyboards.special.number"),
    { ascii_mode = true })
  layouts.english = K.extend(require("keyboards.base.26keys_num"), {
    name = "英文",
    ascii_mode = true,
    rows = { [5] = { keys = { [6] = key { actions = { click = A.KeyboardDefault } } } } }
  })

  return layouts
end

return build_layouts()
