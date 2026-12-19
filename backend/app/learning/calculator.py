"""Secure deterministic arithmetic calculator using Python AST (zero eval/exec)."""

import ast
from dataclasses import dataclass
import math
import operator
import re
from typing import Any, Callable

MAX_EXPRESSION_LENGTH = 120
MAX_AST_NODES = 40
MAX_EXPONENT = 100
MAX_FACTORIAL_N = 100

BINARY_OPS: dict[type[ast.operator], Callable[[float, float], float]] = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.FloorDiv: operator.floordiv,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
}

UNARY_OPS: dict[type[ast.unaryop], Callable[[float], float]] = {
    ast.UAdd: operator.pos,
    ast.USub: operator.neg,
}

SAFE_FUNCTIONS: dict[str, Callable[..., Any]] = {
    "sqrt": math.sqrt,
    "abs": abs,
    "round": round,
    "floor": math.floor,
    "ceil": math.ceil,
    "sin": lambda x: math.sin(math.radians(x)),  # degree-friendly for school geometry
    "cos": lambda x: math.cos(math.radians(x)),
    "tan": lambda x: math.tan(math.radians(x)),
    "log": math.log,
    "log10": math.log10,
    "gcd": math.gcd,
    "lcm": math.lcm,
    "factorial": math.factorial,
}

SAFE_CONSTANTS: dict[str, float] = {
    "pi": math.pi,
    "e": math.e,
}

PERCENT_OF_RE = re.compile(
    r"(?i)\b(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)\b"
)
SAFE_FUNC_NAMES_PATTERN = "|".join(sorted(SAFE_FUNCTIONS.keys(), key=len, reverse=True))
EXPRESSION_CANDIDATE_RE = re.compile(
    rf"(?:(?:{SAFE_FUNC_NAMES_PATTERN})\s*\([^()]+\)|[\d(])(?:[\d\s+\-*/^%().,]|(?:{SAFE_FUNC_NAMES_PATTERN})\s*\(|\bpi\b|\be\b)*[\d)]"
)
ALGEBRA_EQUATION_RE = re.compile(r"(?:^|[^a-zA-Z])([a-zA-Z])\s*[\^=]|[=]")


class UnsafeExpressionError(ValueError):
    """Raised when an expression contains disallowed syntax, names, or excessive magnitude."""


@dataclass(frozen=True)
class CalculationResult:
    expression: str
    value: int | float
    formatted: str


def _eval_node(node: ast.AST) -> int | float:
    if isinstance(node, ast.Expression):
        return _eval_node(node.body)

    if isinstance(node, ast.Constant):
        if isinstance(node.value, bool) or not isinstance(node.value, (int, float)):
            raise UnsafeExpressionError("Only numeric constants are allowed.")
        return node.value

    if isinstance(node, ast.Name):
        if node.id in SAFE_CONSTANTS:
            return SAFE_CONSTANTS[node.id]
        raise UnsafeExpressionError(f"Disallowed identifier '{node.id}'.")

    if isinstance(node, ast.UnaryOp):
        op_fn = UNARY_OPS.get(type(node.op))
        if op_fn is None:
            raise UnsafeExpressionError("Unsupported unary operator.")
        return op_fn(_eval_node(node.operand))

    if isinstance(node, ast.BinOp):
        op_fn = BINARY_OPS.get(type(node.op))
        if op_fn is None:
            raise UnsafeExpressionError("Unsupported binary operator.")
        left = _eval_node(node.left)
        right = _eval_node(node.right)
        if isinstance(node.op, ast.Pow):
            if abs(right) > MAX_EXPONENT:
                raise UnsafeExpressionError(f"Exponent magnitude exceeds safe limit ({MAX_EXPONENT}).")
            if abs(left) > 10**9 and right > 2:
                raise UnsafeExpressionError("Base too large for exponentiation.")
        if isinstance(node.op, (ast.Div, ast.FloorDiv, ast.Mod)) and right == 0:
            raise UnsafeExpressionError("Division by zero is undefined.")
        result = op_fn(left, right)
        if isinstance(result, complex) or (isinstance(result, float) and (math.isnan(result) or math.isinf(result))):
            raise UnsafeExpressionError("Result is not a finite real number.")
        return result

    if isinstance(node, ast.Call):
        if not isinstance(node.func, ast.Name) or node.func.id not in SAFE_FUNCTIONS:
            raise UnsafeExpressionError("Only approved math functions are permitted.")
        if node.keywords:
            raise UnsafeExpressionError("Keyword arguments are not allowed.")
        fn_name = node.func.id
        args = [_eval_node(arg) for arg in node.args]
        if fn_name == "factorial":
            if len(args) != 1 or not isinstance(args[0], int) or args[0] < 0 or args[0] > MAX_FACTORIAL_N:
                raise UnsafeExpressionError(f"factorial expects an integer between 0 and {MAX_FACTORIAL_N}.")
        if fn_name in ("gcd", "lcm"):
            args = [int(a) for a in args]
        if fn_name == "sqrt" and (len(args) != 1 or args[0] < 0):
            raise UnsafeExpressionError("Square root requires a non-negative real number.")
        if fn_name in ("log", "log10") and (len(args) != 1 or args[0] <= 0):
            raise UnsafeExpressionError("Logarithm requires a positive number.")
        result = SAFE_FUNCTIONS[fn_name](*args)
        if isinstance(result, float) and (math.isnan(result) or math.isinf(result)):
            raise UnsafeExpressionError("Math function produced a non-finite result.")
        return result

    raise UnsafeExpressionError(f"Disallowed AST node: {type(node).__name__}")


def _format_number(value: int | float) -> str:
    if isinstance(value, int):
        return str(value)
    if value.is_integer() and abs(value) < 1e15:
        return str(int(value))
    return f"{value:.6g}"


def safe_calculate(expression: str) -> CalculationResult:
    """Safely evaluate a pure arithmetic expression using strict AST allowlisting."""
    raw = (expression or "").strip()
    if not raw:
        raise UnsafeExpressionError("Empty arithmetic expression.")
    if len(raw) > MAX_EXPRESSION_LENGTH:
        raise UnsafeExpressionError(f"Expression exceeds maximum length ({MAX_EXPRESSION_LENGTH}).")

    # Normalize human-friendly operators (`^`, `×`, `÷`)
    normalized = raw.replace("^", "**").replace("×", "*").replace("÷", "/")
    normalized = normalized.replace("−", "-")

    # Handle "X% of Y"
    pct_match = PERCENT_OF_RE.fullmatch(normalized)
    if pct_match:
        normalized = f"({pct_match.group(1)} / 100) * {pct_match.group(2)}"

    try:
        tree = ast.parse(normalized, mode="eval")
    except SyntaxError as exc:
        raise UnsafeExpressionError(f"Invalid arithmetic syntax: {exc.msg}") from exc

    node_count = sum(1 for _ in ast.walk(tree))
    if node_count > MAX_AST_NODES:
        raise UnsafeExpressionError("Expression is too complex.")

    value = _eval_node(tree)
    return CalculationResult(
        expression=raw,
        value=value,
        formatted=f"{raw} = {_format_number(value)}",
    )


def try_verify_arithmetic(query: str) -> CalculationResult | None:
    """Extract and deterministically verify a pure arithmetic query, ignoring algebraic equations."""
    text = (query or "").strip()
    if not text:
        return None

    # Handle explicit percentage phrasing: "25% of 400"
    pct = PERCENT_OF_RE.search(text)
    if pct:
        try:
            return safe_calculate(f"{pct.group(1)}% of {pct.group(2)}")
        except UnsafeExpressionError:
            return None

    # Skip algebraic equations containing `=` or unknown variables like x^2 - 5x + 6 = 0
    if "=" in text:
        return None
    if re.search(r"\b(?:solve|equation|quadratic|polynomial|derivative|integral)\b", text, re.IGNORECASE):
        return None

    # Look for a clean arithmetic expression token sequence
    for match in EXPRESSION_CANDIDATE_RE.finditer(text):
        candidate = match.group(0).strip(" ,.?")
        # Must include at least one operator or safe math call
        has_op = bool(re.search(r"[+\-*/^%×÷]", candidate))
        has_fn = bool(re.search(rf"\b(?:{SAFE_FUNC_NAMES_PATTERN})\s*\(", candidate))
        if not (has_op or has_fn):
            continue
        # Reject candidates containing unknown identifiers (e.g. `2x + 5`)
        words = re.findall(r"[a-zA-Z_]\w*", candidate)
        allowed_words = set(SAFE_FUNCTIONS.keys()) | set(SAFE_CONSTANTS.keys())
        if any(w not in allowed_words for w in words):
            continue
        try:
            return safe_calculate(candidate)
        except UnsafeExpressionError:
            continue

    return None
