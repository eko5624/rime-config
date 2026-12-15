-- ========================================================================
-- 预设键盘布局 (TextKeyboard)
-- ========================================================================
local kb26 = safe_require("nekocat.layouts.base.26keys_num")
local kb_number = safe_require("nekocat.layouts.special.number")

---@type { [string]: TextKeyboard }
local tk = {
  default               = kb26,
  calculator            = safe_require("nekocat.layouts.special.calculator"),
  editor                = safe_require("nekocat.layouts.special.editor"),
  number                = kb_number,
  settings              = safe_require("nekocat.layouts.special.settings"),
  wubi86                = safe_require("nekocat.layouts.base.7columns"),
  wanxiang_zrm          = merge(kb26, keyboard { name = "万象·自然码" }),
  wanxiang_zrm_18keys   = safe_require("nekocat.layouts.base.18keys_num"),
  wanxiang_pinyin       = merge(kb26, keyboard { name = "万象·全拼" }),
  wanxiang_t9           = safe_require("nekocat.layouts.base.t9"),
  wanxiang_english      = merge(kb26, keyboard { name = "万象英文" }),
  t9_number             = merge(kb_number, keyboard { ascii_mode = true }),
  english            = merge(kb26,
    keyboard { name = "英文布局", ascii_mode = true, rows = { [5] = { keys = { [6] = key { click = "KeyboardDefault" } } } } })
}

return tk
