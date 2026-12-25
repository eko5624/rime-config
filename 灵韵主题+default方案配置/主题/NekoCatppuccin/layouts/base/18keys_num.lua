-- SPDX-License-Identifier: GPL-3.0-or-later
local A = require("actions")
local K = require("layouts.factory")
local Kit = require("layouts.kit")
local F = require("style.metrics")

local rows = {
  require("layouts.number_row").number_row(),
  Kit.row({
    Kit.letter("w", { tap = "q", up = "`", label = " Q ", symbol = "`", popup = { "Q", "q" } }),
    Kit.letter("e", { tap = "w", up = "\"", label = "W E", symbol = "\"", popup = { "W", "E", "w", "e" } }),
    Kit.letter("r", { tap = "r", up = "+", label = "R T", symbol = "+", popup = { "R", "T", "r", "t" } }),
    Kit.letter("t", { tap = "y", up = "-", down = A.KeyboardEditor, label = " Y ", symbol = "-", popup = { "Y", "y" } }),
    Kit.letter("y", { tap = "u", up = ":", label = " U ", symbol = ":", popup = { "U", "u" } }),
    Kit.letter("u", { tap = "i", up = "?", label = "I O", symbol = "?", popup = { "I", "O", "i", "o", "?", "¿" } }),
    Kit.letter("p", { tap = "p", up = "\\", label = " P ", symbol = "\\", popup = { "P", "p" } })
  }),
  Kit.row({
    K.spacer(F.width.main_spacer),
    Kit.letter("s", { tap = "a", up = "×", label = " A ", symbol = "×", popup = { "A", "a" } }),
    Kit.letter("d", { tap = "s", up = "÷", label = "S D", symbol = "÷", popup = { "S", "D", "s", "d" } }),
    Kit.letter("f", { tap = "f", up = "<", label = "F G", symbol = "<", popup = { "F", "G", "f", "g" } }),
    Kit.letter("h", { tap = "h", up = "=", label = " H ", symbol = "=", popup = { "H", "h" } }),
    Kit.letter("j", { tap = "j", up = ">", label = "J K", symbol = ">", popup = { "J", "K", "j", "k" } }),
    Kit.letter("k", { tap = "l", up = "'", label = " L ", symbol = "'", popup = { "L", "l", "·", "§" } }),
    K.spacer(F.width.main_spacer)
  }),
  Kit.row({
    K.shift { width = F.width.wide_func },
    Kit.letter("x",
      { tap = "z", up = "SelectAll", label = " Z ", label_symbol = { { text = "ic@select-all" } }, popup = { "Z", "z" } }),
    Kit.letter("c",
      { tap = "x", up = "Copy", label = "X C", label_symbol = { { text = "ic@content-copy" } }, popup = { "X", "C", "x", "c" } }),
    Kit.letter("v",
    { tap = "v", up = "Paste", down = A.WindowClipboard, label = " V ", label_symbol = { { text = "ic@content-paste" } }, popup = { "V", "v", A.VariantReplace } }),
    Kit.letter("b",
      { tap = "b", up = "Cut", label = "B N", label_symbol = { { text = "ic@content-cut" } }, popup = { "B", "N", "b", "n" } }),
    Kit.letter("n",
      { tap = "m", up = "~", label = " M ", label_symbol = { { text = "~" } }, popup = { "M", "m" } }),
    K.backspace { width = F.width.wide_func }
  }),
  require("layouts.action_row")({})
}

return K.keyboard {
  name = "18键布局",
  key_xlit = "qwertyuiopasdfghjklzxcvbnm>qwwrryuiipassffhjjlzxxvbbm",
  rows = rows
}
