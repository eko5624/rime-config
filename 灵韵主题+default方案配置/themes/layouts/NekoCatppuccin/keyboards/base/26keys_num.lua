-- SPDX-License-Identifier: GPL-3.0-or-later
local A = require("actions")
local K = require("lib.factory")
local Kit = require("lib.kit")
local Rows = require("lib.rows")
local F = require("layout_metrics")

local rows = {
  Rows.number_row(),
  Kit.row({
    Kit.letter({ tap = "q", up = "`", label = " Q ", symbol = "`", popup = { "Q" } }),
    Kit.letter({ tap = "w", up = "~", label = " W ", symbol = "~", popup = { "W" } }),
    Kit.letter({ tap = "e", up = "+", label = " E ", symbol = "+", popup = { "E" } }),
    Kit.letter({ tap = "r", up = "-", label = " R ", symbol = "-", popup = { "R" } }),
    Kit.letter({ tap = "t", up = "=", label = " T ", symbol = "=", popup = { "T" } }),
    Kit.letter({ tap = "y", up = "_", label = " Y ", symbol = "_", popup = { "Y" } }),
    Kit.letter({ tap = "u", up = "{", label = " U ", symbol = "{", popup = { "U" } }),
    Kit.letter({ tap = "i", up = "}", label = " I ", symbol = "}", popup = { "I" } }),
    Kit.letter({ tap = "o", up = "[", label = " O ", symbol = "[", popup = { "O" } }),
    Kit.letter({ tap = "p", up = "]", label = " P ", symbol = "]", popup = { "P" } })
  }),
  Kit.row({
    K.spacer(F.width.main_spacer),
    Kit.letter({ tap = "a", up = "@", label = " A ", symbol = "@", popup = { "A", "?", "¿" } }),
    Kit.letter({ tap = "s", up = "#", label = " S ", symbol = "#", popup = { "S" } }),
    Kit.letter({ tap = "d", up = "$", label = " D ", symbol = "$", popup = { "D" } }),
    Kit.letter({ tap = "f", up = "%", label = " F ", symbol = "%", popup = { "F" } }),
    Kit.letter({ tap = "g", up = "^", label = " G ", symbol = "^", popup = { "G" } }),
    Kit.letter({ tap = "h", up = "&", label = " H ", symbol = "&", popup = { "H" } }),
    Kit.letter({ tap = "j", up = "*", label = " J ", symbol = "*", popup = { "J" } }),
    Kit.letter({ tap = "k", up = "(", down = A.Page_Up, label = " K ", symbol = "(", hint = "ic@page-first", popup = { "K" } }),
    Kit.letter({ tap = "l", up = ")", down = A.Page_Down, label = " L ", symbol = ")", hint = "ic@page-last", popup = { "L" } }),
    K.spacer(F.width.main_spacer)
  }),
  Kit.row({
    K.shift { width = F.width.wide_func },
    Kit.letter({ tap = "z", up = A.SelectAll, label = " Z ", symbol = { text = "ic@select-all" }, popup = { "Z" } }),
    Kit.letter({ tap = "x", up = A.Cut, label = " X ", symbol = { text = "ic@content-cut" }, popup = { "X" } }),
    Kit.letter({ tap = "c", up = A.Copy, label = " C ", symbol = { text = "ic@content-copy" }, popup = { "C" } }),
    Kit.letter({ tap = "v", up = A.Paste, label = " V ", symbol = { text = "ic@content-paste" }, popup = { "V" } }),
    Kit.letter({ tap = "b", up = "/", label = " B ", symbol = "/", popup = { "B" } }),
    Kit.letter({ tap = "n", up = "\\", label = " N ", symbol = "\\", popup = { "N" } }),
    Kit.letter({ tap = "m", up = "\"", label = " M ", symbol = "\"", popup = {  "M" } }),
    K.backspace { width = F.width.wide_func }
  }),
  Rows.action_row({ mode_switch = true })
}

return K.keyboard {
  offset = { symbol = { y = F.offset.main_symbol_y } },
  name = "26键·默认布局",
  rows = rows
}