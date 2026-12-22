"""SOUND BANKS stage 3 helper: split a JS object literal's source into its top-level entries (key, value text, the
comments around it), so a per-sound table can be moved onto the sound entries as source text (functions included).
Used once per table by move.py; a tool, not part of the app."""
import re

def scan(s, i):
    """i at an opening { [ or (: return the index just past its match (strings, template strings, comments, regex-free)."""
    open_, depth, j = s[i], 0, i
    pairs = {'{': '}', '[': ']', '(': ')'}
    stack = []
    while j < len(s):
        c = s[j]
        if c in '\'"`':
            q = c; j += 1
            while s[j] != q:
                j += 2 if s[j] == '\\' else 1
        elif s.startswith('//', j):
            j = s.index('\n', j)
            continue
        elif s.startswith('/*', j):
            j = s.index('*/', j) + 1
        elif c in pairs:
            stack.append(pairs[c])
        elif c in ')]}':
            assert stack and stack[-1] == c, ('unbalanced', s[max(0, j - 80):j + 20])
            stack.pop()
            if not stack:
                return j + 1
        j += 1
    raise ValueError('no match')

def entries(s, i):
    """i at '{' of an object literal. Returns (end, [ (key, value_text, comments_before, comment_after) ])."""
    end = scan(s, i)
    body = s[i + 1:end - 1]
    out, j, pending = [], 0, []
    while j < len(body):
        m = re.match(r'\s+', body[j:])
        if m: j += m.end(); continue
        if body.startswith('/*', j):
            k = body.index('*/', j) + 2; pending.append(body[j:k]); j = k; continue
        if body.startswith('//', j):
            k = body.index('\n', j); pending.append(body[j:k]); j = k; continue
        m = re.match(r"'([^']+)'\s*:|\"([^\"]+)\"\s*:|([A-Za-z_$0-9]+)\s*:", body[j:])
        assert m, ('key expected', body[j:j + 80])
        key = m.group(1) or m.group(2) or m.group(3)
        j += m.end()
        k = j
        # value runs to the next top-level comma
        while k < len(body):
            c = body[k]
            if c in '{[(':
                k = scan(body, k); continue
            if c in '\'"`':
                q = c; k += 1
                while body[k] != q: k += 2 if body[k] == '\\' else 1
                k += 1; continue
            if body.startswith('/*', k) or body.startswith('//', k) or c == ',':
                break
            k += 1
        val = body[j:k].strip()
        # comments right after the value, before the comma (and after it on the same line)
        after = []
        while True:
            m2 = re.match(r'[ \t]*(/\*.*?\*/)', body[k:], re.S)
            if m2: after.append(m2.group(1)); k += m2.end(); continue
            break
        if k < len(body) and body[k] == ',':
            k += 1
            while True:
                m2 = re.match(r'[ \t]*(/\*.*?\*/|//[^\n]*)', body[k:])
                if m2: after.append(m2.group(1)); k += m2.end(); continue
                break
        out.append((key, val, pending, after))
        pending = []
        j = k
    if pending and out:
        out[-1] = (out[-1][0], out[-1][1], out[-1][2], out[-1][3] + pending)
    return end, out
