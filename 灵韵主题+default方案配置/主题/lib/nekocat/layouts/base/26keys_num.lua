local K = safe_require("nekocat.layouts._factory")
local F = safe_require("nekocat.style.font_offset")

local keyboard = K.keyboard {
  name = "默认布局",
  key_symbol_offset_y = F.offset.main_symbol_y,
  rows = {
    safe_require("nekocat.layouts._number_row").number_row(),
    row {
      keys = {
        K.key("q", { label = { { text = " Q " } }, click = "q", label_symbol = { { text = "`", scale = 1.5 } }, swipe_up = "`", popup = { "Q" } }),
        K.key("w", { label = { { text = " W " } }, click = "w", label_symbol = { { text = "~" } }, swipe_up = "~", popup = { "W" } }),
        K.key("e", { label = { { text = " E " } }, click = "e", label_symbol = { { text = "+" } }, swipe_up = "+", popup = { "E" } }),
        K.key("r", { label = { { text = " R " } }, click = "r", label_symbol = { { text = "-" } }, swipe_up = "-", popup = { "R" } }),
        K.key("t", { label = { { text = " T " } }, click = "t", label_symbol = { { text = "\"" } }, swipe_up = "\"", popup = { "T" } }),
        K.key("y", { label = { { text = " Y " } }, click = "y", label_symbol = { { text = "<" } }, swipe_up = "<", popup = { "Y" } }),
        K.key("u", { label = { { text = " U " } }, click = "u", label_symbol = { { text = "=" } }, swipe_up = "=", popup = { "U" } }),
        K.key("i", { label = { { text = " I " } }, click = "i", label_symbol = { { text = ">" } }, swipe_up = ">", popup = { "I" } }),
        K.key("o", { label = { { text = " O " } }, click = "o", label_symbol = { { text = "_" } }, swipe_up = "_", popup = { "O" } }),
        K.key("p", { label = { { text = " P " } }, click = "p", label_symbol = { { text = "\\" } }, swipe_up = "\\", popup = { "P" } })
      }
    },
    row {
      keys = {
        K.spacer(F.width.main_spacer),
        K.key("a", { label = { { text = " A " } }, click = "a", label_symbol = { { text = "?" } }, swipe_up = "?", popup = { "A", "?", "¿" } }),
        K.key("s", { label = { { text = " S " } }, click = "s", label_symbol = { { text = "×" } }, swipe_up = "×", popup = { "S" } }),
        K.key("d", { label = { { text = " D " } }, click = "d", label_symbol = { { text = "÷" } }, swipe_up = "÷", popup = { "D" } }),
        K.key("f", { label = { { text = " F " } }, click = "f", label_symbol = { { text = "{" } }, swipe_up = "{", popup = { "F" } }),
        K.key("g", { label = { { text = " G " } }, click = "g", label_symbol = { { text = "ic@apps" } }, popup = { "G", "WindowMenu" }, swipe_down = "KeyboardEditor" }),
        K.key("h", { label = { { text = " H " } }, click = "h", label_symbol = { { text = "}" } }, swipe_up = "}", popup = { "H" } }),
        K.key("j", { label = { { text = " J " } }, click = "j", label_symbol = { { text = "|" } }, swipe_up = "|", popup = { "J" } }),
        K.key("k", { label = { { text = " K " } }, click = "k", label_symbol = { { text = ":" } }, swipe_up = ":", popup = { "K", "·", "§" } }),
        K.key("l", { label = { { text = " L " } }, click = "l", label_symbol = { { text = ";" } }, swipe_up = ";", popup = { "L" } }),
        K.spacer(F.width.main_spacer)
      }
    },
    row {
      keys = {
        K.shift { width = F.width.wide_func },
        K.key("z", { label = { { text = " Z " } }, click = "z", label_symbol = { { text = "ic@select-all" } }, swipe_up = "SelectAll", popup = { "Z" } }),
        K.key("x", { label = { { text = " X " } }, click = "x", label_symbol = { { text = "ic@content-cut" } }, swipe_up = "Cut", popup = { "X" } }),
        K.key("c", { label = { { text = " C " } }, click = "c", label_symbol = { { text = "ic@content-copy" } }, swipe_up = "Copy", popup = { "C" } }),
        K.key("v", { label = { { text = " V " } }, click = "v", label_symbol = { { text = "ic@content-paste" } }, swipe_up = "Paste", popup = { "V" }, swipe_down = "WindowClipboard" }),
        K.key("b", { label = { { text = " B " } }, click = "b", label_symbol = { { text = "ic@ideogram-cjk" } }, popup = { "ZiTools", "B" } }),
        K.key("n", { label = { { text = " N " } }, click = "n", label_symbol = { { text = "ic@page-first" } }, swipe_up = "Page_Up", popup = { "N" } }),
        K.key("m", { label = { { text = " M " } }, click = "m", label_symbol = { { text = "ic@page-last" } }, swipe_up = "Page_Down", popup = { "M" } }),
        K.backspace { width = F.width.wide_func }
      }
    },
    safe_require("nekocat.layouts._action_row")({ mode_switch = true }).action
  }
}

return keyboard