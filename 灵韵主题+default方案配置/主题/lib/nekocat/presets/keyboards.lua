-- ========================================================================
-- 预设键盘布局 (TextKeyboard)
-- ========================================================================
local kb47 = safe_require("nekocat.layouts.base.47keys")
local kb_number = safe_require("nekocat.layouts.special.number")

---@type { [string]: TextKeyboard }
local tk = {
  default               = kb47,
  calculator            = safe_require("nekocat.layouts.special.calculator"),
  editor                = safe_require("nekocat.layouts.special.editor"),
  number                = kb_number,
  settings              = safe_require("nekocat.layouts.special.settings"),
  wubi86                = kb47,
  wubi86_7columns       = safe_require("nekocat.layouts.base.7columns"),
  wanxiang_zrm          = kb47,
  wanxiang_zrm_18keys   = safe_require("nekocat.layouts.base.37keys"),
  wanxiang_pinyin       = kb47,
  wanxiang_t9           = safe_require("nekocat.layouts.base.17keys"),
  wanxiang_english      = merge(kb47, keyboard { name = "万象英文" }),
  t9_number             = merge(kb_number, keyboard { ascii_mode = true }),
  english               = merge(kb_number,
    keyboard { name = "英文布局", ascii_mode = true, rows = { [5] = { keys = { [6] = key { click = "KeyboardDefault" } } } } })
}

return tk
