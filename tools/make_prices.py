"""Rebuild prices.json from js/data.js and js/app.js. Run after any price or menu change.

The payment add-on reads prices.json, so customers are always charged the menu price.
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
data = (ROOT / 'js' / 'data.js').read_text(encoding='utf-8')
app = (ROOT / 'js' / 'app.js').read_text(encoding='utf-8')

STR = r"'((?:[^'\\]|\\.)*)'"


def num(s):
    return None if s.strip() == 'null' else float(s)


def size(name, note, price, kind='group', minimum=1):
    return {'name': name, 'price': price, 'kind': kind, 'min': minimum}


def parse_sizes(expr):
    expr = expr.strip()
    if expr in named:
        return named[expr]
    fn, args = re.fullmatch(r'(\w+)\((.*)\)', expr).groups()
    if fn == 'each':
        return [size('Each', '', num(args)), size('Each', '', num(args), 'single')]
    if fn == 'bottle':
        return [size('Bottle', '', num(args)), size('Bottle', '', num(args), 'single')]
    if fn == 'perPerson':
        price, _, least = args.partition(',')
        return [size('Per person', '', num(price.strip()), 'group', int(least or 1))]
    if fn == 'one':
        m = re.fullmatch(STR + r',\s*' + STR + r',\s*(null|[\d.]+)(?:,\s*(\d+))?', args)
        return [size(m[1], m[2], num(m[3]), 'group', int(m[4] or 1))]
    raise ValueError('unknown size: ' + expr)


salad = re.search(r'const SALAD = \[(.*?)\];', data, re.S)[1]
named = {'SALAD': [size(m[1], m[2], num(m[3]), m[4] or 'group')
                   for m in re.finditer(r'size\(' + STR + r',\s*' + STR + r",\s*(null|[\d.]+)(?:,\s*'(\w+)')?\)", salad)]}
named['PIZZA'] = [size(x[1], x[2], num(x[3]), 'group') for x in re.finditer(r'size\(' + STR + r',\s*' + STR + r',\s*([\d.]+)\)', re.search(r'const PIZZA = \[(.*?)\];', data, re.S)[1])]
named['PASTA'] = parse_sizes(re.search(r'const PASTA = (.*?);', data)[1])

addons = {m[1]: {'name': m[2], 'price': num(m[3]), 'perPerson': bool(m[4])}
          for m in re.finditer(r'^\s*(\w+):\s*\{ name: ' + STR + r',\s*price: (null|[\d.]+)(, perPerson: true)? \}', data, re.M)}

items = {}
lines = [l for l in data.splitlines() if l.startswith("  item('")]
for line in lines:
    head = re.match(r"\s*item\(" + STR + r',\s*' + STR, line)
    sizes = re.search(r'sizes: (SALAD|PASTA|PIZZA|\w+\([^()]*\))', line)
    extra = re.search(r'addons: \[([^\]]*)\]', line)
    items[head[1]] = {'name': head[2], 'sizes': parse_sizes(sizes[1]),
                      'addons': re.findall(r"'(\w+)'", extra[1]) if extra else []}


def setting(name):
    return float(re.search(r'\b' + name + r' = ([\d.]+)', app)[1])


prices = {
    'hst': setting('HST'),
    'deliveryMin': setting('DELIVERY_MIN'),
    'deliveryFee': setting('DELIVERY_FEE'),
    'deliveryFreeFrom': setting('DELIVERY_FREE_FROM'),
    'noticeHours': setting('NYC.NOTICE_HOURS'),
    'addons': addons,
    'items': items,
}
assert len(items) == len(lines) and addons and named['SALAD']
(ROOT / 'prices.json').write_text(json.dumps(prices, indent=1) + '\n', encoding='utf-8')
print(len(items), 'items written to prices.json')
