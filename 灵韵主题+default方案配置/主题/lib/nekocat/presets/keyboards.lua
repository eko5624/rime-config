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
  wubi86                = safe_require("nekocat.layouts.base.7columns"),
  wanxiang_zrm          = merge(kb47, keyboard { name = "万象·自然码" }),
  wanxiang_zrm_18keys   = safe_require("nekocat.layouts.base.37keys"),
  wanxiang_pinyin       = merge(kb47, keyboard { name = "万象·全拼" }),
  wanxiang_t9           = safe_require("nekocat.layouts.base.17keys"),
  wanxiang_english      = merge(kb47, keyboard { name = "万象英文" }),
  t9_number             = merge(kb_number, keyboard { ascii_mode = true })
}

return tk
