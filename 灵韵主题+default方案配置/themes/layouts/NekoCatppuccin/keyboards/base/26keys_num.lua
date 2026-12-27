-- SPDX-License-Identifier: GPL-3.0-or-later
local A = require("actions")
local K = require("lib.factory")
local Kit = require("lib.kit")
local Rows = require("lib.rows")
local F = require("layout_metrics")

local rows = {
  Rows.number_row(),
  Kit.row({
    Kit.letter({ tap = "q", up = "`", symbol = { text = "`", scale = F.scale.q_symbol }, popup = { "Q" } }),
    Kit.letter({ tap = "w", up = "~", symbol = "~", popup = { "W" } }),
    Kit.letter({ tap = "e", up = "+", symbol = "+", popup = { "E" } }),
    Kit.letter({ tap = "r", up = "-", symbol = "-", popup = { "R" } }),
    Kit.letter({ tap = "t", up = "\"", symbol = "\"", popup = { "T" } }),
    Kit.letter({ tap = "y", up = "<", symbol = "<", popup = { "Y" } }),
    Kit.letter({ tap = "u", up = "=", symbol = "=", popup = { "U" } }),
    Kit.letter({ tap = "i", up = ">", symbol = ">", popup = { "I" } }),
    Kit.letter({ tap = "o", up = "_", symbol = "_", popup = { "O" } }),
    Kit.letter({ tap = "p", up = "\\", symbol = "\\", popup = { "P" } })
  }),
  Kit.row({
    K.spacer(F.width.main_spacer),
    Kit.letter({ tap = "a", up = "?", symbol = "?", popup = { "A", "?", "¿" } }),
    Kit.letter({ tap = "s", up = "×", symbol = "×", popup = { "S" } }),
    Kit.letter({ tap = "d", up = "÷", symbol = "÷", popup = { "D" } }),
    Kit.letter({ tap = "f", up = "{", symbol = "{", popup = { "F" } }),
    Kit.letter({ tap = "g", down = A.KeyboardEditor, symbol = "ic@apps", popup = { "G", A.WindowMenu } }),
    Kit.letter({ tap = "h", up = "}", symbol = "}", popup = { "H" } }),
    Kit.letter({ tap = "j", up = "|", symbol = "|", popup = { "J" } }),
    Kit.letter({ tap = "k", up = ":", symbol = ":", popup = { "K", "·", "§" } }),
    Kit.letter({ tap = "l", up = ";", symbol = ";", popup = { "L" } }),
    K.spacer(F.width.main_spacer)
  }),
  Kit.row({
    K.shift { width = F.width.wide_func },
    Kit.letter({ tap = "z", up = A.SelectAll, symbol = { text = "ic@select-all" }, popup = { "Z" } }),
    Kit.letter({ tap = "x", up = A.Cut, symbol = { text = "ic@content-cut" }, popup = { "X" } }),
    Kit.letter({ tap = "c", up = A.Copy, symbol = { text = "ic@content-copy" }, popup = { "C" } }),
    Kit.letter({ tap = "v", up = A.Paste, down = A.WindowClipboard, symbol = { text = "ic@content-paste" }, popup = { "V" } }),
    Kit.letter({ tap = "b", symbol = { text = "ic@ideogram-cjk" }, popup = { A.ZiTools, "B" } }),
    Kit.letter({ tap = "n", up = A.Page_Up, symbol = { text = "ic@page-first" }, popup = { A.Page_Up, "N" } }),
    Kit.letter({ tap = "m", up = A.Page_Down, symbol = { text = "ic@page-last" }, popup = {  "M" } }),
    K.backspace { width = F.width.wide_func }
  }),
  Rows.action_row({ mode_switch = true })
}

return K.keyboard {
  offset = { symbol = { y = F.offset.main_symbol_y } },
  name = "26键·默认布局",
  rows = rows
}