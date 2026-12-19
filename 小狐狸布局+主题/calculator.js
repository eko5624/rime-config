/*
 * 离线计算器 · Foxy 输入法单文件 JS 插件 1.0.12
 * 作者：行之 https://github.com/qiuminal
 * 更新于：2026-12-13 18:48 (+08:00)
 * 功能/命令/权限：入口「计算器」js.xingzhi_calculator 有有效选区时默认直接上屏、无选区时打开输入框；文本处理「开始输入」；设置可选“上屏结果”或“上屏公式加结果”，选区计算可选弹窗预览；支持 % 百分号与自然常数 e。离线；前台仅读取选区、确认后上屏。
 */
(() => {
  "use strict";

  const NAME = "离线计算器";
  const MAX_INPUT = 256;
  const MAX_DEPTH = 32;
  const MAX_DIGITS = 512;   // 分子/分母约分后的十进制位数上限。
  const MAX_RESULT = 4096;  // 小于宿主单个结果和文本控件的上限。
  const MAX_DRAFT = 1024;   // 过长输入可改短，但绝不截取前缀来计算。
  const SIG = 16;           // 只在展示无限循环小数时舍入。

  class CalcError extends Error {}
  const fail = message => { throw new CalcError(message); };
  const abs = a => a < 0n ? -a : a;
  const pow10 = places => 10n ** BigInt(places);

  // 用约分的整数比保留中间结果，避免十进制运算或连续除法提前舍入。
  // near=true 表示这个分数本身是被截断/舍入过的近似值，展示时不再当作精确小数展开。
  function fraction(n, d, near) {
    if (d === 0n) fail("除数不能为 0。");
    if (n === 0n) return {n: 0n, d: 1n, near: !!near};
    if (d < 0n) { n = -n; d = -d; }
    let a = abs(n), b = d;
    while (b !== 0n) { const r = a % b; a = b; b = r; }
    n /= a; d /= a;
    if (abs(n).toString().length > MAX_DIGITS || d.toString().length > MAX_DIGITS) {
      fail("数值太大，请缩短算式。");
    }
    return {n, d, near: !!near};
  }

  // π 取 34 位有效数字的有理近似（末位按第 35 位四舍五入），
  // 高于展示用的 16 位有效数字，保证常见运算不被自身截断影响。
  const NUMERIC = /^(?:\d+(?:\.\d*)?|\.\d+)$/;
  const PI = fraction(3141592653589793238462643383279503n, 10n ** 33n, true);
  // 自然常数 e，同样取 34 位有效数字的理近似（末位按第 35 位四舍五入），
  // 与 PI 同精度；标为 near，展示时按有效数字截断。
  const E = fraction(2718281828459045235360287471352662n, 10n ** 33n, true);

  function literal(token) {
    const dot = token.indexOf(".");
    if (dot < 0) return fraction(BigInt(token), 1n);
    return fraction(BigInt(token.replace(".", "")), pow10(token.length - dot - 1));
  }

  // 整数 k 次方根的整数部分放大 10^(ROOT_SCALE*degree) 后取 floor，
  // 因此返回值的分母应再缩小这么多位。
  const ROOT_SCALE = 30;
  function rootValue(value, degree) {
    const scaled = value * pow10(ROOT_SCALE * degree);
    let lo = 0n, hi = 1n;
    while (hi ** BigInt(degree) <= scaled) hi *= 2n;
    while (hi - lo > 1n) {
      const mid = (lo + hi) / 2n;
      if (mid ** BigInt(degree) <= scaled) lo = mid; else hi = mid;
    }
    return lo; // ≈ value^(1/degree) * 10^ROOT_SCALE
  }

  // a^b：整数指数走 BigInt，结果完全精确；
  // 分数指数用整数根求近似，并把结果标记为 near，展示时按有效数字截断。
  function power(base, exponent) {
    if (exponent.n === 0n) {
      if (base.n === 0n) fail("0 的 0 次方未定义。");
      return fraction(1n, 1n);
    }
    if (base.n === 0n) {
      if (exponent.n < 0n) fail("0 不能取负数次幂。");
      return fraction(0n, 1n);
    }
    if (abs(exponent.n) > 100000n) fail("指数太大，请缩小。");
    const negativeBase = base.n < 0n;
    const degree = exponent.d;
    if (negativeBase && degree % 2n === 0n) fail("负数不能开偶次方根。");

    // 整数指数：精确乘方，不引入近似标记。
    if (degree === 1n) {
      const times = Number(abs(exponent.n));
      if (times > 4096) fail("指数太大，请缩小。");
      const num = abs(base.n) ** BigInt(times);
      const den = base.d ** BigInt(times);
      const signed = negativeBase && times % 2 === 1 ? -num : num;
      const value = exponent.n > 0n ? fraction(signed, den) : fraction(den, signed);
      return base.near || exponent.near ? fraction(value.n, value.d, true) : value;
    }
    if (degree > 64n || abs(exponent.n) > 64n) fail("指数过于复杂，请改用整数或简单分数指数。");

    const times = Number(abs(exponent.n));
    const num = abs(base.n) ** BigInt(times);
    const den = base.d ** BigInt(times);
    if (num.toString().length > 2048 || den.toString().length > 2048) fail("数值太大，请缩小。");
    const numRoot = rootValue(num, Number(degree));
    const denRoot = rootValue(den, Number(degree));
    if (denRoot === 0n) fail("数值太小，无法计算。");
    const exact = numRoot ** degree === num * pow10(ROOT_SCALE * Number(degree)) &&
                  denRoot ** degree === den * pow10(ROOT_SCALE * Number(degree));
    const numerator = negativeBase ? -numRoot : numRoot;
    const value = exponent.n > 0n ? fraction(numerator, denRoot, !exact)
                                  : fraction(denRoot, numerator, !exact);
    return value;
  }

  function parse(raw) {
    if (typeof raw !== "string") fail("请输入要计算的算式。");
    if (raw.length > MAX_INPUT) fail("算式最多 " + MAX_INPUT + " 个字符，请缩短后再算。");
    const source = raw.replace(/[０-９＋－＊／＾．（）＝×÷−％]/g, c => {
      if (c === "×") return "*";
      if (c === "÷") return "/";
      if (c === "−") return "-";
      if (c === "＾") return "^";
      return String.fromCharCode(c.charCodeAt(0) - 0xfee0);
    }).trim();
    let expr = source;
    if (expr.endsWith("=")) expr = expr.slice(0, -1);
    // 自然常数 e 可以与数字相乘，但 1e3、1.5e-3 这类科学计数法不静默解释成
    // 1*e*3，避免同一串文字在旧版报错、新版算出另一个数。
    if (/\d(?:\.\d*)?[eE][+-]?\d/u.test(expr)) fail("不支持科学计数法；请用 ×e 或 ^ 明确写出乘方。");
    expr = expr.replace(/π/g, "pi");
    // 隐式乘法补全：6(3+1) -> 6*(3+1)，(2)(3) -> (2)*(3)，)5 -> )*5，pi(2)->pi*(2)
    expr = expr
      .replace(/(\d|pi|e)(?=\()/g, "$1*")
      .replace(/(\))(?=\d|pi|e|\()/g, "$1*");
    const tokens = [];
    const glued = [];
    const pattern = /\s*(\d+(?:\.\d*)?|\.\d+|pi|\S)/g;
    let match, previousEnd = -1;
    while ((match = pattern.exec(expr)) !== null) {
      tokens.push(match[1]);
      glued.push(previousEnd >= 0 && match[0].length === match[1].length);
      previousEnd = match.index + match[0].length;
    }
    if (!tokens.length) fail("请输入要计算的算式。");
    let i = 0;

    function primary(depth) {
      if (depth > MAX_DEPTH) fail("括号或运算符嵌套太深。");
      const t = tokens[i++];
      if (t === "(") {
        const v = sum(depth + 1);
        if (tokens[i++] !== ")") fail("括号不匹配，缺少右括号或运算符。");
        return v;
      }
      if (t === undefined) fail("算式还没写完，请补上数字。");
      if (t === "pi") return PI;
      if (t === "e" || t === "E") return E;
      if (!NUMERIC.test(t)) fail("这里需要数字、π、e、根号或左括号；只支持四则运算、乘方和百分号。");
      return literal(t);
    }

    // √ / ∛ 是前缀运算，作用于紧随其后的一个基本项或括号表达式。
    function radical(depth) {
      if (depth > MAX_DEPTH) fail("括号或运算符嵌套太深。");
      if (tokens[i] === "√" || tokens[i] === "∛") {
        const degree = tokens[i++] === "√" ? 2n : 3n;
        return power(unary(depth + 1), fraction(1n, degree));
      }
      return primary(depth);
    }

    // 幂比一元正负号优先级高；幂右结合：-2^2 = -(2^2)，2^3^2 = 2^(3^2)。
    // 指数位置只吃正负号和幂，不吃后缀 %，这样 2^3% 读作 (2^3)% 。
    function powerExpr(depth) {
      let v = radical(depth);
      if (tokens[i] === "^") {
        i++;
        v = power(v, exponent(depth + 1));
      }
      return v;
    }
    function exponent(depth) {
      if (depth > MAX_DEPTH) fail("括号或运算符嵌套太深。");
      if (tokens[i] === "+" || tokens[i] === "-") {
        const op = tokens[i++], v = exponent(depth + 1);
        return op === "+" ? v : fraction(-v.n, v.d, v.near);
      }
      return powerExpr(depth);
    }

    // % 是后缀运算，比幂更松：2^3% = (2^3)% = 0.08，e^2% = (e^2)%。
    // 可以连写（50%% = 0.005）；除以 100 用整数分母，不引入舍入。
    function percentExpr(depth) {
      let v = powerExpr(depth);
      while (tokens[i] === "%") {
        i++;
        v = fraction(v.n, v.d * 100n, v.near);
      }
      return v;
    }

    function unary(depth) {
      if (depth > MAX_DEPTH) fail("括号或运算符嵌套太深。");
      if (tokens[i] === "+" || tokens[i] === "-") {
        const op = tokens[i++], v = unary(depth + 1);
        return op === "+" ? v : fraction(-v.n, v.d, v.near);
      }
      return percentExpr(depth);
    }

    function product(depth) {
      let v = unary(depth);
      for (;;) {
        // 只支持数字/常量/根号与 pi 的紧邻乘法，如 2pi、2√9；不把 2(3+4) 猜成乘法。
        const next = tokens[i];
        const constant = next === "pi" || next === "e" || next === "E";
        const implicitPi = glued[i] && (constant || next === "√" || next === "∛");
        const priorConstant = tokens[i - 1] === "pi" || tokens[i - 1] === "e" || tokens[i - 1] === "E";
        const implicitFromPi = glued[i] && priorConstant && NUMERIC.test(next || "");
        if (implicitPi || implicitFromPi) {
          const rhs = unary(depth);
          v = fraction(v.n * rhs.n, v.d * rhs.d, v.near || rhs.near);
          continue;
        }
        const op = tokens[i];
        if (op !== "*" && op !== "/") return v;
        i++;
        const rhs = unary(depth);
        const near = v.near || rhs.near;
        v = op === "*" ? fraction(v.n * rhs.n, v.d * rhs.d, near)
                       : fraction(v.n * rhs.d, v.d * rhs.n, near);
      }
    }
    function sum(depth) {
      let v = product(depth);
      while (tokens[i] === "+" || tokens[i] === "-") {
        const op = tokens[i++], rhs = product(depth);
        const delta = rhs.n * v.d;
        const near = v.near || rhs.near;
        v = fraction(v.n * rhs.d + (op === "+" ? delta : -delta), v.d * rhs.d, near);
      }
      return v;
    }

    const value = sum(0);
    if (i !== tokens.length) fail("算式含多余字符或缺少运算符；乘法请写 × 或 *。");
    return value;
  }

  function decimal(digits, places) {
    const s = digits.toString();
    if (places <= 0) return s + "0".repeat(-places);
    const padded = s.padStart(places + 1, "0");
    const frac = padded.slice(-places).replace(/0+$/, "");
    return padded.slice(0, -places) + (frac ? "." + frac : "");
  }

  function calculate(raw) {
    const {n, d, near} = parse(raw);
    if (d === 1n) return {text: n.toString(), approximate: false};
    const a = abs(n);
    let rest = d, twos = 0, fives = 0;
    while (rest % 2n === 0n) { rest /= 2n; twos++; }
    while (rest % 5n === 0n) { rest /= 5n; fives++; }
    // 分母含 2/5 以外因子，或数值本身是近似值：只显示 SIG 位有效数字。
    const approximate = rest !== 1n || !!near;
    let places, digits;
    if (!approximate) {
      // 有限小数：精确展开；分母只有 2/5 因子，位数有界。
      places = Math.max(twos, fives);
      digits = a * pow10(places) / d;
      if (digits.toString().length + places > MAX_RESULT) fail("结果太长，无法显示。");
    } else {
      // 无限小数（含无理数的有理近似）：只展示 SIG 位有效数字，末位四舍五入。
      let magnitude = a.toString().length - d.toString().length;
      if (magnitude >= 0 ? a < d * pow10(magnitude) : a * pow10(-magnitude) < d) magnitude--;
      places = SIG - 1 - magnitude;
      const top = places > 0 ? a * pow10(places) : a;
      const bottom = places < 0 ? d * pow10(-places) : d;
      digits = top / bottom;
      if (2n * (top % bottom) >= bottom) digits++;
      // 舍入可能进位成多一位（如 9.99… → 10.0），此处允许增加而不影响有效位数。
    }
    const text = (n < 0n ? "-" : "") + decimal(digits, places);
    if (text.length > MAX_RESULT) fail("结果太长，无法显示。");
    return {text, approximate};
  }

  const COMMIT_MODE = "commitMode";
  const RESULT_MODE = "result";
  const EXPRESSION_MODE = "expression";
  const SELECTION_MODE = "selectionMode";
  const DIRECT_MODE = "direct";
  const PREVIEW_MODE = "preview";

  function expressionForCommit(raw) {
    return String(raw == null ? "" : raw).trim().replace(/[=＝]\s*$/u, "").trim();
  }

  // 整段文字里夹算式：给未带结果的算式补 "=结果"，已带 "=" 的跳过，中文原样保留。
  function isPureExpression(raw) {
    const t = String(raw == null ? "" : raw).trim();
    if (!t || !/^[\d.\s×÷*\/+\-^()%πe＝=]+$/.test(t)) return false;
    // "数字 空格 数字" 表示多个独立数字/算式，不是单一纯算式，交给正则逐段处理
    if (/\d\s+\d/.test(t)) return false;
    return true;
  }
  function rewriteTextWithCalc(raw, mode) {
    const text = String(raw == null ? "" : raw);
    const re = /(?:π|e|\d+(?:\.\d+)?)(?:\s*[+\-×÷*\/^]\s*(?:π|e|\d+(?:\.\d+)?)|\s*\([^()]*\))+/g;
    let out = "", last = 0, m, changed = false;
    while ((m = re.exec(text)) !== null) {
      const expr = m[0];
      const end = m.index + expr.length;
      const after = text.slice(end);
      if (/^\s*[=＝]\s*-?\d/.test(after)) continue; // 已带结果：跳过不动
      let ans;
      try { ans = calculate(expr); } catch (_) { continue; }
      // 已有等号但无结果（如 "649.6×6="）：消费掉等号，避免残留
      const pendingEq = /^\s*[=＝]/.exec(after);
      const consume = pendingEq ? pendingEq[0].length : 0;
      // 结果模式只写结果；算式模式写 "算式=结果"
      const replacement = (mode === EXPRESSION_MODE) ? expr + "=" + ans.text : ans.text;
      out += text.slice(last, m.index) + replacement;
      last = end + consume;
      changed = true;
    }
    if (!changed) return null;
    return out + text.slice(last);
  }

  function commitText(raw, answer, settings) {
    const result = typeof answer === "string" ? answer : answer.text;
    if (settings && settings[COMMIT_MODE] === EXPRESSION_MODE) {
      return expressionForCommit(raw) + "=" + result;
    }
    return result;
  }

  foxy.plugin.register({
    id: "xingzhi-calculator", name: NAME, version: "1.0.12", hosts: [], features: [],
    configure(ui) {
      ui.select(COMMIT_MODE, "上屏内容", [
        {label: "上屏结果", value: RESULT_MODE},
        {label: "上屏公式加结果", value: EXPRESSION_MODE}
      ], RESULT_MODE, {description: "控制所有计算结果的上屏内容。例如 1+1 可上屏为 2 或 1+1=2。"});
      ui.select(SELECTION_MODE, "选区计算呈现方式", [
        {label: "直接上屏", value: DIRECT_MODE},
        {label: "弹窗预览", value: PREVIEW_MODE}
      ], DIRECT_MODE, {description: "有有效选区时：直接上屏会立即替换选区；弹窗预览会先显示结果，确认后再上屏。"});
    }
  });

  // Foxy captures key input before calling this service. We receive text, not key events:
  // never collapse repeated operators here (e.g. 1--2 means 1-(-2)).
  foxy.service.register({
    id: "math.calculate", version: 1, label: NAME,
    description: "本地计算：四则运算、括号、π、e、百分号、乘方、平方根与立方根。",
    permissions: [],
    inputModes: [{id: "calculate", label: "开始输入", input: {}, inputField: "text", outputField: "result"}],
    input: {type: "object", properties: {text: {type: "string", maxLength: MAX_INPUT}}, required: ["text"]},
    output: {type: "object", properties: {result: {type: "string", maxLength: MAX_RESULT + MAX_INPUT + 1}}, required: ["result"]},
    async handle(context) {
      // Throw on bad input: an error message must never become replacement text.
      const source = context.input && context.input.text;
      const answer = calculate(source);
      return {result: commitText(source, answer, context.settings)};
    }
  });

  const text = (value, size, extra) => Object.assign({type: "text", text: value, size}, extra);
  const button = (id, label, filled) => ({type: "button", id, label, style: filled ? "filled" : "outlined"});
  const close = () => ({close: true});

  let session = null; // One form for manual input and selection; cleared on close or reopen.

  function show(s) {
    const body = [{type: "input", id: "expr", label: "算式", labelPlacement: "top", multiline: true,
      height: 56, value: s.draft, placeholder: "例如 123/5*(5+3)"}];
    const actions = [button("close", "关闭")];
    if (s.answer) {
      body.push(text(s.answer.approximate ? "结果（约值，" + SIG + " 位有效数字）" : "结果", 12, {muted: true}),
        text(s.answer.text, 23, {bold: true}));
    }
    if (s.note) body.push(text(s.note, 13));
    if (!s.busy) {
      actions.push(button("calculate", "计算", !s.answer || s.target === null));
      if (s.answer && s.target !== null) actions.push(s.target === "" ? button("insert", "上屏结果", true) : button("replace", "上屏结果", true));
    }
    return foxy.ui.dialog.show({maxWidth: 360, maxHeight: 370, scrollable: false,
      layout: {type: "column", gap: 8, children: [
        text(NAME, 16, {bold: true}),
        {type: "scroll", gap: 6, maxHeight: 222, children: body},
        {type: "row", align: "end", gap: 6, children: actions}
      ]}
    });
  }

  function evaluateDraft(s, value, reviewNote) {
    s.answer = null;
    const canEcho = typeof value === "string" && value.length <= MAX_DRAFT;
    s.draft = canEcho ? value : "";
    try {
      s.answer = calculate(value);
      s.note = reviewNote || (s.target === null ? "仅预览，本次不会写入原文。" : "");
    } catch (err) {
      s.note = err instanceof CalcError ? err.message : "无法计算，请检查算式。";
      if (!canEcho && typeof value === "string") s.note += " 内容太长，未带入输入框。";
    }
    return show(s);
  }

  async function openApp(contextSettings, forceCommitMode) {
    const baseSettings = contextSettings && typeof contextSettings === "object" ? Object.assign({}, contextSettings) : {};
    if (forceCommitMode) baseSettings[COMMIT_MODE] = forceCommitMode;
    // 手势入口强制直出，不走弹窗预览
    if (forceCommitMode) baseSettings[SELECTION_MODE] = DIRECT_MODE;
    const s = {target: null, draft: "", answer: null, note: "", busy: true,
      settings: baseSettings};
    session = s;
    let selected;
    try { selected = await foxy.editor.getSelection(); } catch (_) { selected = null; }
    if (session !== s) return close();
    s.busy = false;
    if (typeof selected !== "string") {
      s.note = "无法读取选区。可以手动输入，本次仅预览。";
      return show(s);
    }
    // 空选区或纯空白：打开输入框，只允许插入，不把空白当成可替换内容。
    if (selected.trim() === "") {
      s.target = "";
      return show(s);
    }
    if (selected.length > MAX_INPUT) {
      s.draft = selected.length <= MAX_DRAFT ? selected : "";
      s.note = "选区超过 " + MAX_INPUT + " 个字符，未计算。" + (s.draft ? "可缩短算式后预览。" : "原文太长，未载入；可手动输入。") + "本次不会改写原选区。";
      return show(s);
    }
    if (s.settings[SELECTION_MODE] === PREVIEW_MODE) {
      s.target = selected;
      return evaluateDraft(s, selected);
    }
    // 选区是"文字里夹算式"：整段重写，给未带结果的算式补 "=结果"。
    if (!isPureExpression(selected)) {
      const rewritten = rewriteTextWithCalc(selected, s.settings[COMMIT_MODE]);
      if (rewritten !== null) {
        session = null;
        try { await foxy.editor.commit(rewritten); }
        catch (_) { throw new Error("无法写入重写结果，请检查原文。"); }
        return directClose();
      }
      s.target = selected;
      s.draft = selected.length <= MAX_DRAFT ? selected : "";
      s.note = "未在选区中找到可计算的算式，本次未改写原文。";
      return show(s);
    }
    // 纯算式：走原有逻辑（上滑出结果 / 下滑出算式=结果）。
    let answer;
    try { answer = calculate(selected); }
    catch (err) {
      if (!(err instanceof CalcError)) { session = null; throw err; }
      s.target = selected;
      s.draft = selected;
      s.note = err.message;
      return show(s);
    }
    let current;
    try { current = await foxy.editor.getSelection(); } catch (_) { current = null; }
    if (session !== s) return close();
    if (current !== selected) {
      session = null;
      throw new Error("选区已变化，未写入结果。");
    }
    session = null;
    try { await foxy.editor.commit(commitText(selected, answer, s.settings)); }
    catch (_) { throw new Error("无法确认写入结果，请先检查原文；不会自动重试。"); }
    return directClose();
  }

  function stopWriting(s, note) {
    s.target = null;
    s.busy = false;
    s.note = note;
    return show(s);
  }

  async function writeResult(s) {
    const target = s.target, value = commitText(s.draft, s.answer, s.settings);
    s.busy = true; // Consume the button before awaiting: double taps cannot commit twice.
    let selected;
    try { selected = await foxy.editor.getSelection(); } catch (_) { selected = null; }
    if (session !== s) return close();
    if (typeof selected !== "string" || selected !== target) {
      return stopWriting(s, "未写入：选区已变化或无法核对。请重新打开计算器。");
    }
    try { await foxy.editor.commit(value); }
    catch (_) {
      if (session !== s) return close();
      return stopWriting(s, "无法确认写入结果，请先检查原文；不会自动重试。");
    }
    if (session === s) session = null;
    return close();
  }

  function registerCalcApp(id, label, forceCommitMode) {
    foxy.app.register({
      id: id, label: label, permissions: ["editor.read_selection", "editor.commit"],
      async onOpen(context) {
        const event = context.event;
        if (event === "open") return openApp(context.settings, forceCommitMode);
        if (event === "close" || event === "cancel" || event === "dismiss") { session = null; return close(); }
        const s = session;
        if (!s) return close();
        if (s.busy) return show(s);
        const value = (context.values || {}).expr;
        if (event === "calculate") return evaluateDraft(s, value);
        if (s.answer && s.target !== null && event === (s.target === "" ? "insert" : "replace")) {
          if (typeof value !== "string") {
            s.note = "未能核对输入框的算式，未写入。请点「计算」后再确认。";
            return show(s);
          }
          if (value !== s.draft) return evaluateDraft(s, value, "算式已修改，已重新计算。请核对新结果后再写入。");
          return writeResult(s);
        }
        return show(s);
      }
    });
  }
  registerCalcApp("xingzhi_calculator", "计算器", RESULT_MODE);
  registerCalcApp("xingzhi_calculator_expr", "算式=结果", EXPRESSION_MODE);

  // 首次 open 直接结束时，规范允许 {close:true}；但附件报告的客户端版本会强制
  // 要求返回 dialog，所以默认给一个空面板并同时关闭，屏幕上不应出现窗口。
  // 若确认本机版本接受 {close:true}，可把下面一行改成 () => ({close: true})。
  const directClose = () => ({dialog: {type: "column", gap: 4, children: []}, close: true});
})();
