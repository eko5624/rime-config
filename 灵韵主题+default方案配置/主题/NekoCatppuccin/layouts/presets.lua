-- SPDX-License-Identifier: GPL-3.0-or-later
-- 预设键盘注册表：模块组装与派生变体集中在此

local A = require("actions")
local K = require("layouts.factory")
local kb26 = require("layouts.base.26keys_num")
local kb_number = require("layouts.special.number")

local MODULES = {
  default = "layouts.base.26keys_num",
  calculator = "layouts.special.calculator",
  editor = "layouts.special.editor",
  number = "layouts.special.number",
  settings = "layouts.special.settings",
  wubi86 = "layouts.base.26keys_num",
  wanxiang_zrm = "layouts.base.26keys_num",
  wanxiang_zrm_18keys = "layouts.base.18keys_num",
  wanxiang_pinyin = "layouts.base.26keys_num",
  wanxiang_t9 = "layouts.base.t9",
  wanxiang_t9_26 = "layouts.base.t9_26"
}

---@type { [string]: TextKeyboard }
local tk = {}
for id, module in pairs(MODULES) do
  tk[id] = require(module)
end

tk.t9_number = K.extend(kb_number, { ascii_mode = true })
tk.english = K.extend(kb26, {
  name = "英文",
  ascii_mode = true,
  rows = { [5] = { keys = { [6] = key { actions = { click = A.KeyboardDefault } } } } }
})

local function register_generated(module)
  for id, layout in pairs(require(module)) do
    tk[id] = layout
  end
end

return tk
