import { parse } from '@babel/parser';
import traverseImport from '@babel/traverse';

export type AstFinding = {
  kind: 'domain';
  value: string;
  file: string;
  line?: number;
  evidence?: string;
};

const PARSER_OPTS = {
  sourceType: 'unambiguous' as const,
  plugins: [
    'typescript',
    'jsx',
    'classProperties',
    'dynamicImport',
    'topLevelAwait',
    'optionalChaining',
    'nullishCoalescingOperator',
  ] as any,
};

// Very small v1: extract obvious string-literal domains from fetch/axios/http(s).request.
export function extractDomainsFromSource(source: string, file: string): AstFinding[] {
  const out: AstFinding[] = [];
  let ast: any;
  try {
    ast = parse(source, PARSER_OPTS as any);
  } catch {
    return out;
  }

  const traverseFn = (traverseImport as any).default ?? (traverseImport as any);

  traverseFn(ast as any, {
    CallExpression(p: any) {
      const callee = p.node.callee;
      const args = p.node.arguments;

      // fetch('https://domain/...')
      const isFetch = callee.type === 'Identifier' && callee.name === 'fetch';

      // axios.get('https://domain/...') etc
      const isAxiosMethod =
        callee.type === 'MemberExpression' &&
        callee.object.type === 'Identifier' &&
        callee.object.name === 'axios' &&
        callee.property.type === 'Identifier';

      if (!isFetch && !isAxiosMethod) return;

      const a0 = args[0];
      if (!a0 || a0.type !== 'StringLiteral') return;

      const s = a0.value;
      const m = s.match(/^https?:\/\/([^/]+)/i);
      if (!m) return;

      const domain = m[1].toLowerCase();
      out.push({
        kind: 'domain',
        value: domain,
        file,
        line: a0.loc?.start.line,
        evidence: s.slice(0, 200),
      });
    },
  });

  return out;
}
